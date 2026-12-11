import { Router } from "express";
import {
  recordCartCheckoutToCustomer,
  recordComboOrderToCustomer,
  recordInquiryOrderToCustomer,
  recordWhatsAppInquiryToCustomer,
} from "../services/customerActivityService.js";
import { createBulkInquiry, subscribeNewsletter } from "../services/inquiryService.js";

export const inquiryRoutes = Router();

function readHeader(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

inquiryRoutes.post("/inquiries", async (req, res) => {
  try {
    const inquiry = await createBulkInquiry(req.body ?? {});
    await recordInquiryOrderToCustomer({
      customerToken: readHeader(req.headers["x-customer-token"]),
      cartId: readHeader(req.headers["x-cart-id"]),
      inquiry,
    });
    res.status(201).json({
      message:
        "Your customisation inquiry has been received. Our gifting specialist will contact you shortly.",
      inquiry,
    });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Invalid inquiry submission",
    });
  }
});

inquiryRoutes.post("/orders/checkout", async (req, res) => {
  try {
    const cartId = readHeader(req.headers["x-cart-id"]) || "default-session";
    const result = await recordCartCheckoutToCustomer({
      customerToken: readHeader(req.headers["x-customer-token"]),
      cartId,
      name: req.body?.name,
      email: req.body?.email,
      phone: req.body?.phone,
      notes: req.body?.notes,
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to record checkout order",
    });
  }
});

inquiryRoutes.post("/orders/combo", async (req, res) => {
  try {
    const result = await recordComboOrderToCustomer({
      customerToken: readHeader(req.headers["x-customer-token"]),
      cartId: readHeader(req.headers["x-cart-id"]),
      name: String(req.body?.name ?? ""),
      email: typeof req.body?.email === "string" ? req.body.email : undefined,
      phone: String(req.body?.phone ?? ""),
      comboTitle: String(req.body?.comboTitle ?? "Custom Return Gift Combo"),
      boxQuantity: Number(req.body?.boxQuantity ?? 25),
      items: Array.isArray(req.body?.items) ? req.body.items : [],
      notes: req.body?.notes,
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to record custom combo order",
    });
  }
});

inquiryRoutes.post("/orders/whatsapp", async (req, res) => {
  try {
    const result = await recordWhatsAppInquiryToCustomer({
      customerToken: readHeader(req.headers["x-customer-token"]),
      cartId: readHeader(req.headers["x-cart-id"]),
      name: typeof req.body?.name === "string" ? req.body.name : undefined,
      email: typeof req.body?.email === "string" ? req.body.email : undefined,
      phone: typeof req.body?.phone === "string" ? req.body.phone : undefined,
      occasion: String(req.body?.occasion ?? "Return Gift Inquiry"),
      quantityText: String(req.body?.quantityText ?? "50+"),
      city: String(req.body?.city ?? ""),
      eventDate: typeof req.body?.eventDate === "string" ? req.body.eventDate : undefined,
      contextLabel:
        typeof req.body?.contextLabel === "string" ? req.body.contextLabel : undefined,
      notes: typeof req.body?.notes === "string" ? req.body.notes : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to record WhatsApp inquiry",
    });
  }
});

inquiryRoutes.post("/newsletter", async (req, res) => {
  try {
    const result = await subscribeNewsletter(String(req.body?.email ?? ""));
    res.status(201).json({
      message: result.alreadySubscribed
        ? "You are already subscribed to seasonal gifting updates."
        : "Thank you for subscribing to Sabi Return Gifts updates.",
      ...result,
    });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Invalid email address",
    });
  }
});

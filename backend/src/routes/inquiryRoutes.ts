import { Router } from "express";
import {
  recordCartCheckoutToCustomer,
  recordComboOrderToCustomer,
  recordInquiryOrderToCustomer,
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

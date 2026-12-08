import { Router } from "express";
import { createBulkInquiry, subscribeNewsletter } from "../services/inquiryService.js";

export const inquiryRoutes = Router();

inquiryRoutes.post("/inquiries", async (req, res) => {
  try {
    const inquiry = await createBulkInquiry(req.body ?? {});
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

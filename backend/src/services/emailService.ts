import { env } from "../config/env.js";
import type { CustomerOrderRecord } from "../types/catalog.js";

export interface EmailDispatchResult {
  sent: boolean;
  recipients: string[];
  reason?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isRealCustomerEmail(email?: string): email is string {
  if (!email) return false;
  const trimmed = email.trim().toLowerCase();
  return trimmed.includes("@") && !trimmed.endsWith("@guest.sabireturngifts.local");
}

/**
 * Dispatches an order / inquiry confirmation email to both the signed-in customer
 * and the store owner inbox when RESEND_API_KEY is configured in environment variables.
 */
export async function sendOrderNotificationEmail(params: {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  order: CustomerOrderRecord;
}): Promise<EmailDispatchResult> {
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  const ownerEmail = (
    process.env.ORDER_NOTIFY_EMAIL || "sabireturngifts@gmail.com"
  ).trim();
  const fromAddress = (
    process.env.EMAIL_FROM || `${env.storeName} <orders@sabireturngifts.com>`
  ).trim();

  const recipients = Array.from(
    new Set(
      [
        isRealCustomerEmail(params.customerEmail)
          ? params.customerEmail.trim().toLowerCase()
          : null,
        ownerEmail || null,
      ].filter((v): v is string => Boolean(v))
    )
  );

  if (!apiKey || recipients.length === 0) {
    return {
      sent: false,
      recipients,
      reason: !apiKey ? "RESEND_API_KEY not configured" : "No valid recipients",
    };
  }

  const itemLinesHtml =
    params.order.items.length > 0
      ? `<ul>${params.order.items
          .map(
            (item) =>
              `<li><strong>${escapeHtml(item.name)}</strong> × ${item.quantity} — ₹${item.lineTotal}${
                item.customisationNote
                  ? ` <em>(${escapeHtml(item.customisationNote)})</em>`
                  : ""
              }</li>`
          )
          .join("")}</ul>`
      : "<p>Custom quote / WhatsApp inquiry.</p>";

  const subject = `[${env.storeName}] Order ${params.order.orderId} (${params.order.source})`;
  const html = `
    <div style="background-color: #FFF5F2; padding: 24px 12px; font-family: 'DM Sans', Arial, sans-serif; color: #332725;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #EBDCD7; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #593C3B; padding: 22px 26px; border-bottom: 3px solid #D9A69C;">
          <h2 style="margin: 0; font-family: 'Fraunces', Georgia, serif; font-size: 22px; font-weight: 600; color: #FFF5F2;">${escapeHtml(env.storeName)}</h2>
          <p style="margin: 4px 0 0; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #D9A69C;">Order &amp; Inquiry Summary</p>
        </div>
        <div style="padding: 24px 26px; line-height: 1.55;">
          <p style="margin: 0 0 8px;"><strong>Reference ID:</strong> ${escapeHtml(params.order.orderId)}</p>
          <p style="margin: 0 0 8px;"><strong>Customer:</strong> ${escapeHtml(params.customerName)}</p>
          ${
            isRealCustomerEmail(params.customerEmail)
              ? `<p style="margin: 0 0 8px;"><strong>Email:</strong> ${escapeHtml(params.customerEmail)}</p>`
              : ""
          }
          ${
            params.customerPhone
              ? `<p style="margin: 0 0 8px;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(params.customerPhone)}</p>`
              : ""
          }
          ${
            params.order.occasion
              ? `<p style="margin: 0 0 8px;"><strong>Occasion / Title:</strong> ${escapeHtml(params.order.occasion)}</p>`
              : ""
          }
          ${
            params.order.estimatedQuantity
              ? `<p style="margin: 0 0 8px;"><strong>Estimated Quantity:</strong> ${params.order.estimatedQuantity}</p>`
              : ""
          }
          <h3 style="margin: 20px 0 10px; font-family: 'Fraunces', Georgia, serif; font-size: 16px; color: #593C3B;">Items</h3>
          <div style="background-color: #FFF5F2; border: 1px solid #EBDCD7; border-radius: 6px; padding: 12px 18px;">
            ${itemLinesHtml}
          </div>
          ${
            params.order.totalAmount > 0
              ? `<p style="margin: 16px 0 0; font-size: 15px;"><strong>Total Amount:</strong> <span style="color: #593C3B; font-weight: 700;">₹${params.order.totalAmount}</span></p>`
              : ""
          }
          ${
            params.order.notes
              ? `<p style="margin: 12px 0 0;"><strong>Notes:</strong> ${escapeHtml(params.order.notes)}</p>`
              : ""
          }
          <hr style="border: none; border-top: 1px solid #EBDCD7; margin: 22px 0 16px;" />
          <p style="margin: 0; font-size: 12px; color: #6F5A56;">Saved directly to your ${escapeHtml(
            env.storeName
          )} customer profile.</p>
        </div>
      </div>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: recipients,
        subject,
        html,
      }),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.warn("[Email] Dispatch failed:", response.status, errText);
      return { sent: false, recipients, reason: `HTTP ${response.status}` };
    }
    return { sent: true, recipients };
  } catch (err) {
    console.warn("[Email] Dispatch error:", err);
    return {
      sent: false,
      recipients,
      reason: err instanceof Error ? err.message : "Network error",
    };
  }
}

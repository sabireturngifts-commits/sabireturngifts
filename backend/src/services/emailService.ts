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
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2b1822;">
      <h2 style="color: #5B1842;">${escapeHtml(env.storeName)} — Order &amp; Inquiry Summary</h2>
      <p><strong>Reference ID:</strong> ${escapeHtml(params.order.orderId)}</p>
      <p><strong>Customer:</strong> ${escapeHtml(params.customerName)}</p>
      ${
        isRealCustomerEmail(params.customerEmail)
          ? `<p><strong>Email:</strong> ${escapeHtml(params.customerEmail)}</p>`
          : ""
      }
      ${
        params.customerPhone
          ? `<p><strong>Phone / WhatsApp:</strong> ${escapeHtml(params.customerPhone)}</p>`
          : ""
      }
      ${
        params.order.occasion
          ? `<p><strong>Occasion / Title:</strong> ${escapeHtml(params.order.occasion)}</p>`
          : ""
      }
      ${
        params.order.estimatedQuantity
          ? `<p><strong>Estimated Quantity:</strong> ${params.order.estimatedQuantity}</p>`
          : ""
      }
      <h3>Items</h3>
      ${itemLinesHtml}
      ${
        params.order.totalAmount > 0
          ? `<p><strong>Total Amount:</strong> ₹${params.order.totalAmount}</p>`
          : ""
      }
      ${
        params.order.notes
          ? `<p><strong>Notes:</strong> ${escapeHtml(params.order.notes)}</p>`
          : ""
      }
      <hr style="border: none; border-top: 1px solid #e8ddd7; margin: 20px 0;" />
      <p style="font-size: 12px; color: #6B7280;">Saved directly to your ${escapeHtml(
        env.storeName
      )} customer profile.</p>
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

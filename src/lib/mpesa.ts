import { db } from "./db";

/**
 * Safaricom Daraja (M-Pesa) integration.
 *
 * Runs in one of two modes, decided by whether MPESA_CONSUMER_KEY /
 * MPESA_CONSUMER_SECRET / MPESA_PASSKEY are set:
 *   - LIVE:      real STK Push against sandbox or production Daraja,
 *                confirmed via the /api/payments/callback webhook.
 *   - SIMULATION: no external call; the payment auto-completes ~8s after
 *                creation (see maybeSimulateCompletion) so the whole
 *                product flow works before credentials exist.
 */

const BASE_URLS = {
  sandbox: "https://sandbox.safaricom.co.ke",
  production: "https://api.safaricom.co.ke",
};

export function mpesaConfigured(): boolean {
  return Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_PASSKEY
  );
}

function baseUrl() {
  return BASE_URLS[(process.env.MPESA_ENV as "sandbox" | "production") || "sandbox"];
}

async function getAccessToken(): Promise<string> {
  const credentials = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString("base64");

  const res = await fetch(`${baseUrl()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${credentials}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Daraja auth failed: ${res.status}`);
  const data = await res.json();
  return data.access_token;
}

/** Normalise Kenyan phone formats (07.., +254.., 254..) to 2547XXXXXXXX. */
export function normalizePhone(phone: string): string {
  let p = phone.replace(/[\s+-]/g, "");
  if (p.startsWith("0")) p = "254" + p.slice(1);
  if (p.startsWith("7") || p.startsWith("1")) p = "254" + p;
  return p;
}

export async function initiateStkPush(opts: {
  userId: string;
  phone: string;
  amount: number;
  purpose: string;
  appointmentId?: string;
  description: string;
}) {
  const phone = normalizePhone(opts.phone);

  const payment = await db.payment.create({
    data: {
      userId: opts.userId,
      appointmentId: opts.appointmentId,
      purpose: opts.purpose,
      phone,
      amount: opts.amount,
      status: "PENDING",
      simulated: !mpesaConfigured(),
    },
  });

  if (!mpesaConfigured()) {
    return { paymentId: payment.id, mode: "SIMULATION" as const };
  }

  const token = await getAccessToken();
  const shortcode = process.env.MPESA_SHORTCODE || "174379";
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 14);
  const password = Buffer.from(
    `${shortcode}${process.env.MPESA_PASSKEY}${timestamp}`
  ).toString("base64");

  const callbackBase = process.env.MPESA_CALLBACK_BASE_URL;
  if (!callbackBase) {
    throw new Error("MPESA_CALLBACK_BASE_URL must be set for live STK Push");
  }

  const res = await fetch(`${baseUrl()}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: opts.amount,
      PartyA: phone,
      PartyB: shortcode,
      PhoneNumber: phone,
      CallBackURL: `${callbackBase}/api/payments/callback`,
      AccountReference: `AFYA-${payment.id.slice(-8).toUpperCase()}`,
      TransactionDesc: opts.description.slice(0, 13),
    }),
  });

  const data = await res.json();
  if (data.ResponseCode !== "0") {
    await db.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", resultDesc: data.errorMessage || data.ResponseDescription },
    });
    throw new Error(data.errorMessage || "STK Push request failed");
  }

  await db.payment.update({
    where: { id: payment.id },
    data: {
      merchantRequestId: data.MerchantRequestID,
      checkoutRequestId: data.CheckoutRequestID,
    },
  });

  return { paymentId: payment.id, mode: "LIVE" as const };
}

/**
 * In simulation mode, complete a pending payment ~8 seconds after creation.
 * Called from the status-polling endpoint so no background worker is needed.
 */
export async function maybeSimulateCompletion(paymentId: string) {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment || !payment.simulated || payment.status !== "PENDING") return payment;

  const ageMs = Date.now() - payment.createdAt.getTime();
  if (ageMs < 8000) return payment;

  const receipt =
    "SIM" +
    payment.id.replace(/[^A-Z0-9]/gi, "").slice(-7).toUpperCase().padStart(7, "0");

  return finalizePayment(payment.id, {
    success: true,
    receipt,
    resultDesc: "Simulated payment (no Daraja credentials configured)",
  });
}

/** Apply a payment result and run post-payment side effects (idempotent). */
export async function finalizePayment(
  paymentId: string,
  result: { success: boolean; receipt?: string; resultDesc?: string }
) {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment || payment.status !== "PENDING") return payment;

  // A CHAT_UNLOCK payment carries "conv:<id>" in resultDesc from creation —
  // read it before overwriting with the gateway's result description.
  const convTag = (payment.resultDesc || "").match(/conv:(\S+)/)?.[1];

  const updated = await db.payment.update({
    where: { id: paymentId },
    data: {
      status: result.success ? "COMPLETED" : "FAILED",
      mpesaReceipt: result.receipt,
      resultDesc: result.resultDesc,
    },
  });

  if (!result.success) return updated;

  // Appointment payment → move appointment to PENDING (provider confirmation)
  // and unlock patient↔provider chat for the consultation window.
  if (updated.appointmentId) {
    const appt = await db.appointment.update({
      where: { id: updated.appointmentId },
      data: { status: "PENDING" },
    });
    await unlockConversation(appt.patientId, appt.providerId, 72);
  }

  if (updated.purpose === "CHAT_UNLOCK" && convTag) {
    const conv = await db.conversation.findUnique({ where: { id: convTag } });
    if (conv) {
      const hoursSetting = await db.systemSetting.findUnique({ where: { key: "chatUnlockHours" } });
      const hours = Number(hoursSetting?.value || 24);
      await db.conversation.update({
        where: { id: conv.id },
        data: { unlocked: true, expiresAt: new Date(Date.now() + hours * 3600 * 1000) },
      });
    }
  }

  return updated;
}

export async function unlockConversation(userAId: string, userBId: string, hours: number) {
  const [a, b] = [userAId, userBId].sort();
  const expiresAt = new Date(Date.now() + hours * 3600 * 1000);
  await db.conversation.upsert({
    where: { userAId_userBId: { userAId: a, userBId: b } },
    update: { unlocked: true, expiresAt },
    create: { userAId: a, userBId: b, unlocked: true, expiresAt },
  });
}

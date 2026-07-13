import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { finalizePayment } from "@/lib/mpesa";

/**
 * Safaricom Daraja STK Push result webhook.
 * Register `${MPESA_CALLBACK_BASE_URL}/api/payments/callback` in the STK request.
 * Payment state only changes here (or in simulation) — never from the client.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cb = body?.Body?.stkCallback;
    if (!cb?.CheckoutRequestID) {
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Malformed callback" });
    }

    const payment = await db.payment.findUnique({
      where: { checkoutRequestId: cb.CheckoutRequestID },
    });
    if (!payment) {
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Unknown payment — ignored" });
    }

    if (cb.ResultCode === 0) {
      const items: Array<{ Name: string; Value?: string | number }> =
        cb.CallbackMetadata?.Item || [];
      const receipt = items.find((i) => i.Name === "MpesaReceiptNumber")?.Value as string;
      await finalizePayment(payment.id, {
        success: true,
        receipt,
        resultDesc: cb.ResultDesc,
      });
    } else {
      await finalizePayment(payment.id, { success: false, resultDesc: cb.ResultDesc });
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (e) {
    console.error("M-Pesa callback error", e);
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Server error" });
  }
}

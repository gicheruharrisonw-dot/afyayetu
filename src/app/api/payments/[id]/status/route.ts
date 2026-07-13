import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { maybeSimulateCompletion } from "@/lib/mpesa";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireSession();
    let payment = await db.payment.findUnique({ where: { id: params.id } });
    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    if (payment.userId !== session.userId && !["ADMIN", "SUPER_ADMIN"].includes(session.role)) {
      return NextResponse.json({ error: "Not authorised" }, { status: 403 });
    }

    if (payment.simulated && payment.status === "PENDING") {
      payment = (await maybeSimulateCompletion(payment.id)) || payment;
    }

    return NextResponse.json({
      status: payment.status,
      receipt: payment.mpesaReceipt,
      simulated: payment.simulated,
      resultDesc: payment.resultDesc,
    });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

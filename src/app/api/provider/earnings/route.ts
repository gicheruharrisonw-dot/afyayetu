import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireSession(["PRACTITIONER", "FACILITY"]);

    const paid = await db.payment.findMany({
      where: {
        status: "COMPLETED",
        appointment: { providerId: session.userId },
      },
      include: { appointment: { select: { date: true, type: true } } },
      orderBy: { createdAt: "desc" },
    });

    const commissionSetting = await db.systemSetting.findUnique({
      where: { key: "platformCommissionPct" },
    });
    const commissionPct = Number(commissionSetting?.value || 10);

    const gross = paid.reduce((s, p) => s + p.amount, 0);
    const commission = Math.round((gross * commissionPct) / 100);

    return NextResponse.json({
      commissionPct,
      gross,
      commission,
      net: gross - commission,
      transactions: paid.map((p) => ({
        id: p.id,
        amount: p.amount,
        receipt: p.mpesaReceipt,
        date: p.createdAt,
        appointmentDate: p.appointment?.date,
        type: p.appointment?.type,
      })),
    });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

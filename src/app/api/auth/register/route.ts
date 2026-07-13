import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession, ROLE_HOME } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { normalizePhone } from "@/lib/mpesa";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { accountType, fullName, email, phone, password } = body;

    if (!fullName || !email || !phone || !password) {
      return NextResponse.json({ error: "All required fields must be filled" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }
    const role =
      accountType === "PRACTITIONER" ? "PRACTITIONER"
      : accountType === "FACILITY" ? "FACILITY"
      : "PATIENT";

    const normPhone = normalizePhone(phone);
    const existing = await db.user.findFirst({
      where: { OR: [{ email: email.toLowerCase() }, { phone: normPhone }] },
    });
    if (existing) {
      return NextResponse.json({ error: "An account with this email or phone already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: {
        role,
        fullName,
        email: email.toLowerCase(),
        phone: normPhone,
        passwordHash,
        nationalId: body.nationalId || null,
        ...(role === "PATIENT" && {
          patientProfile: {
            create: {
              gender: body.gender || null,
              dateOfBirth: body.dateOfBirth || null,
              county: body.county || null,
              bloodGroup: body.bloodGroup || null,
            },
          },
        }),
        ...(role === "PRACTITIONER" && {
          practitionerProfile: {
            create: {
              category: body.category || "Medical Doctor",
              specialty: body.specialty || "General Practice",
              registrationNumber: body.registrationNumber || "",
              licenceNumber: body.licenceNumber || "",
              regulatoryBody: body.regulatoryBody || null,
              county: body.county || "Nairobi",
              consultationFee: Number(body.consultationFee) || 0,
              yearsExperience: Number(body.yearsExperience) || 0,
              offersTelemedicine: Boolean(body.offersTelemedicine),
              offersHomeVisits: Boolean(body.offersHomeVisits),
              verification: "PENDING",
            },
          },
        }),
        ...(role === "FACILITY" && {
          facilityProfile: {
            create: {
              facilityType: body.facilityType || "Clinic",
              registrationNumber: body.registrationNumber || "",
              facilityLicence: body.facilityLicence || "",
              kraPin: body.kraPin || null,
              county: body.county || "Nairobi",
              address: body.address || null,
              verification: "PENDING",
            },
          },
        }),
      },
    });

    await audit(user.id, "REGISTER", "User", user.id, `role=${role}`);
    await createSession(user);
    return NextResponse.json({ ok: true, redirect: ROLE_HOME[role] });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}

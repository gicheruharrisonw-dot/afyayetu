import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const COUNTIES = [
  "Mombasa","Kwale","Kilifi","Tana River","Lamu","Taita-Taveta","Garissa","Wajir","Mandera",
  "Marsabit","Isiolo","Meru","Tharaka-Nithi","Embu","Kitui","Machakos","Makueni","Nyandarua",
  "Nyeri","Kirinyaga","Murang'a","Kiambu","Turkana","West Pokot","Samburu","Trans Nzoia",
  "Uasin Gishu","Elgeyo-Marakwet","Nandi","Baringo","Laikipia","Nakuru","Narok","Kajiado",
  "Kericho","Bomet","Kakamega","Vihiga","Bungoma","Busia","Siaya","Kisumu","Homa Bay",
  "Migori","Kisii","Nyamira","Nairobi",
];

const SPECIALTIES = [
  "General Practice","Paediatrics","Obstetrics & Gynaecology","Internal Medicine","Surgery",
  "Cardiology","Dermatology","Psychiatry","Dentistry","Ophthalmology","Orthopaedics",
  "Nutrition & Dietetics","Physiotherapy","Clinical Psychology","Radiology","Pathology",
  "Nursing","Midwifery","Pharmacy","Laboratory Medicine","Oncology","Nephrology","ENT",
];

async function main() {
  const hash = await bcrypt.hash("Afya@2026", 10);

  for (let i = 0; i < COUNTIES.length; i++) {
    await prisma.county.upsert({
      where: { id: i + 1 },
      update: {},
      create: { id: i + 1, name: COUNTIES[i] },
    });
  }
  for (const name of SPECIALTIES) {
    await prisma.specialty.upsert({ where: { name }, update: {}, create: { name } });
  }

  await prisma.systemSetting.upsert({
    where: { key: "platformCommissionPct" },
    update: {},
    create: { key: "platformCommissionPct", value: "10" },
  });
  await prisma.systemSetting.upsert({
    where: { key: "chatUnlockFee" },
    update: {},
    create: { key: "chatUnlockFee", value: "200" },
  });
  await prisma.systemSetting.upsert({
    where: { key: "chatUnlockHours" },
    update: {},
    create: { key: "chatUnlockHours", value: "24" },
  });

  // ── Super Admin & Admin ──
  await prisma.user.upsert({
    where: { email: "superadmin@afyayetu.co.ke" },
    update: {},
    create: {
      role: "SUPER_ADMIN", fullName: "Platform Super Admin",
      email: "superadmin@afyayetu.co.ke", phone: "254700000001", passwordHash: hash,
    },
  });
  await prisma.user.upsert({
    where: { email: "admin@afyayetu.co.ke" },
    update: {},
    create: {
      role: "ADMIN", fullName: "Operations Admin",
      email: "admin@afyayetu.co.ke", phone: "254700000002", passwordHash: hash,
    },
  });

  // ── Demo patient ──
  const patient = await prisma.user.upsert({
    where: { email: "patient@demo.co.ke" },
    update: {},
    create: {
      role: "PATIENT", fullName: "Wanjiku Kamau",
      email: "patient@demo.co.ke", phone: "254712345678", passwordHash: hash,
      nationalId: "12345678",
      patientProfile: {
        create: {
          dateOfBirth: "1990-04-12", gender: "Female", bloodGroup: "O+",
          county: "Nairobi", subCounty: "Westlands",
          allergies: "Penicillin", shaNumber: "SHA-004-556677",
        },
      },
    },
  });

  // ── Demo practitioners ──
  const practitioners = [
    { name: "Dr. Amina Odhiambo", email: "amina@demo.co.ke", phone: "254722000001", category: "Medical Doctor", specialty: "General Practice", county: "Nairobi", fee: 1500, tele: true, home: true, reg: "KMPDC/12345", exp: 12, bio: "Family physician with 12 years of experience in outpatient and preventive care across Nairobi." },
    { name: "Dr. Peter Mwangi", email: "mwangi@demo.co.ke", phone: "254722000002", category: "Medical Doctor", specialty: "Paediatrics", county: "Kiambu", fee: 2000, tele: true, home: false, reg: "KMPDC/23456", exp: 9, bio: "Paediatrician focused on child wellness, immunisation and newborn care." },
    { name: "Dr. Grace Wanjiru", email: "grace@demo.co.ke", phone: "254722000003", category: "Medical Doctor", specialty: "Obstetrics & Gynaecology", county: "Nairobi", fee: 2500, tele: false, home: false, reg: "KMPDC/34567", exp: 15, bio: "Consultant obstetrician-gynaecologist. Antenatal care, fertility and women's health." },
    { name: "Nurse Daniel Kiprop", email: "kiprop@demo.co.ke", phone: "254722000004", category: "Registered Nurse", specialty: "Nursing", county: "Uasin Gishu", fee: 800, tele: false, home: true, reg: "NCK/45678", exp: 7, bio: "Home-care registered nurse: wound care, IV therapy, elderly and post-surgical care." },
    { name: "Dr. Fatuma Hassan", email: "fatuma@demo.co.ke", phone: "254722000005", category: "Clinical Psychologist", specialty: "Clinical Psychology", county: "Mombasa", fee: 1800, tele: true, home: false, reg: "COC/56789", exp: 8, bio: "Clinical psychologist offering counselling, anxiety & depression screening and therapy." },
    { name: "Dr. James Otieno", email: "otieno@demo.co.ke", phone: "254722000006", category: "Medical Doctor", specialty: "Cardiology", county: "Kisumu", fee: 3500, tele: true, home: false, reg: "KMPDC/67890", exp: 18, bio: "Consultant cardiologist. Hypertension, heart failure and preventive cardiology." },
    { name: "Mary Njeri", email: "njeri@demo.co.ke", phone: "254722000007", category: "Nutritionist", specialty: "Nutrition & Dietetics", county: "Nakuru", fee: 1000, tele: true, home: true, reg: "KNDI/78901", exp: 6, bio: "Licensed nutritionist: diabetes meal planning, maternal nutrition and weight management." },
  ];

  const providerUsers: string[] = [];
  for (const p of practitioners) {
    const u = await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: {
        role: "PRACTITIONER", fullName: p.name, email: p.email, phone: p.phone, passwordHash: hash,
        practitionerProfile: {
          create: {
            category: p.category, specialty: p.specialty, county: p.county,
            registrationNumber: p.reg, licenceNumber: p.reg + "/L",
            licenceExpiry: "2026-12-31",
            regulatoryBody: p.reg.split("/")[0],
            yearsExperience: p.exp, biography: p.bio,
            languages: "English, Kiswahili",
            consultationFee: p.fee, telemedicineFee: Math.round(p.fee * 0.8), homeVisitFee: p.fee * 2,
            offersTelemedicine: p.tele, offersHomeVisits: p.home,
            verification: "VERIFIED",
            ratingAvg: 4 + Math.round(((p.exp % 10) / 10) * 10) / 10 / 2,
            ratingCount: 10 + p.exp,
          },
        },
      },
    });
    providerUsers.push(u.id);
    const existing = await prisma.availability.count({ where: { userId: u.id } });
    if (existing === 0) {
      for (const day of [1, 2, 3, 4, 5]) {
        await prisma.availability.create({
          data: { userId: u.id, dayOfWeek: day, startTime: "08:00", endTime: "17:00" },
        });
      }
      await prisma.service.create({
        data: { userId: u.id, name: "General Consultation", fee: p.fee, durationMin: 30, type: "PHYSICAL" },
      });
      if (p.tele) {
        await prisma.service.create({
          data: { userId: u.id, name: "Video Consultation", fee: Math.round(p.fee * 0.8), durationMin: 30, type: "TELEMEDICINE" },
        });
      }
    }
  }

  // ── Pending practitioner (for the admin verification queue demo) ──
  await prisma.user.upsert({
    where: { email: "newdoc@demo.co.ke" },
    update: {},
    create: {
      role: "PRACTITIONER", fullName: "Dr. Brian Ochieng",
      email: "newdoc@demo.co.ke", phone: "254722000008", passwordHash: hash,
      practitionerProfile: {
        create: {
          category: "Medical Doctor", specialty: "Dermatology", county: "Nairobi",
          registrationNumber: "KMPDC/89012", licenceNumber: "KMPDC/89012/L",
          licenceExpiry: "2026-11-30", regulatoryBody: "KMPDC",
          yearsExperience: 4, consultationFee: 2000,
          biography: "Dermatologist awaiting platform verification.",
          verification: "PENDING",
        },
      },
    },
  });

  // ── Demo facility ──
  await prisma.user.upsert({
    where: { email: "facility@demo.co.ke" },
    update: {},
    create: {
      role: "FACILITY", fullName: "Uzima Medical Centre",
      email: "facility@demo.co.ke", phone: "254733000001", passwordHash: hash,
      facilityProfile: {
        create: {
          facilityType: "Medical Centre", registrationNumber: "BN-556677", kraPin: "P051234567X",
          facilityLicence: "MOH/FAC/2231", shaAccreditation: "SHA-FAC-8899",
          county: "Nairobi", subCounty: "Embakasi", address: "Utawala, Eastern Bypass",
          bedCapacity: 40, is24Hour: true, hasEmergency: true,
          hasPharmacy: true, hasLaboratory: true, hasAmbulance: true,
          verification: "VERIFIED",
        },
      },
    },
  });

  // ── A completed appointment with prescription for demo history ──
  const drAmina = await prisma.user.findUnique({ where: { email: "amina@demo.co.ke" } });
  if (drAmina) {
    const existingAppt = await prisma.appointment.findFirst({
      where: { patientId: patient.id, providerId: drAmina.id, status: "COMPLETED" },
    });
    if (!existingAppt) {
      const appt = await prisma.appointment.create({
        data: {
          patientId: patient.id, providerId: drAmina.id, type: "PHYSICAL",
          reason: "Persistent headache and fatigue", date: "2026-06-20", time: "10:00",
          fee: 1500, status: "COMPLETED",
        },
      });
      await prisma.payment.create({
        data: {
          userId: patient.id, appointmentId: appt.id, purpose: "APPOINTMENT",
          phone: "254712345678", amount: 1500, status: "COMPLETED",
          mpesaReceipt: "SEED0DEMO1", simulated: true,
        },
      });
      await prisma.prescription.create({
        data: {
          appointmentId: appt.id, prescriberId: drAmina.id, patientId: patient.id,
          diagnosis: "Tension headache, mild dehydration", status: "ISSUED",
          items: {
            create: [
              { medication: "Paracetamol 500mg", dosage: "2 tablets", frequency: "Every 8 hours", durationDays: 3, instructions: "Take after meals" },
              { medication: "Oral rehydration salts", dosage: "1 sachet", frequency: "Twice daily", durationDays: 2 },
            ],
          },
        },
      });
      await prisma.medicalRecord.create({
        data: {
          patientId: patient.id, authorId: drAmina.id, type: "CONSULTATION",
          title: "General consultation — 20 Jun 2026",
          notes: "Patient presented with a 3-day history of headache and fatigue. BP 118/76, temp 36.8°C. Assessment: tension headache with mild dehydration. Advised hydration, rest and analgesia. Review if symptoms persist beyond 5 days.",
        },
      });
    }
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

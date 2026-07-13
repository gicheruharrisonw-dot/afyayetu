// AfyaYetu demo seed — realistic Kenyan healthcare marketplace data.
// Idempotent: skips if the super admin already exists.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const PASSWORD = "Afya!2026";

const day = (offset, hour = 10, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hour, min, 0, 0);
  return d;
};

async function main() {
  const already = await prisma.user.findUnique({ where: { phone: "254712000999" } });
  if (already) {
    console.log("Seed: database already seeded — skipping.");
    return;
  }
  const hash = bcrypt.hashSync(PASSWORD, 10);

  // ---------- Staff ----------
  const superAdmin = await prisma.user.create({
    data: { phone: "254712000999", email: "super@afyayetu.ke", passwordHash: hash, name: "Naomi Kilonzo", role: "SUPER_ADMIN", phoneVerifiedAt: new Date() },
  });
  const admin = await prisma.user.create({
    data: { phone: "254712000100", email: "admin@afyayetu.ke", passwordHash: hash, name: "Kevin Maina", role: "ADMIN", phoneVerifiedAt: new Date() },
  });

  // ---------- Facilities ----------
  const mk = (data) => prisma.facility.create({ data: { verificationStatus: "VERIFIED", ...data } });
  const knh = await mk({ name: "Kenyatta National Hospital", type: "National Referral Hospital", county: "Nairobi", subCounty: "Dagoretti North", address: "Hospital Rd, Upper Hill", lat: -1.3013, lng: 36.8073, phone: "0202726300", bedCapacity: 1800, hasEmergency: true, open24h: true, licenceNumber: "MOH-NRH-001", shaAccreditation: "SHA-0001" });
  const agaKhan = await mk({ name: "Aga Khan University Hospital", type: "Private Hospital", county: "Nairobi", subCounty: "Westlands", address: "3rd Parklands Ave", lat: -1.2635, lng: 36.8156, phone: "0203662000", bedCapacity: 254, hasEmergency: true, open24h: true, licenceNumber: "MOH-PVT-114", shaAccreditation: "SHA-0114" });
  const gertrudes = await mk({ name: "Gertrude's Children's Hospital", type: "Private Hospital", county: "Nairobi", subCounty: "Westlands", address: "Muthaiga Rd", lat: -1.2543, lng: 36.8148, phone: "0207206000", bedCapacity: 100, hasEmergency: true, open24h: true, licenceNumber: "MOH-PVT-072" });
  const coastGeneral = await mk({ name: "Coast General Teaching & Referral Hospital", type: "County Referral Hospital", county: "Mombasa", subCounty: "Mvita", address: "Kisauni Rd", lat: -4.0547, lng: 39.6636, bedCapacity: 700, hasEmergency: true, open24h: true, licenceNumber: "MOH-CRH-001", shaAccreditation: "SHA-0201" });
  const jootrh = await mk({ name: "Jaramogi Oginga Odinga Teaching & Referral Hospital", type: "County Referral Hospital", county: "Kisumu", address: "Kakamega Rd", lat: -0.0883, lng: 34.7697, bedCapacity: 457, hasEmergency: true, open24h: true, licenceNumber: "MOH-CRH-042" });
  const moiTrh = await mk({ name: "Moi Teaching & Referral Hospital", type: "National Referral Hospital", county: "Uasin Gishu", address: "Nandi Rd, Eldoret", lat: 0.5199, lng: 35.2715, bedCapacity: 991, hasEmergency: true, open24h: true, licenceNumber: "MOH-NRH-002", shaAccreditation: "SHA-0002" });
  const nakuruL5 = await mk({ name: "Nakuru Level 5 Hospital", type: "County Referral Hospital", county: "Nakuru", address: "Kenyatta Ave", lat: -0.2827, lng: 36.0664, bedCapacity: 600, hasEmergency: true, open24h: true, licenceNumber: "MOH-CRH-032" });
  const mathari = await mk({ name: "Mathari National Teaching & Referral Hospital", type: "Mental Health Centre", county: "Nairobi", address: "Thika Rd", lat: -1.2589, lng: 36.8442, bedCapacity: 700, licenceNumber: "MOH-MH-001" });
  const goodlife = await mk({ name: "Goodlife Pharmacy — Westlands", type: "Pharmacy", county: "Nairobi", subCounty: "Westlands", address: "The Oval, Ring Rd", lat: -1.2661, lng: 36.8029, open24h: false, licenceNumber: "PPB-2214" });
  const lancet = await mk({ name: "Pathologists Lancet Kenya", type: "Laboratory", county: "Nairobi", address: "5th Ave Office Suites, Upper Hill", lat: -1.2975, lng: 36.8126, licenceNumber: "KMLTTB-410" });

  // ---------- Practitioners ----------
  let phoneCounter = 10;
  async function practitioner(name, opts) {
    const phone = `2547120000${phoneCounter++}`;
    const user = await prisma.user.create({
      data: {
        phone,
        email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@afyayetu.ke`,
        passwordHash: hash,
        name,
        role: "PRACTITIONER",
        phoneVerifiedAt: new Date(),
        practitioner: { create: { verificationStatus: "VERIFIED", offersTelemedicine: true, ...opts } },
      },
      include: { practitioner: true },
    });
    return user.practitioner;
  }

  const amina = await practitioner("Dr. Amina Odhiambo", {
    category: "Medical Doctor", specialty: "General Practice", regNumber: "KMPDC/RG/45821", licenceNumber: "KMPDC/PL/2026/45821", licenceExpiry: day(300),
    bio: "Family physician with 12 years across public and private practice in Nairobi. Special interest in preventive care and chronic disease management.",
    yearsExperience: 12, consultationFee: 1500, telemedicineFee: 1000, homeVisitFee: 3000, offersHomeVisits: true,
    county: "Nairobi", subCounty: "Dagoretti North", lat: -1.3005, lng: 36.8065, facilityId: knh.id, ratingAvg: 4.8, ratingCount: 24,
  });
  const kariuki = await practitioner("Dr. Peter Kariuki", {
    category: "Specialist Doctor", specialty: "Cardiology", regNumber: "KMPDC/RG/31245", licenceNumber: "KMPDC/PL/2026/31245", licenceExpiry: day(240),
    bio: "Consultant cardiologist. Runs an echocardiography and hypertension clinic; sees referrals from across the country.",
    yearsExperience: 18, consultationFee: 3500, telemedicineFee: 2500, county: "Nairobi", subCounty: "Westlands", lat: -1.2638, lng: 36.8149, facilityId: agaKhan.id, ratingAvg: 4.9, ratingCount: 41,
  });
  const wambui = await practitioner("Dr. Grace Wambui", {
    category: "Specialist Doctor", specialty: "Paediatrics", regNumber: "KMPDC/RG/38912", licenceNumber: "KMPDC/PL/2026/38912", licenceExpiry: day(280),
    bio: "Paediatrician focused on newborn care, immunisation and childhood asthma.",
    yearsExperience: 10, consultationFee: 2500, telemedicineFee: 1800, county: "Nairobi", subCounty: "Westlands", lat: -1.2548, lng: 36.8151, facilityId: gertrudes.id, ratingAvg: 4.7, ratingCount: 33,
  });
  const hassan = await practitioner("Dr. Hassan Abdi", {
    category: "Medical Doctor", specialty: "Internal Medicine", regNumber: "KMPDC/RG/40213", licenceNumber: "KMPDC/PL/2026/40213", licenceExpiry: day(200),
    bio: "Physician at Coast General with special interest in diabetes and infectious disease.",
    yearsExperience: 9, consultationFee: 2000, telemedicineFee: 1200, county: "Mombasa", subCounty: "Mvita", lat: -4.0542, lng: 39.663, facilityId: coastGeneral.id, ratingAvg: 4.6, ratingCount: 19,
  });
  const chebet = await practitioner("Dr. Faith Chebet", {
    category: "Specialist Doctor", specialty: "Obstetrics & Gynaecology", regNumber: "KMPDC/RG/35670", licenceNumber: "KMPDC/PL/2026/35670", licenceExpiry: day(310),
    bio: "Obstetrician-gynaecologist; antenatal clinics, safe delivery planning and fertility consults.",
    yearsExperience: 14, consultationFee: 2800, telemedicineFee: 2000, county: "Uasin Gishu", lat: 0.5192, lng: 35.2708, facilityId: moiTrh.id, ratingAvg: 4.8, ratingCount: 27,
  });
  const otieno = await practitioner("Dr. Brian Otieno", {
    category: "Dentist", specialty: "Dental", regNumber: "KMPDC/RG/42011", licenceNumber: "KMPDC/PL/2026/42011", licenceExpiry: day(150),
    bio: "General and cosmetic dentistry — fillings, extractions, whitening and paediatric dental care.",
    yearsExperience: 8, consultationFee: 1800, telemedicineFee: 1000, county: "Kisumu", lat: -0.0879, lng: 34.769, facilityId: jootrh.id, ratingAvg: 4.5, ratingCount: 15,
  });
  const njeri = await practitioner("Susan Njeri", {
    category: "Home Care Nurse", specialty: "Family Medicine", regNumber: "NCK/RN/88214", licenceNumber: "NCK/PL/2026/88214", licenceExpiry: day(220),
    bio: "Registered nurse offering skilled home nursing: wound care, IV therapy, elderly care and post-surgical support.",
    yearsExperience: 11, consultationFee: 1000, telemedicineFee: 600, homeVisitFee: 1200, offersHomeVisits: true, county: "Nairobi", subCounty: "Embakasi", lat: -1.3192, lng: 36.8945, ratingAvg: 4.9, ratingCount: 38,
  });
  const akinyi = await practitioner("Dr. Mercy Akinyi", {
    category: "Psychologist", specialty: "Mental Health", regNumber: "CPB/RG/1120", licenceNumber: "CPB/PL/2026/1120", licenceExpiry: day(260),
    bio: "Clinical psychologist. Anxiety, depression, grief and adolescent counselling — in person or private video sessions.",
    yearsExperience: 7, consultationFee: 2000, telemedicineFee: 1500, county: "Nairobi", lat: -1.2585, lng: 36.8437, facilityId: mathari.id, ratingAvg: 4.9, ratingCount: 22,
  });
  const mwangi = await practitioner("James Mwangi", {
    category: "Physiotherapist", specialty: "Physiotherapy", regNumber: "PCK/RG/5531", licenceNumber: "PCK/PL/2026/5531", licenceExpiry: day(190),
    bio: "Sports injuries, stroke rehabilitation and back pain. Clinic and home sessions in Nakuru.",
    yearsExperience: 9, consultationFee: 1500, telemedicineFee: 800, homeVisitFee: 2200, offersHomeVisits: true, county: "Nakuru", lat: -0.2833, lng: 36.0669, facilityId: nakuruL5.id, ratingAvg: 4.6, ratingCount: 17,
  });
  const muthoni = await practitioner("Catherine Muthoni", {
    category: "Nutritionist", specialty: "Nutrition & Dietetics", regNumber: "KNDI/RG/3390", licenceNumber: "KNDI/PL/2026/3390", licenceExpiry: day(230),
    bio: "Clinical nutritionist — weight management, diabetic meal planning and child nutrition.",
    yearsExperience: 6, consultationFee: 1200, telemedicineFee: 800, county: "Kiambu", lat: -1.1721, lng: 36.8352, ratingAvg: 4.7, ratingCount: 12,
  });
  const kipchoge = await practitioner("Dr. Daniel Kipchoge", {
    category: "Medical Doctor", specialty: "General Practice", regNumber: "KMPDC/RG/47772", licenceNumber: "KMPDC/PL/2026/47772",
    bio: "General practitioner recently relocated to Nairobi.", yearsExperience: 4, consultationFee: 1200, telemedicineFee: 800,
    county: "Nairobi", lat: -1.292, lng: 36.821, verificationStatus: "PENDING", ratingAvg: 0, ratingCount: 0,
  });
  const wanjiru = await practitioner("Dr. Lucy Wanjiru", {
    category: "Specialist Doctor", specialty: "Dermatology", regNumber: "KMPDC/RG/44120", licenceNumber: "KMPDC/PL/2026/44120",
    bio: "Dermatologist — acne, eczema, skin cancer screening.", yearsExperience: 13, consultationFee: 3000, telemedicineFee: 2200,
    county: "Nairobi", lat: -1.2701, lng: 36.8113, verificationStatus: "UNDER_REVIEW", ratingAvg: 0, ratingCount: 0,
  });

  // Verification documents for the two unverified practitioners (admin demo queue)
  await prisma.verificationDocument.createMany({
    data: [
      { practitionerId: kipchoge.id, type: "National ID", fileName: "id-kipchoge.pdf" },
      { practitionerId: kipchoge.id, type: "Practising Licence", fileName: "licence-kipchoge.pdf" },
      { practitionerId: kipchoge.id, type: "Degree Certificate", fileName: "degree-kipchoge.pdf" },
      { practitionerId: wanjiru.id, type: "National ID", fileName: "id-wanjiru.pdf" },
      { practitionerId: wanjiru.id, type: "Practising Licence", fileName: "licence-wanjiru.pdf" },
    ],
  });

  // Weekday availability for all verified practitioners
  const verified = [amina, kariuki, wambui, hassan, chebet, otieno, njeri, akinyi, mwangi, muthoni];
  for (const p of verified) {
    await prisma.availabilitySlot.createMany({
      data: [1, 2, 3, 4, 5].map((weekday) => ({ practitionerId: p.id, weekday, startTime: "09:00", endTime: "17:00" })),
    });
  }

  // Services
  const svc = (practitionerId, name, category, mode, price, durationMin = 30) =>
    prisma.service.create({ data: { practitionerId, name, category, mode, price, durationMin } });
  await svc(amina.id, "General consultation", "Consultation", "IN_PERSON", 1500);
  await svc(amina.id, "Video consultation", "Telemedicine", "VIDEO", 1000, 20);
  await svc(amina.id, "Doctor home visit", "Home care", "HOME_VISIT", 3000, 60);
  await svc(kariuki.id, "Cardiology consultation", "Consultation", "IN_PERSON", 3500, 45);
  await svc(kariuki.id, "Hypertension review (video)", "Telemedicine", "VIDEO", 2500, 30);
  await svc(wambui.id, "Child wellness check", "Consultation", "IN_PERSON", 2500);
  await svc(wambui.id, "Paediatric video consult", "Telemedicine", "VIDEO", 1800, 20);
  await svc(hassan.id, "Diabetes clinic visit", "Consultation", "IN_PERSON", 2000, 40);
  await svc(chebet.id, "Antenatal consultation", "Consultation", "IN_PERSON", 2800, 40);
  await svc(otieno.id, "Dental check-up & cleaning", "Dental", "IN_PERSON", 1800, 45);
  await svc(njeri.id, "Home nursing visit", "Home care", "HOME_VISIT", 1200, 60);
  await svc(njeri.id, "Wound care at home", "Home care", "HOME_VISIT", 1500, 45);
  await svc(akinyi.id, "Counselling session (video)", "Mental health", "VIDEO", 1500, 50);
  await svc(akinyi.id, "Counselling session (in person)", "Mental health", "IN_PERSON", 2000, 50);
  await svc(mwangi.id, "Physiotherapy session", "Rehabilitation", "IN_PERSON", 1500, 45);
  await svc(mwangi.id, "Home physiotherapy", "Rehabilitation", "HOME_VISIT", 2200, 60);
  await svc(muthoni.id, "Nutrition consultation", "Nutrition", "IN_PERSON", 1200, 40);

  // ---------- Patients ----------
  async function patient(name, phone, profile) {
    const user = await prisma.user.create({
      data: { phone, email: null, passwordHash: hash, name, role: "PATIENT", phoneVerifiedAt: new Date(), patient: { create: profile } },
      include: { patient: true },
    });
    return user;
  }
  const wanjikuU = await patient("Wanjiku Kamau", "254712000001", {
    dob: new Date("1990-03-14"), gender: "Female", bloodGroup: "O+", nationalId: "28814523",
    county: "Nairobi", subCounty: "Westlands", ward: "Parklands", address: "Parklands, Nairobi",
    insuranceProvider: "SHA", shaNumber: "SHA-P-2214801", allergies: "Penicillin", chronicConditions: "Hypertension (mild)", occupation: "Teacher", maritalStatus: "Married",
  });
  const wanjiku = wanjikuU.patient;
  const omondiU = await patient("John Omondi", "254712000002", {
    dob: new Date("1985-11-02"), gender: "Male", bloodGroup: "A+", county: "Kisumu", address: "Milimani, Kisumu", insuranceProvider: "SHA", shaNumber: "SHA-P-1188223",
  });
  const omondi = omondiU.patient;
  const halimaU = await patient("Halima Yusuf", "254712000003", {
    dob: new Date("1997-06-21"), gender: "Female", bloodGroup: "B+", county: "Mombasa", address: "Nyali, Mombasa",
  });
  const halima = halimaU.patient;

  await prisma.nextOfKin.createMany({
    data: [
      { patientId: wanjiku.id, name: "David Kamau", relationship: "Spouse", phone: "254722118844", isEmergencyContact: true, canConsent: true },
      { patientId: wanjiku.id, name: "Esther Nyambura", relationship: "Sister", phone: "254733225511", isEmergencyContact: true, canConsent: false },
      { patientId: omondi.id, name: "Achieng Omondi", relationship: "Spouse", phone: "254720445566", isEmergencyContact: true, canConsent: true },
    ],
  });
  await prisma.dependant.createMany({
    data: [
      { patientId: wanjiku.id, name: "Njeri Kamau", dob: new Date("2018-09-05"), relationship: "Daughter" },
      { patientId: wanjiku.id, name: "Mumbi Kamau", dob: new Date("2021-02-17"), relationship: "Daughter" },
    ],
  });

  // ---------- Appointments, payments, clinical data ----------
  // A1: completed visit, paid, prescription + review
  const a1 = await prisma.appointment.create({
    data: {
      code: "AFY-K2M9QX", patientId: wanjiku.id, practitionerId: amina.id, facilityId: knh.id,
      date: day(-10, 10, 30), mode: "IN_PERSON", status: "COMPLETED",
      reason: "Recurring headaches and high blood pressure follow-up",
      notes: "BP 145/92. Adjusted antihypertensive dosage; advised reduced salt intake and follow-up in 4 weeks.",
      payment: { create: { userId: wanjikuU.id, amount: 1500, method: "MPESA", phone: wanjikuU.phone, status: "SUCCESS", mpesaReceipt: "SFM7Q2K9LM", mpesaCheckoutId: "ws_CO_seed_a1", completedAt: day(-10, 9, 15) } },
    },
  });
  const rx1 = await prisma.prescription.create({
    data: {
      appointmentId: a1.id, practitionerId: amina.id, patientId: wanjiku.id, status: "DISPENSED",
      notes: "Take with food. Return if headaches persist beyond one week.",
      items: {
        create: [
          { drug: "Amlodipine 5mg", dosage: "5mg", frequency: "Once daily", duration: "30 days", quantity: 30, instructions: "Take in the morning" },
          { drug: "Paracetamol 500mg", dosage: "1000mg", frequency: "Every 8 hours as needed", duration: "5 days", quantity: 15, instructions: "Maximum 3g per day" },
        ],
      },
    },
  });
  await prisma.review.create({
    data: { appointmentId: a1.id, patientId: wanjiku.id, practitionerId: amina.id, rating: 5, comment: "Dr. Amina listened carefully and explained everything. The M-Pesa payment and booking were seamless.", response: "Thank you Wanjiku — see you at the follow-up." },
  });

  // A2: upcoming confirmed video consult with unlocked chat
  const a2 = await prisma.appointment.create({
    data: {
      code: "AFY-P7T3WN", patientId: wanjiku.id, practitionerId: kariuki.id, facilityId: agaKhan.id,
      date: day(3, 14, 0), mode: "VIDEO", status: "CONFIRMED", reason: "Hypertension specialist review — referred by Dr. Amina Odhiambo",
      payment: { create: { userId: wanjikuU.id, amount: 2500, method: "MPESA", phone: wanjikuU.phone, status: "SUCCESS", mpesaReceipt: "SFM2B8XCV4", mpesaCheckoutId: "ws_CO_seed_a2", completedAt: day(-1, 16, 42) } },
    },
  });
  const conv = await prisma.conversation.create({
    data: { patientId: wanjiku.id, practitionerId: kariuki.id, appointmentId: a2.id, unlockedAt: day(-1, 16, 42), expiresAt: day(6) },
  });
  const kariukiUser = await prisma.user.findFirstOrThrow({ where: { practitioner: { id: kariuki.id } } });
  await prisma.message.create({ data: { conversationId: conv.id, senderId: wanjikuU.id, body: "Hello Dr. Kariuki, I've been referred by Dr. Amina for my blood pressure. Should I bring my previous readings?", createdAt: day(-1, 17, 2), readAt: day(-1, 18, 0) } });
  await prisma.message.create({ data: { conversationId: conv.id, senderId: kariukiUser.id, body: "Karibu Wanjiku. Yes — please have your home BP log and the prescription Dr. Amina gave you. We'll review everything on the video call.", createdAt: day(-1, 18, 5), readAt: day(-1, 18, 30) } });
  await prisma.message.create({ data: { conversationId: conv.id, senderId: wanjikuU.id, body: "Perfect, thank you. See you Thursday at 2pm.", createdAt: day(-1, 18, 31) } });

  // A3: pending payment (demo of retry/pay flow)
  await prisma.appointment.create({
    data: {
      code: "AFY-H4R8ZD", patientId: wanjiku.id, practitionerId: akinyi.id,
      date: day(7, 11, 0), mode: "VIDEO", status: "PENDING_PAYMENT", reason: "Stress management session",
      payment: { create: { userId: wanjikuU.id, amount: 1500, method: "MPESA", phone: wanjikuU.phone, status: "PENDING", mpesaCheckoutId: "ws_CO_seed_a3_stale" } },
    },
  });

  // John: completed dental visit + review
  const a4 = await prisma.appointment.create({
    data: {
      code: "AFY-D5N2VB", patientId: omondi.id, practitionerId: otieno.id, facilityId: jootrh.id,
      date: day(-21, 9, 0), mode: "IN_PERSON", status: "COMPLETED", reason: "Tooth ache, lower left molar",
      notes: "Caries on tooth 36. Filling done. Advised on brushing technique.",
      payment: { create: { userId: omondiU.id, amount: 1800, method: "MPESA", phone: omondiU.phone, status: "SUCCESS", mpesaReceipt: "SFMQ91LKT7", mpesaCheckoutId: "ws_CO_seed_a4", completedAt: day(-21, 8, 12) } },
    },
  });
  await prisma.review.create({
    data: { appointmentId: a4.id, patientId: omondi.id, practitionerId: otieno.id, rating: 4, comment: "Quick and professional. The clinic was busy so I waited about 20 minutes." },
  });

  // Halima: upcoming in-person
  await prisma.appointment.create({
    data: {
      code: "AFY-W9C6JM", patientId: halima.id, practitionerId: hassan.id, facilityId: coastGeneral.id,
      date: day(2, 9, 30), mode: "IN_PERSON", status: "CONFIRMED", reason: "Fatigue and frequent thirst — diabetes screening",
      payment: { create: { userId: halimaU.id, amount: 2000, method: "MPESA", phone: halimaU.phone, status: "SUCCESS", mpesaReceipt: "SFM8PL3QRD", mpesaCheckoutId: "ws_CO_seed_a5", completedAt: day(-2, 12, 5) } },
    },
  });

  // Lab orders
  await prisma.labOrder.create({
    data: {
      patientId: wanjiku.id, practitionerId: amina.id, testName: "Full Blood Count (FBC)", category: "Haematology",
      urgency: "ROUTINE", status: "COMPLETED", clinicalNotes: "Baseline before dose adjustment",
      resultText: "WBC 6.2 x10^9/L (normal) · Hb 13.1 g/dL (normal) · Platelets 245 x10^9/L (normal). No abnormalities detected.",
      resultAt: day(-8, 15, 0), createdAt: day(-10, 11, 0),
    },
  });
  await prisma.labOrder.create({
    data: { patientId: wanjiku.id, practitionerId: kariuki.id, testName: "Lipid Profile", category: "Biochemistry", urgency: "ROUTINE", status: "ORDERED", clinicalNotes: "Pre-review cardiovascular risk assessment", createdAt: day(-1, 18, 10) },
  });
  await prisma.labOrder.create({
    data: { patientId: halima.id, practitionerId: hassan.id, testName: "HbA1c + Fasting Blood Sugar", category: "Biochemistry", urgency: "URGENT", status: "SAMPLE_COLLECTED", createdAt: day(-1, 10, 0) },
  });

  // Medical records
  await prisma.medicalRecord.createMany({
    data: [
      { patientId: wanjiku.id, type: "Allergy", title: "Penicillin allergy", content: "Developed rash and swelling after amoxicillin course in 2019. Avoid all penicillin-class antibiotics.", createdBy: "Dr. Amina Odhiambo", createdAt: day(-400) },
      { patientId: wanjiku.id, type: "Diagnosis", title: "Essential hypertension (mild)", content: "Diagnosed March 2025. Managed with Amlodipine 5mg daily and lifestyle modification.", createdBy: "Dr. Amina Odhiambo", createdAt: day(-120) },
      { patientId: wanjiku.id, type: "Vaccination", title: "Tetanus booster", content: "Td vaccine administered, left deltoid. Next due 2035.", createdBy: "KNH Immunisation Clinic", createdAt: day(-200) },
      { patientId: omondi.id, type: "Diagnosis", title: "Dental caries — tooth 36", content: "Composite filling placed. Review in 6 months.", createdBy: "Dr. Brian Otieno", createdAt: day(-21) },
    ],
  });

  // Complaint (admin demo)
  await prisma.complaint.create({
    data: {
      userId: omondiU.id, category: "Payment", subject: "Double STK push during booking",
      description: "When booking my dental appointment I received two M-Pesa prompts. I cancelled one but please confirm I was only charged once.",
      status: "UNDER_REVIEW", assignedTo: "Kevin Maina",
    },
  });

  // Notifications
  await prisma.notification.createMany({
    data: [
      { userId: wanjikuU.id, type: "APPOINTMENT", title: "Appointment confirmed", body: "Your video consultation with Dr. Peter Kariuki (AFY-P7T3WN) is confirmed for Thursday 2:00 PM." },
      { userId: wanjikuU.id, type: "LAB", title: "Lab results ready", body: "Your Full Blood Count results are ready. No abnormalities detected." },
      { userId: wanjikuU.id, type: "PAYMENT", title: "Payment received", body: "M-Pesa receipt SFM2B8XCV4 — KSh 2,500 for appointment AFY-P7T3WN." },
      { userId: omondiU.id, type: "SYSTEM", title: "Complaint received", body: "We are reviewing your payment complaint and will respond within 48 hours." },
      { userId: halimaU.id, type: "APPOINTMENT", title: "Appointment reminder", body: "Your visit to Dr. Hassan Abdi at Coast General is in 2 days at 9:30 AM." },
    ],
  });

  // Audit trail starter
  await prisma.auditLog.createMany({
    data: [
      { userId: superAdmin.id, actorName: "Naomi Kilonzo", action: "SYSTEM_SEED", meta: JSON.stringify({ note: "Initial platform data created" }) },
      { userId: admin.id, actorName: "Kevin Maina", action: "VERIFY_PRACTITIONER", entity: "PractitionerProfile", entityId: amina.id, meta: JSON.stringify({ status: "VERIFIED" }) },
      { userId: wanjikuU.id, actorName: "Wanjiku Kamau", action: "PAYMENT_SUCCESS", entity: "Payment", meta: JSON.stringify({ receipt: "SFM2B8XCV4", amount: 2500 }) },
    ],
  });

  console.log("Seed complete.");
  console.log(`  Super admin : 0712000999 / ${PASSWORD}`);
  console.log(`  Admin       : 0712000100 / ${PASSWORD}`);
  console.log(`  Doctor      : 0712000010 / ${PASSWORD} (Dr. Amina Odhiambo)`);
  console.log(`  Patient     : 0712000001 / ${PASSWORD} (Wanjiku Kamau)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

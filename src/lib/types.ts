// Canonical string values for schema String fields (SQLite has no enums).
// Keep in sync with prisma/schema.prisma comments.

export const ROLES = ["PATIENT", "PRACTITIONER", "ADMIN", "SUPER_ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const USER_STATUSES = ["ACTIVE", "SUSPENDED", "LOCKED"] as const;

export const VERIFICATION_STATUSES = [
  "PENDING",
  "UNDER_REVIEW",
  "VERIFIED",
  "REJECTED",
  "SUSPENDED",
  "EXPIRED",
] as const;

export const APPOINTMENT_STATUSES = [
  "PENDING_PAYMENT",
  "PENDING",
  "CONFIRMED",
  "CHECKED_IN",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
] as const;

export const APPOINTMENT_MODES = ["IN_PERSON", "VIDEO", "HOME_VISIT", "CHAT"] as const;

export const PAYMENT_STATUSES = ["PENDING", "SUCCESS", "FAILED", "REFUNDED"] as const;

export const PRACTITIONER_CATEGORIES = [
  "Medical Doctor",
  "Specialist Doctor",
  "Dentist",
  "Clinical Officer",
  "Registered Nurse",
  "Midwife",
  "Pharmacist",
  "Laboratory Technologist",
  "Radiographer",
  "Physiotherapist",
  "Occupational Therapist",
  "Nutritionist",
  "Psychologist",
  "Psychiatrist",
  "Counsellor",
  "Optometrist",
  "Speech Therapist",
  "Home Care Nurse",
  "Community Health Promoter",
] as const;

export const SPECIALTIES = [
  "General Practice",
  "Paediatrics",
  "Obstetrics & Gynaecology",
  "Internal Medicine",
  "Surgery",
  "Cardiology",
  "Dermatology",
  "Orthopaedics",
  "Mental Health",
  "Dental",
  "Ophthalmology",
  "ENT",
  "Nutrition & Dietetics",
  "Physiotherapy",
  "Oncology",
  "Radiology",
  "Pathology",
  "Family Medicine",
] as const;

export const FACILITY_TYPES = [
  "National Referral Hospital",
  "County Referral Hospital",
  "Private Hospital",
  "Faith-Based Hospital",
  "Medical Centre",
  "Clinic",
  "Dispensary",
  "Pharmacy",
  "Laboratory",
  "Imaging Centre",
  "Nursing Home",
  "Home Healthcare Agency",
  "Ambulance Service",
  "Mental Health Centre",
  "Dialysis Centre",
  "Blood Bank",
  "Hospice",
] as const;

export const SERVICE_MODES: Record<string, string> = {
  IN_PERSON: "In person",
  VIDEO: "Video consult",
  HOME_VISIT: "Home visit",
  CHAT: "Secure chat",
};

export const STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PENDING: "Pending approval",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked in",
  IN_PROGRESS: "In consultation",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No show",
};

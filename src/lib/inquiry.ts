export const CONTACT_EMAIL = "hello@californiacatholicschools.org";

export const PARTNERSHIP_INTERESTS = ["verified-listing", "care-plan"] as const;
export type PartnershipInterest = (typeof PARTNERSHIP_INTERESTS)[number];

export const CONTACT_ROLES = ["parent", "administrator", "other"] as const;
export type ContactRole = (typeof CONTACT_ROLES)[number];

export type InquiryKind = "partnership" | "contact";

export type PartnershipInquiry = {
  kind: "partnership";
  schoolName: string;
  city: string;
  contactName: string;
  email: string;
  phone: string;
  interests: PartnershipInterest[];
  notes: string;
};

export type ContactInquiry = {
  kind: "contact";
  name: string;
  email: string;
  role: ContactRole;
  message: string;
};

export type InquiryPayload = PartnershipInquiry | ContactInquiry;

export type InquiryResult =
  | { ok: true; data: InquiryPayload }
  | { ok: false; errors: Record<string, string> };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[\d\s()+.-]{7,24}$/;

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string").map((item) => item.trim());
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

export function honeypotFilled(value: unknown): boolean {
  return asString(value).length > 0;
}

export function isPartnershipInterest(value: string): value is PartnershipInterest {
  return (PARTNERSHIP_INTERESTS as readonly string[]).includes(value);
}

export function isContactRole(value: string): value is ContactRole {
  return (CONTACT_ROLES as readonly string[]).includes(value);
}

export function validateInquiry(input: unknown): InquiryResult {
  if (!input || typeof input !== "object") return { ok: false, errors: { form: "Please complete the form and try again." } };
  const body = input as Record<string, unknown>;
  const kind = asString(body.kind) === "contact" ? "contact" : asString(body.kind) === "partnership" ? "partnership" : "";
  if (!kind) return { ok: false, errors: { form: "Unknown inquiry type." } };

  const errors: Record<string, string> = {};
  const email = asString(body.email).toLowerCase();
  if (!email) errors.email = "Enter an email address.";
  else if (!EMAIL_RE.test(email) || email.length > 120) errors.email = "Enter a valid email address.";

  if (kind === "partnership") {
    const schoolName = asString(body.schoolName);
    const city = asString(body.city);
    const contactName = asString(body.contactName);
    const phone = asString(body.phone);
    const notes = asString(body.notes);
    const interests = [...new Set(asStringArray(body.interests).filter(isPartnershipInterest))];

    if (!schoolName) errors.schoolName = "Enter the school name.";
    else if (schoolName.length > 120) errors.schoolName = "School name is too long.";
    if (!city) errors.city = "Enter the city.";
    else if (city.length > 80) errors.city = "City is too long.";
    if (!contactName) errors.contactName = "Enter a contact name.";
    else if (contactName.length > 80) errors.contactName = "Contact name is too long.";
    if (phone && !PHONE_RE.test(phone)) errors.phone = "Enter a valid phone number.";
    if (!interests.length) errors.interests = "Choose at least one option.";
    if (notes.length > 2000) errors.notes = "Notes must be 2,000 characters or fewer.";

    if (Object.keys(errors).length) return { ok: false, errors };
    return { ok: true, data: { kind, schoolName, city, contactName, email, phone, interests, notes } };
  }

  const name = asString(body.name);
  const message = asString(body.message);
  const roleRaw = asString(body.role) || "other";
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 80) errors.name = "Name is too long.";
  if (!isContactRole(roleRaw)) errors.role = "Choose who you are.";
  if (!message) errors.message = "Enter a message.";
  else if (message.length < 10) errors.message = "Please add a little more detail.";
  else if (message.length > 4000) errors.message = "Message must be 4,000 characters or fewer.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { kind: "contact", name, email, role: roleRaw as ContactRole, message } };
}

export function inquirySubject(data: InquiryPayload): string {
  if (data.kind === "partnership") return `Partnership inquiry: ${data.schoolName} (${data.city})`;
  return `Contact form: ${data.name}`;
}

export function inquiryText(data: InquiryPayload): string {
  if (data.kind === "partnership") {
    const labels = data.interests.map((id) => (id === "verified-listing" ? "$59/yr Verified Listing" : "Website & GBP Care Plan / Free Mini-Audit"));
    return [
      "New partnership inquiry",
      "",
      `School: ${data.schoolName}`,
      `City: ${data.city}`,
      `Contact: ${data.contactName}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || "Not provided"}`,
      `Interest: ${labels.join(", ")}`,
      `Notes: ${data.notes || "None"}`,
    ].join("\n");
  }
  const roleLabel = data.role === "parent" ? "Parent or guardian" : data.role === "administrator" ? "School administrator" : "Other";
  return ["New contact message", "", `Name: ${data.name}`, `Email: ${data.email}`, `Role: ${roleLabel}`, "", data.message].join("\n");
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] || char);
}

export function inquiryHtml(data: InquiryPayload): string {
  const rows =
    data.kind === "partnership"
      ? [
          ["School", data.schoolName],
          ["City", data.city],
          ["Contact", data.contactName],
          ["Email", data.email],
          ["Phone", data.phone || "Not provided"],
          ["Interest", data.interests.map((id) => (id === "verified-listing" ? "$59/yr Verified Listing" : "Website & GBP Care Plan / Free Mini-Audit")).join(", ")],
          ["Notes", data.notes || "None"],
        ]
      : [
          ["Name", data.name],
          ["Email", data.email],
          ["Role", data.role === "parent" ? "Parent or guardian" : data.role === "administrator" ? "School administrator" : "Other"],
          ["Message", data.message],
        ];
  const items = rows
    .map(([label, value]) => `<tr><th align="left" style="padding:6px 12px 6px 0;vertical-align:top">${escapeHtml(label)}</th><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`)
    .join("");
  return `<div style="font-family:Manrope,Arial,sans-serif;color:#12213a"><h1 style="font-size:20px">${escapeHtml(inquirySubject(data))}</h1><table>${items}</table></div>`;
}

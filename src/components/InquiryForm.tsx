"use client";

import { FormEvent, useState } from "react";
import { CONTACT_EMAIL, CONTACT_ROLES, PARTNERSHIP_INTERESTS, validateInquiry, type ContactRole, type InquiryKind, type PartnershipInterest } from "@/lib/inquiry";

type Status = { type: "idle" } | { type: "submitting" } | { type: "success"; message: string } | { type: "error"; message: string; errors?: Record<string, string> };

const INTEREST_LABELS: Record<PartnershipInterest, string> = {
  "verified-listing": "$59/yr Verified Listing",
  "care-plan": "Website & GBP Care Plan / Free Mini-Audit",
};

const ROLE_LABELS: Record<ContactRole, string> = {
  parent: "Parent or guardian",
  administrator: "School administrator or parish office",
  other: "Something else",
};

export function InquiryForm({ kind, defaultInterests = [] }: { kind: InquiryKind; defaultInterests?: PartnershipInterest[] }) {
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [interests, setInterests] = useState<PartnershipInterest[]>(defaultInterests);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload: Record<string, unknown> = {
      kind,
      company_website: String(data.get("company_website") || ""),
      email: String(data.get("email") || ""),
    };

    if (kind === "partnership") {
      payload.schoolName = String(data.get("schoolName") || "");
      payload.city = String(data.get("city") || "");
      payload.contactName = String(data.get("contactName") || "");
      payload.phone = String(data.get("phone") || "");
      payload.notes = String(data.get("notes") || "");
      payload.interests = interests;
    } else {
      payload.name = String(data.get("name") || "");
      payload.role = String(data.get("role") || "other");
      payload.message = String(data.get("message") || "");
    }

    const parsed = validateInquiry(payload);
    if (!parsed.ok) {
      setStatus({ type: "error", message: "Please fix the highlighted fields and try again.", errors: parsed.errors });
      return;
    }

    setStatus({ type: "submitting" });
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string; errors?: Record<string, string> };
      if (!response.ok || !result.ok) {
        setStatus({ type: "error", message: result.errors?.form || "Please fix the highlighted fields and try again.", errors: result.errors });
        return;
      }
      form.reset();
      setInterests(defaultInterests);
      setStatus({ type: "success", message: result.message || "Thank you. Your message was received." });
    } catch {
      setStatus({ type: "error", message: `We could not send your message just now. Please email ${CONTACT_EMAIL}.` });
    }
  }

  const errors = status.type === "error" ? status.errors || {} : {};
  const submitting = status.type === "submitting";

  return (
    <form className="inquiry-form" onSubmit={onSubmit} noValidate>
      <div className="hp" aria-hidden="true">
        <label>
          Company website
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {kind === "partnership" ? (
        <>
          <div className="form-grid">
            <label>
              School name
              <input name="schoolName" required maxLength={120} autoComplete="organization" aria-invalid={Boolean(errors.schoolName)} />
              {errors.schoolName ? <span className="field-error">{errors.schoolName}</span> : null}
            </label>
            <label>
              City
              <input name="city" required maxLength={80} autoComplete="address-level2" aria-invalid={Boolean(errors.city)} />
              {errors.city ? <span className="field-error">{errors.city}</span> : null}
            </label>
            <label>
              Contact name
              <input name="contactName" required maxLength={80} autoComplete="name" aria-invalid={Boolean(errors.contactName)} />
              {errors.contactName ? <span className="field-error">{errors.contactName}</span> : null}
            </label>
            <label>
              School email
              <input name="email" type="email" required maxLength={120} autoComplete="email" aria-invalid={Boolean(errors.email)} />
              {errors.email ? <span className="field-error">{errors.email}</span> : null}
            </label>
            <label>
              Phone
              <input name="phone" type="tel" maxLength={24} autoComplete="tel" aria-invalid={Boolean(errors.phone)} />
              {errors.phone ? <span className="field-error">{errors.phone}</span> : null}
            </label>
          </div>
          <fieldset className="interest-set">
            <legend>I am interested in</legend>
            {PARTNERSHIP_INTERESTS.map((id) => (
              <label key={id} className="check">
                <input
                  type="checkbox"
                  checked={interests.includes(id)}
                  onChange={(event) =>
                    setInterests((current) => (event.target.checked ? [...current, id] : current.filter((item) => item !== id)))
                  }
                />
                {INTEREST_LABELS[id]}
              </label>
            ))}
            {errors.interests ? <span className="field-error">{errors.interests}</span> : null}
          </fieldset>
          <label>
            Notes (optional)
            <textarea name="notes" rows={4} maxLength={2000} aria-invalid={Boolean(errors.notes)} />
            {errors.notes ? <span className="field-error">{errors.notes}</span> : null}
          </label>
        </>
      ) : (
        <>
          <div className="form-grid">
            <label>
              Your name
              <input name="name" required maxLength={80} autoComplete="name" aria-invalid={Boolean(errors.name)} />
              {errors.name ? <span className="field-error">{errors.name}</span> : null}
            </label>
            <label>
              Email
              <input name="email" type="email" required maxLength={120} autoComplete="email" aria-invalid={Boolean(errors.email)} />
              {errors.email ? <span className="field-error">{errors.email}</span> : null}
            </label>
          </div>
          <label>
            I am a
            <select name="role" defaultValue="parent">
              {CONTACT_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
            {errors.role ? <span className="field-error">{errors.role}</span> : null}
          </label>
          <label>
            Message
            <textarea name="message" rows={5} required maxLength={4000} aria-invalid={Boolean(errors.message)} />
            {errors.message ? <span className="field-error">{errors.message}</span> : null}
          </label>
        </>
      )}

      <div className="form-actions">
        <button className="btn primary" type="submit" disabled={submitting}>
          {submitting ? "Sending…" : kind === "partnership" ? "Send inquiry" : "Send message"}
        </button>
        <p className="form-help">We use your email only to reply. You can also write to {CONTACT_EMAIL}.</p>
      </div>
      {status.type === "success" ? (
        <p className="form-status success" role="status">
          {status.message}
        </p>
      ) : null}
      {status.type === "error" ? (
        <p className="form-status error" role="alert">
          {status.message}
        </p>
      ) : null}
    </form>
  );
}

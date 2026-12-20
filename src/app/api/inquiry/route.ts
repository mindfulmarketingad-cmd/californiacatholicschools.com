import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { CONTACT_EMAIL, honeypotFilled, inquiryHtml, inquirySubject, inquiryText, validateInquiry } from "@/lib/inquiry";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function confirmation(delivered: boolean): string {
  if (delivered) return "Thank you. Your message was sent, and we will reply to the email address you provided.";
  return `Thank you. Your message was received. If you do not hear from us, email ${CONTACT_EMAIL}.`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, errors: { form: "Please complete the form and try again." } }, { status: 400 });
  }

  const raw = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  if (honeypotFilled(raw.company_website)) {
    return NextResponse.json({ ok: true, message: confirmation(false) });
  }

  if (rateLimited(clientIp(request))) {
    return NextResponse.json({ ok: false, errors: { form: "Please wait a few minutes before sending another message." } }, { status: 429 });
  }

  const parsed = validateInquiry(raw);
  if (!parsed.ok) return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 400 });

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.info("[inquiry] RESEND_API_KEY is not set; logging submission instead of sending email.", inquiryText(parsed.data));
    return NextResponse.json({ ok: true, delivered: false, message: confirmation(false) });
  }

  const from = process.env.RESEND_FROM?.trim() || `California Catholic Schools <${CONTACT_EMAIL}>`;
  const to = process.env.INQUIRY_TO?.trim() || CONTACT_EMAIL;
  const idempotencyKey = `inquiry/${parsed.data.kind}/${createHash("sha256").update(JSON.stringify(parsed.data)).digest("hex").slice(0, 24)}/${new Date().toISOString().slice(0, 13)}`;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send(
      {
        from,
        to: [to],
        replyTo: parsed.data.email,
        subject: inquirySubject(parsed.data),
        text: inquiryText(parsed.data),
        html: inquiryHtml(parsed.data),
      },
      { idempotencyKey },
    );
    if (error) {
      console.error("[inquiry] Resend rejected the message:", error.message);
      return NextResponse.json(
        { ok: false, errors: { form: `We could not send your message just now. Please email ${CONTACT_EMAIL}.` } },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("[inquiry] Failed to send email:", error);
    return NextResponse.json(
      { ok: false, errors: { form: `We could not send your message just now. Please email ${CONTACT_EMAIL}.` } },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, delivered: true, message: confirmation(true) });
}

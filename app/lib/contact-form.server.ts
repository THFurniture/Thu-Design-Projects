import { sendContactInquiry } from "./smtp-mailer.server";

const SCOPES = ["Residential", "Interior", "Consultation"] as const;
const MIN_FORM_AGE_MS = 3_000;
const MAX_FORM_AGE_MS = 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

type Scope = (typeof SCOPES)[number];

export type ContactSubmission = {
  name: string;
  email: string;
  scope: Scope;
  message: string;
};

export type ContactActionData = {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<keyof ContactSubmission, string>>;
};

const rateLimitBuckets = new Map<string, number[]>();

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function cleanHeaderValue(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

function passesOriginCheck(request: Request) {
  const siteOrigin = process.env.SITE_ORIGIN?.trim();

  if (!siteOrigin) {
    return true;
  }

  const allowedOrigin = new URL(siteOrigin).origin;
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  if (origin) {
    return origin === allowedOrigin;
  }

  if (referer) {
    return new URL(referer).origin === allowedOrigin;
  }

  return false;
}

function passesTimestampCheck(formData: FormData) {
  const startedAt = Number(getString(formData, "startedAt"));

  if (!Number.isFinite(startedAt)) {
    return false;
  }

  const age = Date.now() - startedAt;
  return age >= MIN_FORM_AGE_MS && age <= MAX_FORM_AGE_MS;
}

function passesRateLimit(key: string) {
  const now = Date.now();
  const recent = (rateLimitBuckets.get(key) || []).filter((time) => now - time < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitBuckets.set(key, recent);
    return false;
  }

  recent.push(now);
  rateLimitBuckets.set(key, recent);
  return true;
}

function validateSubmission(formData: FormData): {
  submission?: ContactSubmission;
  fieldErrors: ContactActionData["fieldErrors"];
} {
  const name = cleanHeaderValue(getString(formData, "name"));
  const email = cleanHeaderValue(getString(formData, "email")).toLowerCase();
  const scope = cleanHeaderValue(getString(formData, "scope"));
  const message = getString(formData, "message");
  const fieldErrors: ContactActionData["fieldErrors"] = {};

  if (!name) {
    fieldErrors.name = "Please enter your name.";
  } else if (name.length > 50) {
    fieldErrors.name = "Please keep your name under 50 characters.";
  }

  if (!email) {
    fieldErrors.email = "Please enter your email.";
  } else if (email.length > 254 || !isValidEmail(email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (!SCOPES.includes(scope as Scope)) {
    fieldErrors.scope = "Please select a project scope.";
  }

  if (!message) {
    fieldErrors.message = "Please enter a short message.";
  } else if (message.length > 4000) {
    fieldErrors.message = "Please keep your message under 4000 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    fieldErrors,
    submission: {
      name,
      email,
      scope: scope as Scope,
      message,
    },
  };
}

export async function handleContactFormSubmission(request: Request): Promise<ContactActionData> {
  if (request.method !== "POST") {
    return {
      ok: false,
      message: "Invalid request method.",
    };
  }

  if (!passesOriginCheck(request)) {
    return {
      ok: false,
      message: "Delivery failed. Please try again.",
    };
  }

  const formData = await request.formData();
  const company = getString(formData, "company");

  if (company) {
    return {
      ok: true,
      message: "Inquiry sent. We will respond within 48 hours.",
    };
  }

  if (!passesTimestampCheck(formData)) {
    return {
      ok: false,
      message: "Please wait a moment before submitting the form.",
    };
  }

  const { submission, fieldErrors } = validateSubmission(formData);

  if (!submission) {
    return {
      ok: false,
      message: "Please check the form and try again.",
      fieldErrors,
    };
  }

  const clientIp = getClientIp(request);

  if (!passesRateLimit(`ip:${clientIp}`) || !passesRateLimit(`email:${submission.email}`)) {
    return {
      ok: false,
      message: "Too many submissions. Please try again later.",
    };
  }

  try {
    await sendContactInquiry(submission);
  } catch (error) {
    console.error("Contact form delivery failed", {
      error: error instanceof Error ? error.message : "Unknown error",
      emailDomain: submission.email.split("@")[1],
    });

    return {
      ok: false,
      message: "Delivery failed. Please try again.",
    };
  }

  return {
    ok: true,
    message: "Inquiry sent. We will respond within 48 hours.",
  };
}

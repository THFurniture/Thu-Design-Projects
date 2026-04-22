import nodemailer from "nodemailer";
import { renderContactInquiryEmail, renderContactInquiryText } from "./contact-email.server";
import type { ContactSubmission } from "./contact-form.server";

type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  toEmail: string;
  fromEmail: string;
  siteName: string;
};

function requireEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getSmtpConfig(): SmtpConfig {
  return {
    host: requireEnv("SMTP_HOST"),
    port: Number(requireEnv("SMTP_PORT")),
    secure: requireEnv("SMTP_SECURE") === "true",
    user: requireEnv("SMTP_USER"),
    pass: requireEnv("SMTP_PASS"),
    toEmail: requireEnv("CONTACT_TO_EMAIL"),
    fromEmail: requireEnv("CONTACT_FROM_EMAIL"),
    siteName: process.env.SITE_NAME?.trim() || "THU Design Projects",
  };
}

function getTransporter(config: SmtpConfig) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    disableFileAccess: true,
    disableUrlAccess: true,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

export async function sendContactInquiry(submission: ContactSubmission) {
  const config = getSmtpConfig();
  const transporter = getTransporter(config);

  await transporter.sendMail({
    from: config.fromEmail,
    to: config.toEmail,
    replyTo: submission.email,
    subject: `[${config.siteName}] New website inquiry from ${submission.name}`,
    html: renderContactInquiryEmail(submission),
    text: renderContactInquiryText(submission),
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}

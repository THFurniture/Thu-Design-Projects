import type { ContactSubmission } from "./contact-form.server";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderContactInquiryEmail(submission: ContactSubmission) {
  const name = escapeHtml(submission.name);
  const email = escapeHtml(submission.email);
  const scope = escapeHtml(submission.scope);
  const message = escapeHtml(submission.message).replaceAll("\n", "<br />");

  return `
    <!doctype html>
    <html>
      <body style="margin:0;padding:0;background:#f5f2ec;color:#181716;font-family:Arial,sans-serif;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2ec;padding:32px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border:1px solid #ded8ce;">
                <tr>
                  <td style="padding:32px;">
                    <p style="margin:0 0 8px;color:#8b877d;font-size:12px;letter-spacing:2px;text-transform:uppercase;">New Website Inquiry</p>
                    <h1 style="margin:0 0 24px;font-size:28px;line-height:1.2;font-weight:400;color:#181716;">${name}</h1>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding:12px 0;border-top:1px solid #eee8df;color:#8b877d;width:120px;">Email</td>
                        <td style="padding:12px 0;border-top:1px solid #eee8df;color:#181716;">${email}</td>
                      </tr>
                      <tr>
                        <td style="padding:12px 0;border-top:1px solid #eee8df;color:#8b877d;width:120px;">Scope</td>
                        <td style="padding:12px 0;border-top:1px solid #eee8df;color:#181716;">${scope}</td>
                      </tr>
                      <tr>
                        <td style="padding:12px 0;border-top:1px solid #eee8df;color:#8b877d;width:120px;vertical-align:top;">Message</td>
                        <td style="padding:12px 0;border-top:1px solid #eee8df;color:#181716;line-height:1.6;">${message}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

export function renderContactInquiryText(submission: ContactSubmission) {
  return [
    "New Website Inquiry",
    "",
    `Name: ${submission.name}`,
    `Email: ${submission.email}`,
    `Scope: ${submission.scope}`,
    "",
    "Message:",
    submission.message,
  ].join("\n");
}

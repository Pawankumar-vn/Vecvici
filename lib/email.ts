import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || "noreply@yourdomain.com";

const APP_NAME = "SecureSandbox";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Central email sender.
 * - In production: sends via Resend.
 * - In dev (no RESEND_API_KEY): logs to console so you can still copy the link.
 */
export async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
  if (resend) {
    try {
      const { data, error } = await resend.emails.send({
        from: FROM_EMAIL,
        to,
        subject,
        html,
        text,
      });
      if (error) {
        console.error("[Email] Resend error:", error);
      } else {
        console.log(`[Email] Sent to ${to} (id: ${data?.id})`);
      }
    } catch (err) {
      console.error("[Email] Failed to send via Resend:", err);
    }
  } else {
    // Dev fallback — print to console
    console.log(`\n======================================================`);
    console.log(`[DEV EMAIL] To: ${to}`);
    console.log(`[DEV EMAIL] Subject: ${subject}`);
    console.log(`[DEV EMAIL] Body:\n${text}`);
    console.log(`======================================================\n`);
  }
}

// ---------------------------------------------------------------------------
// Email template helpers
// ---------------------------------------------------------------------------

export function buildVerificationEmail(name: string, url: string) {
  return {
    subject: `Verify your email — ${APP_NAME}`,
    text: `Hi ${name},\n\nPlease verify your email address by clicking the link below:\n\n${url}\n\nThis link expires in 24 hours.\n\nIf you didn't create an account, you can ignore this email.\n\n— ${APP_NAME}`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify your email</title>
</head>
<body style="margin:0;padding:0;background:#111113;font-family:ui-sans-serif,system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#111113;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#1C1C1F;border:1px solid #2A2A2E;border-radius:12px;overflow:hidden;max-width:560px;width:100%;">
          <tr>
            <td style="padding:32px 40px;border-bottom:1px solid #2A2A2E;">
              <p style="margin:0;font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#34D399;">🔒 ${APP_NAME}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#F5F5F5;">Verify your email address</h1>
              <p style="margin:0 0 24px;font-size:14px;color:#A1A1AA;line-height:1.6;">Hi ${name},<br/><br/>Thanks for signing up. Click the button below to confirm your email address and activate your account.</p>
              <a href="${url}" style="display:inline-block;padding:12px 28px;background:#34D399;color:#0a0a0c;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;margin-bottom:24px;">Verify Email Address</a>
              <p style="margin:24px 0 0;font-size:12px;color:#71717A;">Or copy this link into your browser:<br/><span style="color:#34D399;word-break:break-all;">${url}</span></p>
              <p style="margin:24px 0 0;font-size:12px;color:#71717A;">This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 40px;border-top:1px solid #2A2A2E;">
              <p style="margin:0;font-size:11px;color:#52525B;">© ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  };
}

export function buildPasswordResetEmail(name: string, url: string) {
  return {
    subject: `Reset your password — ${APP_NAME}`,
    text: `Hi ${name},\n\nWe received a request to reset the password for your ${APP_NAME} account.\n\nClick the link below to set a new password:\n\n${url}\n\nThis link expires in 1 hour.\n\nIf you didn't request a password reset, you can safely ignore this email.\n\n— ${APP_NAME}`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset your password</title>
</head>
<body style="margin:0;padding:0;background:#111113;font-family:ui-sans-serif,system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#111113;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#1C1C1F;border:1px solid #2A2A2E;border-radius:12px;overflow:hidden;max-width:560px;width:100%;">
          <tr>
            <td style="padding:32px 40px;border-bottom:1px solid #2A2A2E;">
              <p style="margin:0;font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#34D399;">🔒 ${APP_NAME}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#F5F5F5;">Reset your password</h1>
              <p style="margin:0 0 24px;font-size:14px;color:#A1A1AA;line-height:1.6;">Hi ${name},<br/><br/>We received a request to reset the password for your account. Click the button below to set a new password.</p>
              <a href="${url}" style="display:inline-block;padding:12px 28px;background:#34D399;color:#0a0a0c;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;margin-bottom:24px;">Reset Password</a>
              <p style="margin:24px 0 0;font-size:12px;color:#71717A;">Or copy this link into your browser:<br/><span style="color:#34D399;word-break:break-all;">${url}</span></p>
              <p style="margin:24px 0 0;font-size:12px;color:#71717A;">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email — your password will not be changed.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 40px;border-top:1px solid #2A2A2E;">
              <p style="margin:0;font-size:11px;color:#52525B;">© ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  };
}

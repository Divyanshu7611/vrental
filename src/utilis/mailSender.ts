import nodemailer, { type Transporter } from "nodemailer";

/**
 * The one place the app sends email. Every route (OTP, register, reset password,
 * interested/call notifications, admin reminders) calls this, and it only ever
 * sends through nodemailer over SMTP.
 *
 * Configured SMTP accounts are tried in order until one succeeds:
 *   1. HOST_NAME / EMAIL_PORT / MAIL_USER / MAIL_PASSWORD (e.g. Gmail app password)
 *   2. BREVO_SMTP_USER / BREVO_SMTP_KEY (Brevo SMTP relay), if set
 */

interface EmailOptions {
  email: string;
  title: string;
  body?: string;
  text?: string;
}

interface SmtpAccount {
  name: string;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

function escapeTextForHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getSmtpAccounts(): SmtpAccount[] {
  const accounts: SmtpAccount[] = [];

  const host = process.env.HOST_NAME?.trim();
  const portStr = process.env.EMAIL_PORT?.trim();
  const user = process.env.MAIL_USER?.trim();
  const pass = process.env.MAIL_PASSWORD?.trim();
  if (host && portStr && user && pass) {
    const port = parseInt(portStr, 10);
    const secureEnv = process.env.EMAIL_SECURE?.trim().toLowerCase();
    accounts.push({
      name: "SMTP",
      host,
      port,
      // 465 = implicit TLS; 587 = STARTTLS (secure: false, still encrypted)
      secure: secureEnv ? secureEnv === "true" : port === 465,
      user,
      pass,
      from: user,
    });
  }

  const brevoUser = process.env.BREVO_SMTP_USER?.trim();
  const brevoKey = process.env.BREVO_SMTP_KEY?.trim();
  if (brevoUser && brevoKey) {
    const port = parseInt(process.env.BREVO_SMTP_PORT || "587", 10);
    accounts.push({
      name: "Brevo SMTP",
      host: process.env.BREVO_SMTP_HOST?.trim() || "smtp-relay.brevo.com",
      port,
      secure: port === 465,
      user: brevoUser,
      pass: brevoKey,
      from: process.env.BREVO_SENDER_EMAIL?.trim() || brevoUser,
    });
  }

  return accounts;
}

// Reuse SMTP connections across calls in the same server instance.
const transporters = new Map<string, Transporter>();

function getTransporter(account: SmtpAccount): Transporter {
  const cacheKey = `${account.host}:${account.port}:${account.user}`;
  let transporter = transporters.get(cacheKey);
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: account.host,
      port: account.port,
      secure: account.secure,
      auth: { user: account.user, pass: account.pass },
    });
    transporters.set(cacheKey, transporter);
  }
  return transporter;
}

const mailerSender = async ({ email, title, body, text }: EmailOptions) => {
  const html =
    body ??
    (text != null && text !== "" ? `<p>${escapeTextForHtml(text)}</p>` : undefined);

  if (!html) {
    throw new Error("Failed To Send Email: Email must include html body or plain text");
  }

  const accounts = getSmtpAccounts();
  if (accounts.length === 0) {
    throw new Error(
      "Failed To Send Email: Missing email config: set HOST_NAME / EMAIL_PORT / MAIL_USER / MAIL_PASSWORD (or BREVO_SMTP_USER + BREVO_SMTP_KEY)"
    );
  }

  const errors: string[] = [];

  for (const account of accounts) {
    try {
      const info = await getTransporter(account).sendMail({
        from: `"VRENTAL" <${account.from}>`,
        to: email,
        subject: title,
        html,
        text,
      });
      console.log(`Email sent via ${account.name}: %s`, info.messageId);
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Email via ${account.name} failed:`, message);
      errors.push(`${account.name}: ${message}`);
    }
  }

  // Preserve the underlying reasons so API routes can return a useful message.
  throw new Error(`Failed To Send Email: ${errors.join(" | ")}`);
};

export default mailerSender;

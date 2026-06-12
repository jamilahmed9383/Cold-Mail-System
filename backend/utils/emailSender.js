/**
 * emailSender.js
 *
 * Supports three sending modes (auto-detected from .env):
 *   1. SendGrid  — set SENDGRID_API_KEY
 *   2. Brevo     — set BREVO_API_KEY
 *   3. Console   — no key set → logs to console (safe dev mode, no emails sent)
 */

const sgMail = require('@sendgrid/mail');

/**
 * Send one email.
 *
 * @param {Object} params - { to, toName, subject, body }
 * @returns {{ success: boolean, messageId?: string, error?: string }}
 */
async function sendEmail({ to, toName, subject, body }) {
  if (process.env.SENDGRID_API_KEY) {
    return sendViaSendGrid({ to, toName, subject, body });
  }
  if (process.env.BREVO_API_KEY) {
    return sendViaBrevo({ to, toName, subject, body });
  }
  return sendToConsole({ to, toName, subject, body });
}

// ── SendGrid ──────────────────────────────────────────────────────────────────
async function sendViaSendGrid({ to, toName, subject, body }) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  try {
    const [response] = await sgMail.send({
      to: { email: to, name: toName },
      from: {
        email: process.env.SENDGRID_FROM_EMAIL,
        name:  process.env.SENDGRID_FROM_NAME || 'Cold Email System',
      },
      subject,
      text: body,
      html: bodyToHtml(body),
      trackingSettings: {
        clickTracking:  { enable: true },
        openTracking:   { enable: true },
      },
    });
    return { success: true, messageId: response.headers['x-message-id'] };
  } catch (err) {
    const msg = err.response?.body?.errors?.[0]?.message || err.message;
    console.error('SendGrid error:', msg);
    return { success: false, error: msg };
  }
}

// ── Brevo (formerly Sendinblue) ───────────────────────────────────────────────
async function sendViaBrevo({ to, toName, subject, body }) {
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name:  process.env.SENDGRID_FROM_NAME || 'Cold Email System',
          email: process.env.SENDGRID_FROM_EMAIL,
        },
        to: [{ email: to, name: toName }],
        subject,
        textContent: body,
        htmlContent: bodyToHtml(body),
      }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.message };
    return { success: true, messageId: data.messageId };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ── Console mock (development fallback) ──────────────────────────────────────
function sendToConsole({ to, toName, subject, body }) {
  console.log('\n' + '─'.repeat(60));
  console.log(`📧 [MOCK SEND] To: ${toName} <${to}>`);
  console.log(`Subject: ${subject}`);
  console.log('Body:');
  console.log(body);
  console.log('─'.repeat(60) + '\n');
  return { success: true, messageId: 'mock-' + Date.now() };
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function bodyToHtml(text) {
  return `<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7;color:#333;max-width:600px;margin:0 auto;padding:32px 24px">
  ${text.split('\n').map(line => `<p style="margin:0 0 12px">${line || '&nbsp;'}</p>`).join('')}
</body>
</html>`;
}

module.exports = { sendEmail };

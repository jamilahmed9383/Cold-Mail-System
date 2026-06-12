/**
 * emailGenerator.js
 * Uses Claude (claude-sonnet-4-20250514) to generate personalized cold emails.
 * Falls back to a template if the API call fails.
 */

const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const CTA_TEXT = {
  reply:  'Would you be open to a quick reply to this email?',
  call:   'Would you be open to a quick 10-minute call this week?',
  demo:   'Can I book you in for a free 20-minute demo?',
  visit:  'Feel free to visit our website to learn more and get started.',
};

/**
 * Generate a personalized cold email for one business.
 *
 * @param {Object} biz  - { name, email, address, city }
 * @param {Object} opts - { senderName, senderContact, serviceDescription, category, location, ctaType }
 * @returns {{ subject: string, body: string }}
 */
async function generateEmail(biz, opts) {
  const {
    senderName = 'Sender',
    senderContact = '',
    serviceDescription,
    category,
    location,
    ctaType = 'call',
  } = opts;

  const cta = CTA_TEXT[ctaType] || CTA_TEXT.call;
  const bizLocation = biz.city || biz.address || location;

  const prompt = `You are writing a professional cold outreach email on behalf of ${senderName}.

Target business:
- Name: ${biz.name}
- Industry: ${category}
- Location: ${bizLocation}

Sender info:
- Name: ${senderName}
- Contact: ${senderContact}

Service being promoted:
${serviceDescription}

Call to action: ${cta}

Write a concise, genuine cold email. Rules:
1. Subject line: specific, relevant, no spam words, under 60 characters
2. Body: under 160 words, personalized to the business type, no generic filler
3. Reference the business name naturally
4. One clear call to action
5. End with sender's name and contact info
6. Do NOT use all-caps, excessive exclamation marks, or spammy phrases

Respond in EXACTLY this format — nothing else:
SUBJECT: [subject line]
BODY:
[email body]`;

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content.map(c => c.text || '').join('');
    const subjectMatch = text.match(/SUBJECT:\s*(.+)/);
    const bodyMatch    = text.match(/BODY:\s*([\s\S]+)/);

    return {
      subject: subjectMatch ? subjectMatch[1].trim() : `Partnership opportunity for ${biz.name}`,
      body:    bodyMatch    ? bodyMatch[1].trim()    : text.trim(),
    };
  } catch (err) {
    console.error('Claude API error:', err.message, '— using template fallback');
    return templateFallback(biz, opts, cta);
  }
}

function templateFallback(biz, opts, cta) {
  const { senderName, senderContact, serviceDescription, category } = opts;
  const shortDesc = serviceDescription.length > 120
    ? serviceDescription.slice(0, 120) + '...'
    : serviceDescription;

  return {
    subject: `Quick question for ${biz.name}`,
    body: `Dear ${biz.name} team,

I noticed you're a ${category} and wanted to reach out about an opportunity that could benefit your business.

${shortDesc}

${cta}

Best regards,
${senderName}
${senderContact}`,
  };
}

module.exports = { generateEmail };

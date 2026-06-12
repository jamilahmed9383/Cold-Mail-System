const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const EmailLog = require('../models/EmailLog');
const { findBusinesses } = require('../utils/businessLookup');
const { generateEmail } = require('../utils/emailGenerator');
const { sendEmail } = require('../utils/emailSender');

// POST /api/campaigns — create and launch a campaign
router.post('/', async (req, res) => {
  try {
    const {
      senderName, senderContact, serviceDescription,
      category, location, ctaType,
    } = req.body;

    if (!senderName || !serviceDescription || !category || !location) {
      return res.status(400).json({ error: 'senderName, serviceDescription, category, and location are required.' });
    }

    // Find matching businesses
    const businesses = await findBusinesses(category, location);
    if (businesses.length === 0) {
      return res.status(404).json({ error: `No businesses found for category "${category}" in "${location}".` });
    }

    // Create campaign record
    const campaign = await Campaign.create({
      name: `${category} — ${location}`,
      senderName,
      senderContact: senderContact || '',
      serviceDescription,
      category,
      location,
      ctaType: ctaType || 'call',
      status: 'running',
      totalBusinesses: businesses.length,
    });

    // Respond immediately — send emails in background
    res.status(201).json({
      message: 'Campaign created and running.',
      campaignId: campaign._id,
      totalBusinesses: businesses.length,
    });

    // ── Background email sending ────────────────────────
    const delayMs = parseInt(process.env.EMAIL_DELAY_MS) || 7000;
    const maxEmails = parseInt(process.env.MAX_EMAILS_PER_CAMPAIGN) || 100;
    const bizSlice = businesses.slice(0, maxEmails);

    for (const biz of bizSlice) {
      try {
        const { subject, body } = await generateEmail(biz, {
          senderName, senderContact, serviceDescription,
          category, location, ctaType,
        });

        const log = await EmailLog.create({
          campaignId: campaign._id,
          businessId: biz._id || null,
          businessName: biz.name,
          businessEmail: biz.email,
          subject,
          body,
          status: 'pending',
        });

        const result = await sendEmail({
          to: biz.email,
          toName: biz.name,
          subject,
          body,
        });

        await EmailLog.findByIdAndUpdate(log._id, {
          status: result.success ? 'sent' : 'failed',
          sendgridMessageId: result.messageId || null,
          errorMessage: result.error || null,
          sentAt: result.success ? new Date() : null,
        });

        await Campaign.findByIdAndUpdate(campaign._id, {
          $inc: result.success ? { sentCount: 1 } : { failedCount: 1 },
        });

        await new Promise(r => setTimeout(r, delayMs));
      } catch (err) {
        console.error(`Failed for ${biz.name}:`, err.message);
        await Campaign.findByIdAndUpdate(campaign._id, { $inc: { failedCount: 1 } });
      }
    }

    await Campaign.findByIdAndUpdate(campaign._id, {
      status: 'completed',
      completedAt: new Date(),
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/campaigns — list all campaigns
router.get('/', async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 }).limit(50);
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/campaigns/:id — get single campaign status
router.get('/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ error: 'Campaign not found.' });
    res.json(campaign);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/campaigns/:id/logs — get email logs for a campaign
router.get('/:id/logs', async (req, res) => {
  try {
    const logs = await EmailLog.find({ campaignId: req.params.id }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/campaigns/preview — generate a preview email without sending
router.post('/preview', async (req, res) => {
  try {
    const { senderName, senderContact, serviceDescription, category, location, ctaType } = req.body;
    const businesses = await findBusinesses(category, location);
    const sampleBiz = businesses[0] || { name: 'Sample Business', email: 'sample@example.com', address: location };
    const { subject, body } = await generateEmail(sampleBiz, {
      senderName, senderContact, serviceDescription, category, location, ctaType,
    });
    res.json({ subject, body, previewFor: sampleBiz.name, totalFound: businesses.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

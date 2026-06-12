const express = require('express');
const router = express.Router();
const EmailLog = require('../models/EmailLog');

// GET /api/emails — list all email logs with optional filters
router.get('/', async (req, res) => {
  try {
    const { status, campaignId, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (campaignId) filter.campaignId = campaignId;

    const logs = await EmailLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await EmailLog.countDocuments(filter);
    res.json({ logs, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/emails/stats — aggregate stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await EmailLog.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const result = { sent: 0, opened: 0, replied: 0, failed: 0, pending: 0 };
    stats.forEach(s => { result[s._id] = s.count; });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/emails/webhook — handle SendGrid event webhooks
// Register this URL in SendGrid: Settings > Mail Settings > Event Webhook
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const events = JSON.parse(req.body);
    for (const event of events) {
      if (event.sg_message_id) {
        const msgId = event.sg_message_id.split('.')[0];
        if (event.event === 'open') {
          await EmailLog.findOneAndUpdate(
            { sendgridMessageId: msgId },
            { status: 'opened', openedAt: new Date(event.timestamp * 1000) }
          );
        } else if (event.event === 'bounce' || event.event === 'dropped') {
          await EmailLog.findOneAndUpdate(
            { sendgridMessageId: msgId },
            { status: 'bounced', errorMessage: event.reason }
          );
        }
      }
    }
    res.sendStatus(200);
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.sendStatus(200); // Always 200 to SendGrid
  }
});

module.exports = router;

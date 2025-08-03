// routes/sms.js

const express = require('express');
const router = express.Router();
const sendSMS = require('../utils/sendSMS'); // 📦 You must also create this next

// Public route — no token required
router.post('/send-sms', async (req, res) => {
  const { phone, message } = req.body;

  if (!phone || !message) {
    return res.status(400).json({ error: 'Phone and message are required' });
  }

  try {
    await sendSMS(phone, message);
    res.status(200).json({ message: '✅ SMS sent successfully' });
  } catch (error) {
    console.error('❌ SMS error:', error.message);
    res.status(500).json({ error: 'Failed to send SMS' });
  }
});

module.exports = router;

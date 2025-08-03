const express = require('express');
const router = express.Router();
const LoginLog = require('../models/Login');
const protect = require('../middleware/authMiddleware'); // Ensure only admins can access

// 👁️ View login logs with optional filters
router.get('/logs/login', protect, async (req, res) => {
  try {
    const { userId, from, to } = req.query;
    const filter = {};

    if (userId) {
      filter.userId = userId;
    }

    if (from || to) {
      filter.timestamp = {};
      if (from) filter.timestamp.$gte = new Date(from);
      if (to) filter.timestamp.$lte = new Date(to);
    }

    const logs = await LoginLog.find(filter)
      .populate('userId', 'username role')
      .sort({ timestamp: -1 });

    res.json(logs);
  } catch (err) {
    console.error('Error fetching login logs:', err);
    res.status(500).json({ message: 'Failed to fetch login logs' });
  }
});

module.exports = router;

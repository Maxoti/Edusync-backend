// routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const LoginLog = require('../models/Login'); // ✅ correct model path

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'MaxwellsUltraSecretKey';

// ✅ Login route
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Invalid username or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid username or password' });

    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // ✅ Log login attempt
    await LoginLog.create({
      userId: user._id,
      role: user.role,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      timestamp: new Date()
    });

    res.json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        role: user.role
      }
    });

  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ Seed admin route
router.get('/seed-admin', async (req, res) => {
  try {
    const existing = await User.findOne({ username: 'admin' });
    if (existing) return res.send('Admin already exists.');

    const hashedPassword = await bcrypt.hash('Admin1994#max', 10);
    const admin = new User({
      fullName: 'System Admin',
      username: 'admin',
      password: hashedPassword,
      role: 'Admin'
    });

    await admin.save();
    res.send('Admin user created.');
  } catch (err) {
    console.error('Seed admin error:', err.message);
    res.status(500).send('Failed to create admin');
  }
});

module.exports = router;

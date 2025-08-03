// routes/parentAuth.js
const express = require('express');
const Student = require('../models/student');
const protectParent = require('../middleware/protectParent');
const router = express.Router();
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 🔐 Parent Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email, role: 'parent' });
    if (!user) {
      return res.status(401).json({ message: 'parent not found or wrong role' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'parent login successful',
      token,
      role: user.role,
      parent: {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        childRegNo: user.childRegNo
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});
// ✅ Parent fetches their child’s info
router.get('/my-child', protectParent, async (req, res) => {
  try {
    const admissionNumber = req.parent.childRegNo;

    const child = await Student.findOne({ admissionNumber });

    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }

    res.status(200).json({
      message: 'Child details retrieved',
      child: {
        fullName: child.fullName,
        admissionNumber: child.admissionNumber,
        class: child.className,
        gender: child.gender,
        parentPhone: child.parentPhone,
        feeBalance: child.feeBalance,
        createdAt: child.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});



// ✅ Parent Registration
router.post('/register', async (req, res) => {
  try {
    const { fullName, username, email, phone, childRegNo, password } = req.body;

    if (!fullName || !username || !email || !phone || !childRegNo || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const newParent = new User({
      fullName,
      username,
      email,
      phone,
      childRegNo,
      password,
      role: 'parent',
    });

    await newParent.save();

    res.status(201).json({
      message: 'Parent registered successfully',
      parent: {
        fullName,
        email,
        username,
        phone,
        childRegNo
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

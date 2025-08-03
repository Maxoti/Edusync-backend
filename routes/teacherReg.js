const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const Teacher = require('../models/teacher');
const protect = require('../middleware/protect');

const JWT_SECRET = process.env.JWT_SECRET || 'MaxwellsUltraSecretKey';

// ✅ Register New Teacher
router.post('/register', async (req, res) => {
  try {
    const {
      fullName,
      username,
      email,
      phone,
      assignedClass,
      learningAreas,
      password,
    } = req.body;

    if (!fullName || !username || !email || !phone || !assignedClass || !learningAreas || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await Teacher.findOne({ username });
    if (existing) return res.status(400).json({ message: 'Username already taken' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = new Teacher({
      fullName,
      username,
      email,
      phone,
      assignedClass,
      learningAreas,
      password: hashedPassword,
      role: 'Teacher',
    });

    await teacher.save();
    res.status(201).json({ message: 'Teacher registered successfully', teacher });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Login with username + password
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const teacher = await Teacher.findOne({ username });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

    const isMatch = await bcrypt.compare(password, teacher.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign(
      {
        id: teacher._id,
        username: teacher.username,
        role: teacher.role || 'Teacher'
      },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful',
      token,
      teacher: {
        id: teacher._id,
        fullName: teacher.fullName,
        username: teacher.username,
        assignedClass: teacher.assignedClass,
        learningAreas: teacher.learningAreas,
        role: teacher.role || 'Teacher',
      },
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Get all teachers (without passwords)
router.get('/', async (req, res) => {
  try {
    const teachers = await Teacher.find().select('-password');
    res.status(200).json({
      success: true,
      count: teachers.length,
      data: teachers
    });
  } catch (err) {
    console.error("Error fetching teachers:", err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch teachers',
      error: err.message
    });
  }
});

// ✅ Get Logged-in Teacher Profile
router.get('/profile', protect, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.user.id).select('-password');
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ Get Single Teacher by ID
router.get('/:id', async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid teacher ID' });
  }

  try {
    const teacher = await Teacher.findById(req.params.id).select('-password');
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Update Teacher
router.put('/:id', async (req, res) => {
  try {
    const updated = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Teacher not found' });
    res.json({ message: 'Teacher updated', teacher: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Delete Teacher
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Teacher.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Teacher not found' });
    res.json({ message: 'Teacher deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

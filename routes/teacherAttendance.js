const express = require('express');
const router = express.Router();
const Attendance = require('../models/teacherAttendance');

// Mark attendance
router.post('/', async (req, res) => {
  try {
    const { teacherId, status } = req.body;
    const attendance = new Attendance({ teacherId, status });
    await attendance.save();
    res.status(201).json({ message: 'Attendance marked', attendance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// View attendance records
router.get('/:teacherId', async (req, res) => {
  try {
    const records = await Attendance.find({ teacherId: req.params.teacherId });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

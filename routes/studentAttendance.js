const express = require('express');
const router = express.Router();
const Attendance = require('../models/attendance');
const Student = require('../models/student');
const protect = require('../middleware/authMiddleware');

// ✅ Mark attendance
router.post('/mark', protect, async (req, res) => {
  try {
    const { studentId, status } = req.body;

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const alreadyMarked = await Attendance.findOne({
      student: studentId,
      date: {
        $gte: new Date().setHours(0, 0, 0, 0),
        $lt: new Date().setHours(23, 59, 59, 999)
      }
    });

    if (alreadyMarked) {
      return res.status(400).json({ message: 'Attendance already marked for today' });
    }

    const record = new Attendance({
      student: studentId,
      class: student.class,
      status,
      recordedBy: req.user.id
    });

    await record.save();
    res.status(201).json({ message: 'Attendance marked successfully', record });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Get attendance records (optional filters)
router.get('/', protect, async (req, res) => {
  try {
    const { className, studentId, date } = req.query;
    const filter = {};

    if (className) filter.class = className;
    if (studentId) filter.student = studentId;
    if (date) {
      const day = new Date(date);
      filter.date = {
        $gte: new Date(day.setHours(0, 0, 0, 0)),
        $lt: new Date(day.setHours(23, 59, 59, 999))
      };
    }

    const records = await Attendance.find(filter)
      .populate('student', 'name class')
      .populate('recordedBy', 'fullName');

    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

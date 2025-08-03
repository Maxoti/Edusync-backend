// routes/students.js
const express = require('express');
const router = express.Router();
const Student = require('../models/student');
const protect = require('../middleware/authMiddleware');
const protectTeacher = require('../middleware/protectTeacher');


// ✅ Add a new student
router.post('/add', protect, async (req, res) => {
  try {
    const { name, className } = req.body;

    // Validate required fields
    if (!name || !className) {
      return res.status(400).json({ message: 'Name and class are required' });
    }

    const newStudent = new Student({
      name,
      class: className
    });

    const savedStudent = await newStudent.save();
    res.status(201).json(savedStudent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ Get all students
router.get('/', protect, async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Search students by name or class — placed BEFORE /:id to avoid route conflict
router.get('/search/:query', protect, async (req, res) => {
  try {
    const query = req.params.query;
    const students = await Student.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { class: { $regex: query, $options: 'i' } }
      ]
    });

    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Get a single student by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }
    res.status(500).json({ message: err.message });
  }
});

// ✅ Update a student
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, className } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (className) updateData.class = className;

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(updatedStudent);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }
    res.status(400).json({ message: err.message });
  }
});

// ✅ Delete a student
router.delete('/:id', protect, async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);

    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({
      message: 'Student deleted successfully',
      deletedStudent: deletedStudent
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }
    res.status(500).json({ message: err.message });
  }
});
// routes/student.js
router.get('/my-class', protectTeacher, async (req, res) => {
  const students = await Student.find({ assignedClass: req.teacher.assignedClass });
  res.json(students);
});


module.exports = router;

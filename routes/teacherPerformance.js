const express = require('express');
const router = express.Router();
const Performance = require('../models/teacherPerformance');

// Rate performance
router.post('/', async (req, res) => {
  try {
    const { teacherId, term, year, score, remarks } = req.body;
    const record = new Performance({ teacherId, term, year, score, remarks });
    await record.save();
    res.status(201).json({ message: 'Performance saved', record });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all ratings for one teacher
router.get('/:teacherId', async (req, res) => {
  try {
    const records = await Performance.find({ teacherId: req.params.teacherId });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

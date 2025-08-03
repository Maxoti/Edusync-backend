// routes/fee.js
const express = require('express');
const router = express.Router();
const Fee = require('../models/fee');
const Student = require('../models/student');
const protect = require('../middleware/authMiddleware');
const sendSms = require('../utils/sendSMS');
const generateFeePDF = require('../utils/exportToPDF');
const generateFeeExcel = require('../utils/exportToExcel');

// 🧠 Helper: Calculate balance
const calculateBalance = (total, paid) => total - paid;

// ✅ Create fee record
router.post('/', protect, async (req, res) => {
  try {
    const { studentId, term, totalAmount, amountPaid, description } = req.body;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const fee = new Fee({
      student: studentId,
      term,
      totalAmount,
      amountPaid,
      balance: calculateBalance(totalAmount, amountPaid),
      description
    });

    await fee.save();
    res.status(201).json(fee);
  } catch (err) {
    console.error('Fee creation error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ Update fee record
router.put('/:id', protect, async (req, res) => {
  try {
    const { totalAmount, amountPaid, term, description } = req.body;
    const balance = calculateBalance(totalAmount, amountPaid);

    const updated = await Fee.findByIdAndUpdate(
      req.params.id,
      { totalAmount, amountPaid, balance, term, description },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update fee record' });
  }
});

// ✅ Delete fee record
router.delete('/:id', protect, async (req, res) => {
  try {
    await Fee.findByIdAndDelete(req.params.id);
    res.json({ message: 'Fee record deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete fee record' });
  }
});

// ✅ Get all fees
router.get('/', protect, async (req, res) => {
  try {
    const fees = await Fee.find().populate('student');
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch fees' });
  }
});

// ✅ Get fees by student
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const fees = await Fee.find({ student: req.params.studentId }).populate('student');
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch student fees' });
  }
});

// ✅ Fee history timeline
router.get('/history/:studentId', protect, async (req, res) => {
  try {
    const fees = await Fee.find({ student: req.params.studentId }).sort({ createdAt: -1 }).populate('student');
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch fee history' });
  }
});

// ✅ Overall fee summary
router.get('/summary', protect, async (req, res) => {
  try {
    const fees = await Fee.find().populate('student');

    let totalExpected = 0, totalCollected = 0, totalUnpaid = 0;
    const balancesMap = {};

    for (const fee of fees) {
      totalExpected += fee.totalAmount;
      totalCollected += fee.amountPaid;
      totalUnpaid += fee.balance;
      const sid = fee.student._id.toString();
      balancesMap[sid] = (balancesMap[sid] || 0) + fee.balance;
    }

    const studentsWithBalances = Object.values(balancesMap).filter(b => b > 0).length;
    const studentsCleared = Object.values(balancesMap).filter(b => b === 0).length;

    res.json({ totalExpected, totalCollected, totalUnpaid, studentsWithBalances, studentsCleared });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch summary' });
  }
});

// ✅ Class-wise summary
router.get('/summary/classwise', protect, async (req, res) => {
  try {
    const fees = await Fee.find().populate('student');
    const summary = {};

    for (const fee of fees) {
      const cls = fee.student.className || 'Unknown';
      if (!summary[cls]) summary[cls] = { className: cls, totalExpected: 0, totalPaid: 0, totalBalance: 0 };
      summary[cls].totalExpected += fee.totalAmount;
      summary[cls].totalPaid += fee.amountPaid;
      summary[cls].totalBalance += fee.balance;
    }

    res.json(Object.values(summary));
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate class summary' });
  }
});

// ✅ Daily report
router.get('/report/daily', protect, async (req, res) => {
  try {
    const report = await Fee.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          totalCollected: { $sum: "$amountPaid" },
          totalExpected: { $sum: "$totalAmount" },
          totalUnpaid: { $sum: "$balance" }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch daily report' });
  }
});

// ✅ Term-wise report
router.get('/report/termwise', protect, async (req, res) => {
  try {
    const report = await Fee.aggregate([
      {
        $group: {
          _id: "$term",
          totalExpected: { $sum: "$totalAmount" },
          totalCollected: { $sum: "$amountPaid" },
          totalUnpaid: { $sum: "$balance" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate report' });
  }
});

// ✅ Filter by term and class
router.get('/filter', protect, async (req, res) => {
  try {
    const { term, className } = req.query;
    if (!term || !className) return res.status(400).json({ message: 'term and className required' });

    const students = await Student.find({ className });
    const studentIds = students.map(s => s._id);
    const fees = await Fee.find({ term, student: { $in: studentIds } }).populate('student');

    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: 'Failed to filter fee records' });
  }
});

// ✅ Unpaid only
router.get('/status/unpaid', protect, async (req, res) => {
  try {
    const unpaidFees = await Fee.find({ balance: { $gt: 0 } }).populate('student');
    res.json(unpaidFees);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch unpaid fees' });
  }
});

// ✅ Total balances per student
router.get('/balances', protect, async (req, res) => {
  try {
    const balances = await Fee.aggregate([
      {
        $group: {
          _id: '$student',
          totalBalance: { $sum: '$balance' }
        }
      },
      { $match: { totalBalance: { $gt: 0 } } },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'studentInfo'
        }
      },
      { $unwind: '$studentInfo' },
      {
        $project: {
          studentId: '$studentInfo._id',
          fullName: '$studentInfo.fullName',
          admissionNumber: '$studentInfo.admissionNumber',
          className: '$studentInfo.className',
          phone: '$studentInfo.parentPhone',
          totalBalance: 1
        }
      }
    ]);
    res.json(balances);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch balances' });
  }
});

// ✅ Bulk SMS reminders
router.post('/reminders/send', protect, async (req, res) => {
  try {
    const unpaidFees = await Fee.find({ balance: { $gt: 0 } }).populate('student');
    const messages = [];

    for (const fee of unpaidFees) {
      const student = fee.student;
      if (student?.parentPhone) {
        const msg = `Dear Parent, your child ${student.fullName} has an outstanding balance of KES ${fee.balance}. Please clear it. – EduSync`;
        await sendSms(student.parentPhone, msg);
        messages.push({ to: student.parentPhone, status: 'SENT' });
      }
    }

    res.json({ message: `Sent ${messages.length} reminder(s).`, messages });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send reminders' });
  }
});

// ✅ Export to PDF
router.get('/export/pdf', protect, async (req, res) => {
  try {
    const fees = await Fee.find().populate('student');
    generateFeePDF(fees, res);
  } catch (err) {
    res.status(500).json({ message: 'Failed to export PDF' });
  }
});

// ✅ Export to Excel
router.get('/export/excel', protect, async (req, res) => {
  try {
    const fees = await Fee.find().populate('student');
    await generateFeeExcel(fees, res);
  } catch (err) {
    res.status(500).json({ message: 'Failed to export Excel' });
  }
});

module.exports = router;

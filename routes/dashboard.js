const express = require('express');
const router = express.Router();
const Fee = require('../models/fee');
const Student = require('../models/student');
const User = require('../models/user'); // if you track admins/teachers

const protect = require('../middleware/authMiddleware');

// ✅ Route: GET /api/dashboard/metrics
router.get('/metrics', protect, async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalUsers = await User.countDocuments();
    
    const fees = await Fee.aggregate([
      {
        $group: {
          _id: null,
          totalExpected: { $sum: "$totalAmount" },
          totalPaid: { $sum: "$amountPaid" },
          totalBalance: { $sum: "$balance" }
        }
      }
    ]);

    res.json({
      totalStudents,
      totalUsers,
      totalExpected: fees[0]?.totalExpected || 0,
      totalPaid: fees[0]?.totalPaid || 0,
      totalBalance: fees[0]?.totalBalance || 0
    });
  } catch (err) {
    console.error("Dashboard metrics error:", err.message);
    res.status(500).json({ message: "Failed to load dashboard metrics" });
  }
});

module.exports = router;

const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  term: {
    type: String,
    required: true  // e.g., "Term 1, 2025"
  },
  totalAmount: {
    type: Number,
    required: true
  },
  amountPaid: {
    type: Number,
    required: true,
    default: 0
  },
  balance: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    default: 'Fee Record'
  },
  date: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Automatically calculate balance before saving
feeSchema.pre('save', function (next) {
  this.balance = this.totalAmount - this.amountPaid;
  next();
});

module.exports = mongoose.model('Fee', feeSchema);

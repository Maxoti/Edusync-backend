const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  fullName: String,
  tscNumber: String,
  email: String,
  phone: String,
  learningAreas: [String],
  assignedClass: String,
  role: { type: String, default: 'Teacher' },
  password: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Teacher', teacherSchema);

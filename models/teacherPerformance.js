const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  term: String,
  year: Number,
  score: { type: Number, min: 0, max: 100 },
  remarks: String
});

module.exports = mongoose.model('TeacherPerformance', performanceSchema);

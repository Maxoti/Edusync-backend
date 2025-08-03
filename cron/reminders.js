const cron = require('node-cron');
const Fee = require('../models/fee');
const Student = require('../models/student');
const sendSms = require('../utils/sendSMS');

// Runs every day at 8 AM
cron.schedule('0 8 * * *', async () => {
  console.log('📢 Running reminder cron job at 8:00 AM');

  try {
    const unpaidFees = await Fee.find({ balance: { $gt: 0 } }).populate('student');
    let count = 0;

    for (const fee of unpaidFees) {
      const student = fee.student;
      if (student?.parentPhone) {
        const message = `Dear Parent, your child ${student.fullName} has a balance of KES ${fee.balance}. Please clear it. – EduSync`;
        await sendSms(student.parentPhone, message);
        count++;
      }
    }

    console.log(`✅ ${count} reminders sent.`);
  } catch (error) {
    console.error('❌ Error running cron job:', error.message);
  }
});

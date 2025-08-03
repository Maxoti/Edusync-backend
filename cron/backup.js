const cron = require('node-cron');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

// Backup folder path (relative to project root)
const backupDir = path.join(__dirname, '../backups');

// Ensure backup directory exists
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// 🕒 Schedule to run daily at 2am
cron.schedule('0 2 * * *', () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `edusync-backup-${timestamp}`;
  
  // Export MongoDB collection to backupDir using mongodump
  const cmd = `mongodump --uri="${process.env.MONGO_URI}" --out="${path.join(backupDir, filename)}"`;
// routes/backup.js
router.post('/trigger', protect, async (req, res) => {
  // copy logic from above and run backup on demand
});

  exec(cmd, (error, stdout, stderr) => {
    if (error) {
      console.error('❌ Backup failed:', error.message);
      return;
    }
    console.log('✅ Backup successful:', filename);
  });
});

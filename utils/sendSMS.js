const { Vonage } = require('@vonage/server-sdk');

const vonage = new Vonage({
  apiKey: process.env.VONAGE_API_KEY,
  apiSecret: process.env.VONAGE_API_SECRET
});

const sendSMS = async (to, text) => {
  const from = 'EduSync';

  return new Promise((resolve, reject) => {
    vonage.sms.send({ to, from, text }, (err, responseData) => {
      if (err) {
        return reject(err);
      } else {
        const msg = responseData.messages[0];
        if (msg.status === '0') {
          console.log(`✅ SMS sent to ${to}`);
          resolve();
        } else {
          reject(new Error(msg['error-text']));
        }
      }
    });
  });
};

module.exports = sendSMS;

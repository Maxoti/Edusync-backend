// utils/mpesa.js
const axios = require('axios');
const moment = require('moment');
const base64 = require('base-64');

// Load from .env
const consumerKey = process.env.MPESA_CONSUMER_KEY;
const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
const shortcode = process.env.MPESA_SHORTCODE;
const passkey = process.env.MPESA_PASSKEY;
const callbackURL = process.env.MPESA_CALLBACK_URL;

// Get access token from Safaricom Sandbox
const getAccessToken = async () => {
  const credentials = `${consumerKey}:${consumerSecret}`;
  const encoded = base64.encode(credentials);

  const response = await axios.get(
    'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    {
      headers: {
        Authorization: `Basic ${encoded}`
      }
    }
  );

  return response.data.access_token;
};

// Initiate STK Push
const initiateSTKPush = async ({ phone, amount, accountRef }) => {
  const accessToken = await getAccessToken();

  const timestamp = moment().format('YYYYMMDDHHmmss');
  const password = base64.encode(`${shortcode}${passkey}${timestamp}`);

  const payload = {
    BusinessShortCode: shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: amount,
    PartyA: phone.startsWith('254') ? phone : `254${phone.slice(-9)}`,
    PartyB: shortcode,
    PhoneNumber: phone.startsWith('254') ? phone : `254${phone.slice(-9)}`,
    CallBackURL: callbackURL || 'https://webhook.site/test-callback', // dummy URL allowed in sandbox
    AccountReference: accountRef,
    TransactionDesc: 'EduSync Fee Payment'
  };

  const response = await axios.post(
    'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
    payload,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  );

  return response.data;
};

module.exports = { initiateSTKPush };

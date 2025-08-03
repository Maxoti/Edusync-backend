// routes/mpesa.js
const express = require('express');
const router = express.Router();
const { initiateSTKPush } = require('../utils/mpesa');

router.post('/stkpush', async (req, res) => {
  const { phone, amount, accountRef } = req.body;

  if (!phone || !amount || !accountRef) {
    return res.status(400).json({ message: 'Phone, amount, and accountRef are required' });
  }

  try {
    const result = await initiateSTKPush({ phone, amount, accountRef });
    res.status(200).json(result);
  } catch (error) {
    console.error('❌ STK Push Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'STK Push failed', error: error.message });
  }

});

module.exports = router;

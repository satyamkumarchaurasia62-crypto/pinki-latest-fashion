const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const axios = require('axios');
const admin = require('firebase-admin');

const app = express();
app.use(express.json());
app.use(cors());

// Nodemailer Transporter Setup (Using Google Workspace / Gmail with Port 587)
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // port 587 requires secure: false
  auth: {
    user: process.env.EMAIL_USER, // support@pinkilatestfashions.in
    pass: process.env.EMAIL_PASS  // Google App Password
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Temporary in-memory OTP storage for Email & Mobile
const emailOtpStore = {};
const phoneOtpStore = {};

// 1. Send Email OTP Route
app.post('/send-email-otp', async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'अवैध ईमेल पता।' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  emailOtpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 }; // 5 minutes expiry

  const mailOptions = {
    from: '"Pinki Latest Fashion" <support@pinkilatestfashions.in>',
    to: email,
    subject: 'Verification OTP - Pinki Latest Fashion',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #fcfaf9; border-radius: 10px;">
        <h2 style="color: #db2777;">Pinki Latest Fashion</h2>
        <p>नमस्ते,</p>
        <p>आपके अकाउंट वेरिफिकेशन के लिए 6-अंकों का वन-टाइम पासवर्ड (OTP) नीचे दिया गया है:</p>
        <h1 style="background: #fce7f3; color: #db2777; padding: 10px 20px; display: inline-block; border-radius: 8px; letter-spacing: 4px;">${otp}</h1>
        <p>यह OTP केवल 5 मिनट के लिए वैध है। किसी के साथ शेयर न करें।</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email OTP sent successfully to ${email}`);
    res.json({ success: true, message: 'ईमेल पर OTP सफलतापूर्वक भेज दिया गया है।' });
  } catch (error) {
    console.error('Error sending Email OTP:', error);
    res.status(500).json({ success: false, message: 'ईमेल भेजने में विफल। कृपया पुनः प्रयास करें।' });
  }
});

// 2. Verify Email OTP Route
app.post('/verify-email-otp', (req, res) => {
  const { email, userEnteredOtp } = req.body;
  const record = emailOtpStore[email];

  if (!record) {
    return.status(400).json({ success: false, message: 'कृपया पहले OTP अनुरोध करें।' });
  }

  if (Date.now() > record.expiresAt) {
    delete emailOtpStore[email];
    return.status(400).json({ success: false, message: 'OTP समाप्त (Expired) हो गया है।' });
  }

  if (record.otp === userEnteredOtp) {
    delete emailOtpStore[email];
    return.json({ success: true, message: 'ईमेल सफलतापूर्वक वेरीफाई हो गया!' });
  } else {
    return.status(400).json({ success: false, message: 'गलत OTP दर्ज किया गया है।' });
  }
});

// 3. Send Mobile OTP (Fast2SMS) Route
app.post('/send-otp', async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber || phoneNumber.length !== 10) {
    return res.status(400).json({ success: false, message: 'अमान्य मोबाइल नंबर।' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  phoneOtpStore[phoneNumber] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  const fast2smsApiKey = process.env.FAST2SMS_API_KEY; 
  if (!fast2smsApiKey) {
    // अगर API Key सेट नहीं है तो टेस्टिंग के लिए कंसोल में दिखा देगा या डायरेक्ट सक्सेस मान लेगा
    console.log(`[TEST MODE] Mobile OTP for ${phoneNumber}: ${otp}`);
    return.json({ success: true, message: 'OTP भेज दिया गया है (Test Mode)।' });
  }

  try {
    await axios.get('https://www.fast2sms.com/dev/bulkV2', {
      params: {
        authorization: fast2smsApiKey,
        variables_values: otp,
        route: 'otp',
        numbers: phoneNumber
      }
    });
    res.json({ success: true, message: 'मोबाइल पर SMS OTP भेज दिया गया है।' });
  } catch (error) {
    console.error('Fast2SMS Error:', error);
    res.status(500).json({ success: false, message: 'SMS भेजने में त्रुटि।' });
  }
});

// 4. Verify Mobile OTP Route
app.post('/verify-otp', (req, res) => {
  const { phoneNumber, userEnteredOtp } = req.body;
  const record = phoneOtpStore[phoneNumber];

  if (!record) {
    return res.status(400).json({ success: false, message: 'कृपया पहले SMS OTP भेजें।' });
  }

  if (Date.now() > record.expiresAt) {
    delete phoneOtpStore[phoneNumber];
    return.status(400).json({ success: false, message: 'SMS OTP समाप्त हो गया है।' });
  }

  if (record.otp === userEnteredOtp) {
    delete phoneOtpStore[phoneNumber];
    return.json({ success: true, message: 'मोबाइल नंबर वेरीफाई हो गया!' });
  } else {
    return.status(400).json({ success: false, message: 'गलत SMS OTP दर्ज किया गया।' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

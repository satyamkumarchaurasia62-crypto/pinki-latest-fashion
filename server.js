const express = require('express');
const path = require('path');
const nodemailer = require('nodemailer');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(express.json());
app.use(cors());

// 1. Sirf 'Public' (Capital P) folder ko public/static access dena
app.use(express.static(path.join(__dirname, 'Public')));

// Nodemailer Transporter Setup (Port 587 with Extended Timeout)
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASS  
  },
  tls: {
    rejectUnauthorized: false
  },
  connectionTimeout: 20000, // 20 seconds timeout to prevent ETIMEDOUT on Render
  greetingTimeout: 20000,
  socketTimeout: 20000
});

const emailOtpStore = {};
const phoneOtpStore = {};

// 2. Root Route - Jab koi domain khole to Public folder se account.html dikhe
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Public', 'account.html'));
});

// 3. Send Email OTP Route
app.post('/send-email-otp', async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'अवैध ईमेल पता।' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  emailOtpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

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

// 4. Verify Email OTP Route
app.post('/verify-email-otp', (req, res) => {
  const { email, userEnteredOtp } = req.body;
  const record = emailOtpStore[email];

  if (!record) {
    return res.status(400).json({ success: false, message: 'कृपया पहले OTP अनुरोध करें।' });
  }

  if (Date.now() > record.expiresAt) {
    delete emailOtpStore[email];
    return res.status(400).json({ success: false, message: 'OTP समाप्त (Expired) हो गया है।' });
  }

  if (record.otp === userEnteredOtp) {
    delete emailOtpStore[email];
    res.json({ success: true, message: 'ईमेल सफलतापूर्वक वेरीफाई हो गया!' });
  } else {
    res.status(400).json({ success: false, message: 'गलत OTP दर्ज किया गया है।' });
  }
});

// 5. Send Mobile OTP Route
app.post('/send-otp', async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber || phoneNumber.length !== 10) {
    return res.status(400).json({ success: false, message: 'अमान्य मोबाइल नंबर।' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  phoneOtpStore[phoneNumber] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  const fast2smsApiKey = process.env.FAST2SMS_API_KEY; 
  if (!fast2smsApiKey) {
    console.log(`[TEST MODE] Mobile OTP for ${phoneNumber}: ${otp}`);
    return res.json({ success: true, message: 'OTP भेज दिया गया है (Test Mode)।' });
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

// 6. Verify Mobile OTP Route
app.post('/verify-otp', (req, res) => {
  const { phoneNumber, userEnteredOtp } = req.body;
  const record = phoneOtpStore[phoneNumber];

  if (!record) {
    return res.status(400).json({ success: false, message: 'कृपया पहले SMS OTP भेजें।' });
  }

  if (Date.now() > record.expiresAt) {
    delete phoneOtpStore[phoneNumber];
    return res.status(400).json({ success: false, message: 'SMS OTP समाप्त हो गया है।' });
  }

  if (record.otp === userEnteredOtp) {
    delete phoneOtpStore[phoneNumber];
    res.json({ success: true, message: 'मोबाइल नंबर वेरीफाई हो गया!' });
  } else {
    res.status(400).json({ success: false, message: 'गलत SMS OTP दर्ज किया गया।' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

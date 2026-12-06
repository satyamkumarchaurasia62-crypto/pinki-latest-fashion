const express = require('express');
const path = require('path');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(express.json());
app.use(cors());

// 1. सही फोल्डर पाथ सेट करना
app.use(express.static(path.join(__dirname, 'Public')));

const emailOtpStore = {};
const phoneOtpStore = {};

// 2. Root Route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Public', 'account.html'));
});

// 3. Send Email OTP Route (Supports both 'register' and 'forgot' types)
app.post('/send-email-otp', async (req, res) => {
  const { email, type } = req.body; // type will be 'register' or 'forgot'
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Invalid email address.' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  emailOtpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) {
    console.error('BREVO_API_KEY is missing in environment variables!');
    return res.status(500).json({ success: false, message: 'Server configuration error (API Key missing).' });
  }

  const domainUrl = "https://pinkilatestfashions.in"; 
  const logoFileName = "logo.png";

  // --- CONDITIONAL EMAIL TEMPLATES ---
  let emailSubject = "";
  let emailBodyContent = "";

  if (type === "forgot") {
    emailSubject = "Password Reset OTP - Pinki Latest Fashions";
    emailBodyContent = `
      <p style="font-size: 16px; color: #333; text-align: left;">Hello,</p>
      <p style="font-size: 16px; color: #333; text-align: left;">We received a request to reset your password for your Pinki Latest Fashions account. Please use the One-Time Password (OTP) below to proceed:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; background: #fdf2f8; color: #db2777; padding: 12px 25px; border-radius: 6px; letter-spacing: 4px; display: inline-block;">${otp}</span>
      </div>
      
      <p style="font-size: 14px; color: #666; text-align: left;">This password reset OTP is valid for 5 minutes. If you didn't request this, please ignore this email.</p>
    `;
  } else {
    // Default: Registration OTP
    emailSubject = "Your Verification Code - Pinki Latest Fashions";
    emailBodyContent = `
      <p style="font-size: 16px; color: #333; text-align: left;">Hello,</p>
      <p style="font-size: 16px; color: #333; text-align: left;">Thank you for registering with Pinki Latest Fashions. Please use the One-Time Password (OTP) below to verify your account:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; background: #fdf2f8; color: #db2777; padding: 12px 25px; border-radius: 6px; letter-spacing: 4px; display: inline-block;">${otp}</span>
      </div>
      
      <p style="font-size: 14px; color: #666; text-align: left;">This OTP is valid for 5 minutes. Do not share this code with anyone.</p>
    `;
  }

  try {
    await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      {
        sender: { name: "Pinki Latest Fashions", email: "support@pinkilatestfashions.in" },
        to: [{ email: email }],
        subject: emailSubject,
        htmlContent: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
            <div style="max-width: 500px; margin: 0 auto; background: #ffffff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center;">
              
              <img src="${domainUrl}/${logoFileName}" alt="Pinki Latest Fashions" style="max-width: 140px; height: auto; margin-bottom: 15px; border-radius: 4px;">
              
              <p style="color: #666; font-size: 14px; margin-top: 0;">pinkilatestfashions.in</p>
              <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
              
              ${emailBodyContent}
              
              <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
              <p style="font-size: 12px; color: #999; text-align: center;">© 2026 Pinki Latest Fashions. All rights reserved.</p>
            </div>
          </div>
        `
      },
      {
        headers: {
          'api-key': brevoApiKey,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );

    console.log(`Email OTP sent successfully via Brevo to ${email} (Type: ${type || 'register'})`);
    res.json({ success: true, message: 'OTP sent successfully to your email.' });
  } catch (error) {
    console.error('Brevo API Error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Failed to send email. Please try again.' });
  }
});

// 4. Verify Email OTP Route
app.post('/verify-email-otp', (req, res) => {
  const { email, userEnteredOtp } = req.body;
  const record = emailOtpStore[email];

  if (!record) {
    return res.status(400).json({ success: false, message: 'Please request an OTP first.' });
  }

  if (Date.now() > record.expiresAt) {
    delete emailOtpStore[email];
    return res.status(400).json({ success: false, message: 'OTP has expired.' });
  }

  if (record.otp === userEnteredOtp) {
    delete emailOtpStore[email];
    res.json({ success: true, message: 'Email verified successfully!' });
  } else {
    res.status(400).json({ success: false, message: 'Invalid OTP entered.' });
  }
});

// 5. Send Mobile OTP Route (Fast2SMS)
app.post('/send-otp', async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber || phoneNumber.length !== 10) {
    return res.status(400).json({ success: false, message: 'Invalid mobile number.' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  phoneOtpStore[phoneNumber] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  const fast2smsApiKey = process.env.FAST2SMS_API_KEY; 
  if (!fast2smsApiKey) {
    console.log(`[TEST MODE] Mobile OTP for ${phoneNumber}: ${otp}`);
    return res.json({ success: true, message: 'OTP sent successfully (Test Mode).' });
  }

  try {
    const smsMessage = `Dear Customer, your verification OTP for Pinki Latest Fashion is ${otp}. Valid for 5 mins. Do not share with anyone.`;
    await axios.get('https://www.fast2sms.com/dev/bulkV2', {
      params: {
        authorization: fast2smsApiKey,
        route: 'q',
        message: smsMessage,
        language: 'english',
        flash: '0',
        numbers: phoneNumber
      }
    });
    res.json({ success: true, message: 'SMS OTP sent successfully.' });
  } catch (error) {
    console.error('Fast2SMS Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to send SMS.' });
  }
});

// 6. Verify Mobile OTP Route
app.post('/verify-otp', (req, res) => {
  const { phoneNumber, userEnteredOtp } = req.body;
  const record = phoneOtpStore[phoneNumber];

  if (!record) {
    return res.status(400).json({ success: false, message: 'Please request an SMS OTP first.' });
  }

  if (Date.now() > record.expiresAt) {
    delete phoneOtpStore[phoneNumber];
    return res.status(400).json({ success: false, message: 'SMS OTP has expired.' });
  }

  if (record.otp === userEnteredOtp) {
    delete phoneOtpStore[phoneNumber];
    res.json({ success: true, message: 'Mobile number verified successfully!' });
  } else {
    res.status(400).json({ success: false, message: 'Invalid SMS OTP entered.' });
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

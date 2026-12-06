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

// 👉 स्पैम और वॉलेट बचाने के लिए लिमिट ट्रैक करने का स्टोर (Rate Limiting)
const smsTrackingStore = {};

// 2. Root Route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Public', 'account.html'));
});

// 3. Send Email OTP Route
app.post('/send-email-otp', async (req, res) => {
  const { email, type } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'अवैध ईमेल पता।' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  emailOtpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) {
    console.error('BREVO_API_KEY is missing in environment variables!');
    return res.status(500).json({ success: false, message: 'सर्वर कॉन्फ़िगरेशन त्रुटि।' });
  }

  const domainUrl = "https://pinkilatestfashions.in"; 
  const logoFileName = "logo.png";

  let emailSubject = "";
  let emailBodyContent = "";

  if (type === "forgot") {
    emailSubject = "Password Reset OTP - Pinki Latest Fashions";
    emailBodyContent = `
      <p style="font-size: 16px; color: #333; text-align: left;">Hello,</p>
      <p style="font-size: 16px; color: #333; text-align: left;">We received a request to reset your password for your Pinki Latest Fashions account. Please use the One-Time Password (OTP) below:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; background: #fdf2f8; color: #db2777; padding: 12px 25px; border-radius: 6px; letter-spacing: 4px; display: inline-block;">${otp}</span>
      </div>
      
      <p style="font-size: 14px; color: #666; text-align: left;">This password reset OTP is valid for 5 minutes. Do not share this with anyone.</p>
    `;
  } else {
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

    res.json({ success: true, message: 'ईमेल पर OTP सफलतापूर्वक भेज दिया गया है।' });
  } catch (error) {
    console.error('Brevo API Error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'ईमेल भेजने में विफल।' });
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
    return res.status(400).json({ success: false, message: 'OTP समाप्त हो गया है।' });
  }

  if (record.otp === userEnteredOtp) {
    delete emailOtpStore[email];
    res.json({ success: true, message: 'ईमेल सफलतापूर्वक वेरीफाई हो गया!' });
  } else {
    res.status(400).json({ success: false, message: 'गलत OTP दर्ज किया गया है।' });
  }
});

// 5. Send Mobile OTP Route (Fast2SMS with Rate Limiting & Daily Quota Protection)
app.post('/send-otp', async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber || phoneNumber.length !== 10) {
    return res.status(400).json({ success: false, message: 'अमान्य मोबाइल नंबर।' });
  }

  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const cooldownMs = 60 * 1000; // 1 मिनट का कूलडाउन (बार-बार क्लिक रोकने के लिए)

  if (!smsTrackingStore[phoneNumber]) {
    smsTrackingStore[phoneNumber] = { count: 0, firstRequestTime: now, lastRequestTime: 0 };
  }

  const tracker = smsTrackingStore[phoneNumber];

  // अगर 24 घंटे पूरे हो गए हैं तो काउंटर रीसेट कर दो
  if (now - tracker.firstRequestTime > oneDayMs) {
    tracker.count = 0;
    tracker.firstRequestTime = now;
  }

  // 1. कूलडाउन चेक (60 सेकंड के अंदर दोबारा क्लिक नहीं कर सकता)
  if (now - tracker.lastRequestTime < cooldownMs) {
    const remainingSeconds = Math.ceil((cooldownMs - (now - tracker.lastRequestTime)) / 1000);
    return res.status(429).json({ 
      success: false, 
      message: `कृपया ${remainingSeconds} सेकंड बाद दोबारा प्रयास करें।` 
    });
  }

  // 2. डेली लिमिट चेक (एक दिन में अधिकतम 3 या 5 ओटीपी ही भेज सकते हैं ताकि वॉलेट खाली न हो)
  const MAX_DAILY_OTP = 3;
  if (tracker.count >= MAX_DAILY_OTP) {
    return res.status(429).json({ 
      success: false, 
      message: 'इस नंबर पर आज की OTP सीमा समाप्त हो चुकी है। कृपया 24 घंटे बाद दोबारा प्रयास करें।' 
    });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  phoneOtpStore[phoneNumber] = { otp, expiresAt: now + 5 * 60 * 1000 };

  // ट्रैकर अपडेट करो
  tracker.count += 1;
  tracker.lastRequestTime = now;

  const fast2smsApiKey = process.env.FAST2SMS_API_KEY; 
  if (!fast2smsApiKey) {
    console.log(`[TEST MODE] Mobile OTP for ${phoneNumber}: ${otp}`);
    return res.json({ success: true, message: 'OTP भेज दिया गया है (Test Mode)।' });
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
    res.json({ success: true, message: 'मोबाइल पर SMS OTP भेज दिया गया है।' });
  } catch (error) {
    console.error('Fast2SMS Error:', error.message);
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

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

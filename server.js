const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());
app.use(cors());

const FAST2SMS_API_KEY = 'VJ57jGle46OmkLfuTu0dSi4s9gApIKK2qmr8iK7qBL29fVyOuS0r8MwDLN2dDmlsEQXL4MkReaySfkC3';

// अस्थायी रूप से Mobile और Email OTP स्टोर करने के लिए मेमोरी ऑब्जेक्ट
const otpStore = {};
const emailOtpStore = {};

// ईमेल भेजने के लिए Nodemailer सेटअप (अपना Gmail या Custom Domain SMTP यहाँ डालें)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'pinki085280@gmail.com', // अपना ईमेल डालें
    pass: process.env.EMAIL_PASS || 'YOUR_GMAIL_APP_PASSWORD' // अपना 16-अंकों का App Password डालें
  }
});

// ==========================================
// 1. MOBILE OTP ENDPOINTS (Fast2SMS)
// ==========================================
app.post('/send-otp', async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    
    if (!phoneNumber || phoneNumber.length !== 10) {
      return res.status(400).json({ success: false, message: 'कृपया वैध 10-अंकों का मोबाइल नंबर दर्ज करें।' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    otpStore[phoneNumber] = {
      otp: otp,
      expiresAt: Date.now() + 5 * 60 * 1000
    };

    const fast2smsUrl = 'https://www.fast2sms.com/dev/bulkV2';
    const response = await axios.post(fast2smsUrl, {
      route: 'q',
      message: `Pinki Latest Fashions: Aapka OTP ${otp} hai. Kripya ise kisi ke sath share na karein.`,
      language: 'english',
      flash: 0,
      numbers: phoneNumber
    }, {
      headers: {
        'authorization': FAST2SMS_API_KEY,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.return) {
      return res.status(200).json({ success: true, message: 'OTP सफलतापूर्वक भेज दिया गया है।' });
    } else {
      return res.status(500).json({ success: false, message: 'SMS भेजने में विफल।' });
    }

  } catch (error) {
    console.error('Error sending OTP:', error);
    return res.status(500).json({ success: false, message: 'सर्वर में कोई त्रुटि आई है।' });
  }
});

app.post('/verify-otp', async (req, res) => {
  try {
    const { phoneNumber, userEnteredOtp } = req.body;
    const record = otpStore[phoneNumber];

    if (!record) {
      return res.status(400).json({ success: false, message: 'OTP नहीं मिला। कृपया पुनः प्रयास करें।' });
    }

    if (Date.now() > record.expiresAt) {
      delete otpStore[phoneNumber];
      return res.status(400).json({ success: false, message: 'OTP का समय समाप्त हो गया है।' });
    }

    if (record.otp !== userEnteredOtp) {
      return res.status(400).json({ success: false, message: 'गलत OTP दर्ज किया गया है।' });
    }

    delete otpStore[phoneNumber];
    return res.status(200).json({ success: true, message: 'मोबाइल नंबर सफलतापूर्वक वेरीफाई हो गया!' });

  } catch (error) {
    console.error('Error verifying OTP:', error);
    return res.status(500).json({ success: false, message: 'सर्वर में कोई त्रुटि आई है।' });
  }
});

// ==========================================
// 2. EMAIL OTP ENDPOINTS (No Expiry Link Issue!)
// ==========================================
app.post('/send-email-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'कृपया वैध ईमेल पता दर्ज करें।' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    emailOtpStore[cleanEmail] = {
      otp: otp,
      expiresAt: Date.now() + 10 * 60 * 1000 // 10 मिनट की वैधता
    };

    const mailOptions = {
      from: '"Pinki Latest Fashion" <noreply@pinkilatestfashions.in>',
      to: cleanEmail,
      subject: 'Verify your Email - Pinki Latest Fashion',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 450px;">
          <h2 style="color: #db2777;">Pinki Latest Fashion</h2>
          <p>Namaste,</p>
          <p>Aapke account ka email verification OTP niche diya gaya hai:</p>
          <div style="background: #fdf2f8; padding: 12px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #be185d; border-radius: 8px; margin: 16px 0;">
            ${otp}
          </div>
          <p style="font-size: 12px; color: #666;">Yeh OTP 10 minute ke liye valid hai. Kripya ise kisi ke sath share na karein.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return res.status(200).json({ success: true, message: 'ईमेल पर OTP भेज दिया गया है!' });

  } catch (error) {
    console.error('Error sending Email OTP:', error);
    return res.status(500).json({ success: false, message: 'ईमेल भेजने में त्रुटि आई।' });
  }
});

app.post('/verify-email-otp', async (req, res) => {
  try {
    const { email, userEnteredOtp } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    const record = emailOtpStore[cleanEmail];

    if (!record) {
      return res.status(400).json({ success: false, message: 'ईमेल OTP नहीं मिला। कृपया पुनः भेजें।' });
    }

    if (Date.now() > record.expiresAt) {
      delete emailOtpStore[cleanEmail];
      return res.status(400).json({ success: false, message: 'OTP का समय समाप्त हो गया है।' });
    }

    if (record.otp !== userEnteredOtp) {
      return res.status(400).json({ success: false, message: 'गलत ईमेल OTP दर्ज किया गया है।' });
    }

    delete emailOtpStore[cleanEmail];
    return res.status(200).json({ success: true, message: 'ईमेल सफलतापूर्वक वेरीफाई हो गया!' });

  } catch (error) {
    console.error('Error verifying Email OTP:', error);
    return res.status(500).json({ success: false, message: 'सर्वर में कोई त्रुटि आई है।' });
  }
});

// पब्लिक फोल्डर को सर्व करें
app.use(express.static(path.join(__dirname, 'Public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

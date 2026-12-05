const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const FAST2SMS_API_KEY = 'VJ57jGle46OmkLfuTu0dSi4s9gApIKK2qmr8iK7qBL29fVyOuS0r8MwDLN2dDmlsEQXL4MkReaySfkC3';

// अस्थायी रूप से OTP स्टोर करने के लिए मेमोरी ऑब्जेक्ट (या आप इसे अपने तरीके से रख सकते हैं)
const otpStore = {};

// 1. OTP भेजने का एंडपॉइंट
app.post('/send-otp', async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    
    if (!phoneNumber || phoneNumber.length !== 10) {
      return res.status(400).json({ success: false, message: 'कृपया वैध 10-अंकों का मोबाइल नंबर दर्ज करें।' });
    }

    // 6-अंकों का रैंडम OTP जनरेट करें
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // OTP को सर्वर मेमोरी में 5 मिनट की एक्सपायरी के साथ सेव करें
    otpStore[phoneNumber] = {
      otp: otp,
      expiresAt: Date.now() + 5 * 60 * 1000
    };

    // Fast2SMS API को कॉल करें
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

// 2. OTP वेरीफाई करने का एंडपॉइंट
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

    // OTP सही है, मेमोरी से हटा दें
    delete otpStore[phoneNumber];

    return res.status(200).json({ 
      success: true, 
      message: 'मोबाइल नंबर सफलतापूर्वक वेरीफाई हो गया!' 
    });

  } catch (error) {
    console.error('Error verifying OTP:', error);
    return res.status(500).json({ success: false, message: 'सर्वर में कोई त्रुटि आई है।' });
  }
});

// पब्लिक फोल्डर को सर्व करें
const path = require('path');
app.use(express.static(path.join(__dirname, 'Public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

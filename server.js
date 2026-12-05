const express = require('express');
const axios = require('axios');
const admin = require('firebase-admin');
const cors = require('cors');

// Firebase Admin SDK इनिशियलाइज करें
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault() // या अपनी serviceAccount.json फाइल का पाथ दें
  });
}
const db = admin.firestore();

const app = express();
app.use(express.json());
app.use(cors());

const FAST2SMS_API_KEY = 'VJ57jGle46OmkLfuTu0dSi4s9gApIKK2qmr8iK7qBL29fVyOuS0r8MwDLN2dDmlsEQXL4MkReaySfkC3'; // तेरी Fast2SMS API Key

// 1. OTP भेजने का एंडपॉइंट
app.post('/send-otp', async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    
    if (!phoneNumber || phoneNumber.length !== 10) {
      return res.status(400).json({ success: false, message: 'कृपया वैध 10-अंकों का मोबाइल नंबर दर्ज करें।' });
    }

    // 6-अंकों का रैंडम OTP जनरेट करें
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // OTP को Firestore में 5 मिनट की एक्सपायरी के साथ सेव करें
    await db.collection('otp_verifications').doc(phoneNumber).set({
      otp: otp,
      expiresAt: Date.now() + 5 * 60 * 1000
    });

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
        'authorization': VJ57jGle46OmkLfuTu0dSi4s9gApIKK2qmr8iK7qBL29fVyOuS0r8MwDLN2dDmlsEQXL4MkReaySfkC3,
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

// 2. OTP वेरीफाई करके डेटाबेस में स्टेटस अपडेट करने का एंडपॉइंट
app.post('/verify-otp', async (req, res) => {
  try {
    const { phoneNumber, userEnteredOtp } = req.body;

    const docRef = db.collection('otp_verifications').doc(phoneNumber);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(400).json({ success: false, message: 'OTP नहीं मिला। कृपया पुनः प्रयास करें।' });
    }

    const data = doc.data();

    if (Date.now() > data.expiresAt) {
      await docRef.delete();
      return res.status(400).json({ success: false, message: 'OTP का समय समाप्त हो गया है।' });
    }

    if (data.otp !== userEnteredOtp) {
      return res.status(400).json({ success: false, message: 'गलत OTP दर्ज किया गया है।' });
    }

    // OTP सही है, डेटाबेस से अस्थायी OTP हटा दें
    await docRef.delete();

    return res.status(200).json({ 
      success: true, 
      message: 'मोबाइल नंबर सफलतापूर्वक वेरीफाई हो गया!' 
    });

  } catch (error) {
    console.error('Error verifying OTP:', error);
    return res.status(500).json({ success: false, message: 'सर्वर में कोई त्रुटि आई है।' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

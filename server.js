const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// --- पब्लिक रूट फोल्डर सेट करना ताकि वेबसाइट की फाइल्स दिख सकें ---
app.use(express.static(path.join(__dirname, 'Public')));

// इन-मेमोरी ओटीपी स्टोरेज (अस्थायी स्टोरेज)
const otpStorage = {};

// 1. OTP भेजने का रूट (ईमेल और एसएमएस दोनों के लिए)
app.post('/api/send-otp', async (req, res) => {
    const { email, phone } = req.body;
    
    // 6 अंकों का रैंडम ओटीपी जनरेट करना
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // ओटीपी को सेव करना (5 मिनट की वैलिडिटी के साथ)
    if (email) {
        otpStorage[email] = { otp, expiresAt: Date.now() + 300000 };
    }
    if (phone) {
        otpStorage[phone] = { otp, expiresAt: Date.now() + 300000 };
    }

    let emailSent = false;
    let smsSent = false;

    // --- (A) Brevo के जरिए सुंदर HTML ईमेल भेजना ---
    if (email) {
        try {
            const emailData = {
                sender: { name: "Pinki Latest Fashion", email: "support@pinkilatestfashions.in" },
                to: [{ email: email }],
                subject: "Your Verification Code - Pinki Latest Fashion",
                htmlContent: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
                      <div style="max-width: 500px; margin: 0 auto; background: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        <h2 style="color: #db2777; text-align: center; margin-bottom: 5px;">Pinki Latest Fashion</h2>
                        <p style="text-align: center; color: #666; font-size: 14px; margin-top: 0;">Your Style, Your Statement</p>
                        <hr style="border: none; border-top: 1px solid #eee; margin: 15px 0;">
                        <p style="font-size: 16px; color: #333;">Hello,</p>
                        <p style="font-size: 16px; color: #333;">Thank you for registering with us. Your One-Time Password (OTP) for account verification is:</p>
                        <div style="text-align: center; margin: 25px 0;">
                          <span style="font-size: 28px; font-weight: bold; background: #fdf2f8; color: #db2777; padding: 12px 25px; border-radius: 6px; letter-spacing: 3px; display: inline-block;">${otp}</span>
                        </div>
                        <p style="font-size: 14px; color: #666;">This OTP is valid for 5 minutes. Please do not share it with anyone.</p>
                        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                        <p style="font-size: 12px; color: #999; text-align: center;">© 2026 Pinki Latest Fashion. All rights reserved.</p>
                      </div>
                    </div>
                `
            };

            await axios.post('https://api.brevo.com/v3/smtp/email', emailData, {
                headers: {
                    'api-key': process.env.BREVO_API_KEY,
                    'Content-Type': 'application/json'
                }
            });
            emailSent = true;
        } catch (error) {
            console.error("Brevo API Error:", error.response?.data || error.message);
        }
    }

    // --- (B) Fast2SMS के जरिए प्रोफेशनल टेक्स्ट एसएमएस भेजना ---
    if (phone) {
        try {
            const smsMessage = `Dear Customer, your verification OTP for Pinki Latest Fashion is ${otp}. Valid for 5 mins. Do not share with anyone.`;
            
            const fast2smsUrl = `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&route=q&message=${encodeURIComponent(smsMessage)}&language=english&flash=0&numbers=${phone}`;

            await axios.get(fast2smsUrl);
            smsSent = true;
        } catch (error) {
            console.error("Fast2SMS Error:", error.message);
        }
    }

    if (emailSent || smsSent) {
        res.json({ success: true, message: "OTP sent successfully!" });
    } else {
        res.status(500).json({ success: false, message: "Failed to send OTP." });
    }
});

// 2. OTP वेरिफाई करने का रूट
app.post('/api/verify-otp', (req, res) => {
    const { identifier, otp } = req.body; // identifier में email या phone आ सकता है
    
    const record = otpStorage[identifier];

    if (!record) {
        return res.status(400).json({ success: false, message: "OTP not sent or expired." });
    }

    if (Date.now() > record.expiresAt) {
        delete otpStorage[identifier];
        return res.status(400).json({ success: false, message: "OTP has expired." });
    }

    if (record.otp === otp) {
        delete otpStorage[identifier]; // इस्तेमाल होने के बाद डिलीट करें
        return res.json({ success: true, message: "OTP verified successfully!" });
    } else {
        return res.status(400).json({ success: false, message: "Invalid OTP." });
    }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

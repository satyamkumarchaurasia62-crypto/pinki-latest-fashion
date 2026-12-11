const express = require('express');
const path = require('path');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cors());

// 1. Static folder path
app.use(express.static(path.join(__dirname, 'Public')));

const emailOtpStore = {};
const phoneOtpStore = {};

// Rate limiting store for SMS OTP
const smsTrackingStore = {};

// Email, SMS aur API response templates
const SERVER_TEMPLATES = {
  hi: {
    registerSubject: "आपका वेरिफिकेशन कोड - Pinki Latest Fashions",
    resetSubject: "पासवर्ड रीसेट OTP - Pinki Latest Fashions",
    registerBody: (otp) => `
      <p style="font-size: 16px; color: #333; text-align: left;">नमस्ते,</p>
      <p style="font-size: 16px; color: #333; text-align: left;">Pinki Latest Fashions में रजिस्टर करने के लिए धन्यवाद। अपना अकाउंट वेरीफाई करने के लिए नीचे दिया गया OTP दर्ज करें:</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; background: #fdf2f8; color: #db2777; padding: 12px 25px; border-radius: 6px; letter-spacing: 4px; display: inline-block;">${otp}</span>
      </div>
      <p style="font-size: 14px; color: #666; text-align: left;">यह OTP 5 मिनट तक मान्य है। इसे किसी के साथ साझा न करें।</p>
    `,
    resetBody: (otp) => `
      <p style="font-size: 16px; color: #333; text-align: left;">नमस्ते,</p>
      <p style="font-size: 16px; color: #333; text-align: left;">आपके Pinki Latest Fashions अकाउंट का पासवर्ड रीसेट करने का अनुरोध मिला है। नीचे दिया गया OTP उपयोग करें:</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; background: #fdf2f8; color: #db2777; padding: 12px 25px; border-radius: 6px; letter-spacing: 4px; display: inline-block;">${otp}</span>
      </div>
      <p style="font-size: 14px; color: #666; text-align: left;">यह पासवर्ड रीसेट OTP 5 मिनट तक मान्य है। इसे किसी के साथ साझा न करें।</p>
    `,
    smsMessage: (otp) => `Pinki Latest Fashion ke liye aapka verification OTP ${otp} hai. Yeh 5 minute tak manya hai. Kisi se share na karein.`,
    smsLangParam: 'unicode',
    messages: {
      invalidEmail: 'अवैध ईमेल पता।',
      serverConfigError: 'सर्वर कॉन्फ़िगरेशन त्रुटि।',
      emailOtpSent: 'ईमेल पर OTP सफलतापूर्वक भेज दिया गया है।',
      emailSendFailed: 'ईमेल भेजने में विफल।',
      requestOtpFirst: 'कृपया पहले OTP अनुरोध करें।',
      otpExpired: 'OTP समाप्त हो गया है।',
      emailVerified: 'ईमेल सफलतापूर्वक वेरीफाई हो गया!',
      invalidOtp: 'गलत OTP दर्ज किया गया है।',
      invalidPhone: 'अमान्य मोबाइल नंबर।',
      cooldownMsg: (sec) => `कृपया ${sec} सेकंड बाद दोबारा प्रयास करें।`,
      dailyLimitMsg: 'इस नंबर पर आज की OTP सीमा समाप्त हो चुकी है। कृपया 24 घंटे बाद दोबारा प्रयास करें।',
      testModeOtpSent: 'OTP भेज दिया गया है (Test Mode)।',
      smsOtpSent: 'मोबाइल पर SMS OTP भेज दिया गया है।',
      smsSendError: 'SMS भेजने में त्रुटि।',
      requestSmsFirst: 'कृपया पहले SMS OTP भेजें।',
      smsOtpExpired: 'SMS OTP समाप्त हो गया है।',
      phoneVerified: 'मोबाइल नंबर वेरीफाई हो गया!',
      invalidSmsOtp: 'गलत SMS OTP दर्ज किया गया है।'
    }
  },
  en: {
    registerSubject: "Your Verification Code - Pinki Latest Fashions",
    resetSubject: "Password Reset OTP - Pinki Latest Fashions",
    registerBody: (otp) => `
      <p style="font-size: 16px; color: #333; text-align: left;">Hello,</p>
      <p style="font-size: 16px; color: #333; text-align: left;">Thank you for registering with Pinki Latest Fashions. Please use the One-Time Password (OTP) below to verify your account:</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; background: #fdf2f8; color: #db2777; padding: 12px 25px; border-radius: 6px; letter-spacing: 4px; display: inline-block;">${otp}</span>
      </div>
      <p style="font-size: 14px; color: #666; text-align: left;">This OTP is valid for 5 minutes. Do not share this code with anyone.</p>
    `,
    resetBody: (otp) => `
      <p style="font-size: 16px; color: #333; text-align: left;">Hello,</p>
      <p style="font-size: 16px; color: #333; text-align: left;">We received a request to reset your password for your Pinki Latest Fashions account. Please use the One-Time Password (OTP) below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; background: #fdf2f8; color: #db2777; padding: 12px 25px; border-radius: 6px; letter-spacing: 4px; display: inline-block;">${otp}</span>
      </div>
      <p style="font-size: 14px; color: #666; text-align: left;">This password reset OTP is valid for 5 minutes. Do not share this code with anyone.</p>
    `,
    smsMessage: (otp) => `Dear Customer, your verification OTP for Pinki Latest Fashion is ${otp}. Valid for 5 mins. Do not share with anyone.`,
    smsLangParam: 'english',
    messages: {
      invalidEmail: 'Invalid email address.',
      serverConfigError: 'Server configuration error.',
      emailOtpSent: 'OTP has been sent to your email successfully.',
      emailSendFailed: 'Failed to send email.',
      requestOtpFirst: 'Please request an OTP first.',
      otpExpired: 'OTP has expired.',
      emailVerified: 'Email verified successfully!',
      invalidOtp: 'Invalid OTP entered.',
      invalidPhone: 'Invalid mobile number.',
      cooldownMsg: (sec) => `Please try again after ${sec} seconds.`,
      dailyLimitMsg: 'Daily OTP limit reached for this number. Please try again after 24 hours.',
      testModeOtpSent: 'OTP sent (Test Mode).',
      smsOtpSent: 'SMS OTP sent to your mobile successfully.',
      smsSendError: 'Error sending SMS.',
      requestSmsFirst: 'Please request an SMS OTP first.',
      smsOtpExpired: 'SMS OTP has expired.',
      phoneVerified: 'Mobile number verified successfully!',
      invalidSmsOtp: 'Invalid SMS OTP entered.'
    }
  }
};

function getTemplatePack(lang) {
  const code = String(lang || 'en').trim().toLowerCase();
  return SERVER_TEMPLATES[code] || SERVER_TEMPLATES.en;
}

function cleanAsciiFallback(text, fallback = 'Verified Buyer') {
  if (!text || typeof text !== 'string') return fallback;
  const cleaned = text.replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned || fallback;
}

// 2. Root Route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Public', 'account.html'));
});

// 2A. All Languages Batch Translation Route (Groq)
app.post('/translate', async (req, res) => {
  try {
    const { targetLang, languageName, texts } = req.body || {};

    const matchedEnvName = [
      'GROQ_ALL_LANGUAGES_API_KEY',
      'GROQ_API_KEY',
      'GROQALL_LANGUAC'
    ].find((k) => Boolean(process.env[k]));

    const groqApiKey = matchedEnvName ? process.env[matchedEnvName] : null;
    console.log('[TRANSLATE DEBUG]', {
      targetLang,
      count: Array.isArray(texts) ? texts.length : 0,
      hasKey: Boolean(groqApiKey),
      keyName: matchedEnvName || 'NONE'
    });

    if (!groqApiKey) {
      return res.status(500).json({
        success: false,
        error: 'No Groq API key found in process.env'
      });
    }

    if (!targetLang || !Array.isArray(texts) || texts.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'targetLang and non-empty texts array are required'
      });
    }

    const prompt = [
      `Translate every string in this JSON array into ${languageName || targetLang} (${targetLang}).`,
      "Keep numbers, currency symbols like ₹, brand name 'Pinki Latest Fashions', and order IDs unchanged.",
      'Return ONLY a valid JSON array of strings in the exact same order. No markdown, no extra text.',
      JSON.stringify(texts)
    ].join('\n');

    const groqResponse = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content: 'You are a translation engine. Return ONLY a raw JSON array of strings.'
          },
          { role: 'user', content: prompt }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqApiKey}`
        },
        timeout: 20000
      }
    );

    const rawContent = groqResponse.data?.choices?.[0]?.message?.content?.trim() || '';
    console.log('[GROQ RAW PREVIEW]:', rawContent.slice(0, 200));

    const cleaned = rawContent
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const startIdx = cleaned.indexOf('[');
    const endIdx = cleaned.lastIndexOf(']');
    if (startIdx === -1 || endIdx === -1) {
      console.error('[JSON ARRAY MISSING]:', rawContent);
      return res.status(502).json({
        success: false,
        error: 'Model did not return a JSON array',
        rawPreview: rawContent.slice(0, 200)
      });
    }

    const jsonSlice = cleaned.slice(startIdx, endIdx + 1);
    const translations = JSON.parse(jsonSlice);

    if (!Array.isArray(translations)) {
      return res.status(502).json({
        success: false,
        error: 'Parsed value is not an array'
      });
    }

    return res.json({
      success: true,
      translations,
      receivedCount: texts.length,
      translatedCount: translations.length
    });
  } catch (err) {
    const status = err.response?.status || 500;
    const groqErr = err.response?.data || err.message;
    console.error('[TRANSLATE CATCH ERROR]:', status, groqErr);
    return res.status(status).json({
      success: false,
      error: err.message || 'Translation failed',
      groqError: err.response?.data || null
    });
  }
});

// 2B. Translate Review Text to English Route
app.post('/translate-review', async (req, res) => {
  const { text, sourceLang, fallback } = req.body || {};
  const trimmed = String(text || '').trim();
  const safeDefault = cleanAsciiFallback(fallback || trimmed, 'Verified Buyer');

  if (!trimmed) {
    return res.json({ success: true, translatedText: safeDefault });
  }

  if (/^[\x20-\x7E]+$/.test(trimmed)) {
    return res.json({ success: true, translatedText: trimmed });
  }

  const fromCode = String(sourceLang || 'autodetect').trim().toLowerCase() || 'autodetect';
  const langPair = `${fromCode}|en`;

  try {
    const response = await axios.get('[https://api.mymemory.translated.net/get](https://api.mymemory.translated.net/get)', {
      params: {
        q: trimmed,
        langpair: langPair
      },
      timeout: 6000
    });

    const translated = response.data?.responseData?.translatedText;
    if (translated && typeof translated === 'string') {
      const cleanTranslated = translated.trim();
      if (cleanTranslated && !/^QUERY LENGTH LIMIT EXCEEDED/i.test(cleanTranslated)) {
        return res.json({ success: true, translatedText: cleanTranslated });
      }
    }
  } catch (err) {
    console.warn('Server review translation fallback:', err.message);
  }

  return res.json({ success: true, translatedText: safeDefault });
});

// 3. Send Email OTP Route
app.post('/send-email-otp', async (req, res) => {
  const { email, type, lang } = req.body;
  const tpl = getTemplatePack(lang);

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: tpl.messages.invalidEmail });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  emailOtpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) {
    console.error('BREVO_API_KEY is missing in environment variables!');
    return res.status(500).json({ success: false, message: tpl.messages.serverConfigError });
  }

  const emailSubject = type === "forgot" ? tpl.resetSubject : tpl.registerSubject;
  const emailBodyContent = type === "forgot" ? tpl.resetBody(otp) : tpl.registerBody(otp);

  try {
    await axios.post(
      '[https://api.brevo.com/v3/smtp/email](https://api.brevo.com/v3/smtp/email)',
      {
        sender: { name: "Pinki Latest Fashions", email: "support@pinkilatestfashions.in" },
        to: [{ email: email }],
        subject: emailSubject,
        htmlContent: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
            <div style="max-width: 500px; margin: 0 auto; background: #ffffff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center;">
              <h2 style="margin: 0 0 6px; font-size: 22px; font-weight: 700; color: #db2777;">Pinki Latest Fashions</h2>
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

    res.json({ success: true, message: tpl.messages.emailOtpSent });
  } catch (error) {
    console.error('Brevo API Error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: tpl.messages.emailSendFailed });
  }
});

// 4. Verify Email OTP Route
app.post('/verify-email-otp', (req, res) => {
  const { email, userEnteredOtp, lang } = req.body;
  const tpl = getTemplatePack(lang);
  const record = emailOtpStore[email];

  if (!record) {
    return res.status(400).json({ success: false, message: tpl.messages.requestOtpFirst });
  }

  if (Date.now() > record.expiresAt) {
    delete emailOtpStore[email];
    return res.status(400).json({ success: false, message: tpl.messages.otpExpired });
  }

  if (record.otp === userEnteredOtp) {
    delete emailOtpStore[email];
    res.json({ success: true, message: tpl.messages.emailVerified });
  } else {
    res.status(400).json({ success: false, message: tpl.messages.invalidOtp });
  }
});

// 5. Send Mobile OTP Route (Fast2SMS with Rate Limiting & Daily Quota Protection)
app.post('/send-otp', async (req, res) => {
  const { phoneNumber, lang } = req.body;
  const tpl = getTemplatePack(lang);

  if (!phoneNumber || phoneNumber.length !== 10) {
    return res.status(400).json({ success: false, message: tpl.messages.invalidPhone });
  }

  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const cooldownMs = 60 * 1000;

  if (!smsTrackingStore[phoneNumber]) {
    smsTrackingStore[phoneNumber] = { count: 0, firstRequestTime: now, lastRequestTime: 0 };
  }

  const tracker = smsTrackingStore[phoneNumber];

  if (now - tracker.firstRequestTime > oneDayMs) {
    tracker.count = 0;
    tracker.firstRequestTime = now;
  }

  if (now - tracker.lastRequestTime < cooldownMs) {
    const remainingSeconds = Math.ceil((cooldownMs - (now - tracker.lastRequestTime)) / 1000);
    return res.status(429).json({
      success: false,
      message: tpl.messages.cooldownMsg(remainingSeconds)
    });
  }

  const MAX_DAILY_OTP = 3;
  if (tracker.count >= MAX_DAILY_OTP) {
    return res.status(429).json({
      success: false,
      message: tpl.messages.dailyLimitMsg
    });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  phoneOtpStore[phoneNumber] = { otp, expiresAt: now + 5 * 60 * 1000 };

  tracker.count += 1;
  tracker.lastRequestTime = now;

  const fast2smsApiKey = process.env.FAST2SMS_API_KEY;
  if (!fast2smsApiKey) {
    console.log(`[TEST MODE] Mobile OTP for ${phoneNumber}: ${otp}`);
    return res.json({ success: true, message: tpl.messages.testModeOtpSent });
  }

  try {
    const smsMessage = tpl.smsMessage(otp);
    await axios.get('[https://www.fast2sms.com/dev/bulkV2](https://www.fast2sms.com/dev/bulkV2)', {
      params: {
        authorization: fast2smsApiKey,
        route: 'q',
        message: smsMessage,
        language: tpl.smsLangParam || 'english',
        flash: '0',
        numbers: phoneNumber
      }
    });
    res.json({ success: true, message: tpl.messages.smsOtpSent });
  } catch (error) {
    console.error('Fast2SMS Error:', error.message);
    res.status(500).json({ success: false, message: tpl.messages.smsSendError });
  }
});

// 6. Verify Mobile OTP Route
app.post('/verify-otp', (req, res) => {
  const { phoneNumber, userEnteredOtp, lang } = req.body;
  const tpl = getTemplatePack(lang);
  const record = phoneOtpStore[phoneNumber];

  if (!record) {
    return res.status(400).json({ success: false, message: tpl.messages.requestSmsFirst });
  }

  if (Date.now() > record.expiresAt) {
    delete phoneOtpStore[phoneNumber];
    return res.status(400).json({ success: false, message: tpl.messages.smsOtpExpired });
  }

  if (record.otp === userEnteredOtp) {
    delete phoneOtpStore[phoneNumber];
    res.json({ success: true, message: tpl.messages.phoneVerified });
  } else {
    res.status(400).json({ success: false, message: tpl.messages.invalidSmsOtp });
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

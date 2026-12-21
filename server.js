const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cors());

// Render server base URL (used by static site to reach this backend)
const RENDER_SERVER_URL = new URL('/', 'https://pinki-latest-fashion.onrender.com').href.replace(/\/$/, '');

// 1. Static folder path
const publicDirPath = path.join(__dirname, 'Public');
app.use(express.static(publicDirPath));

const emailOtpStore = {};
const phoneOtpStore = {};

// Rate limiting store for SMS OTP
const smsTrackingStore = {};

// In-memory translation cache: key = `${targetLang}::${sourceText}`
const translationCache = new Map();

// Serial translation queue & delay so API calls run one after another safely
let translateQueuePromise = Promise.resolve();
const TRANSLATE_GAP_MS = 1500;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function enqueueTranslationTask(taskFn) {
  const nextTask = translateQueuePromise.then(async () => {
    try {
      return await taskFn();
    } finally {
      await sleep(TRANSLATE_GAP_MS);
    }
  });
  translateQueuePromise = nextTask.catch(() => {});
  return nextTask;
}

// Finds only non-empty texts that are not yet cached for langCode
function findMissingTexts(texts, langCode) {
  const missing = [];
  texts.forEach((rawItem, idx) => {
    const val = String(rawItem ?? '').trim();
    const cacheKey = `${langCode}::${val}`;
    if (val && !translationCache.has(cacheKey)) {
      missing.push({ idx, text: val });
    }
  });
  return missing;
}

function getGroqApiKey() {
  const matchedEnvName = [
    'GROQ_ALL_LANGUAGES_API_KEY',
    'GROQ_API_KEY',
    'GROQALL_LANGUAC'
  ].find((k) => Boolean(process.env[k]));

  return {
    key: matchedEnvName ? process.env[matchedEnvName] : null,
    envName: matchedEnvName || 'NONE'
  };
}

async function translateBatchWithGroq(textsToTranslate, langCode, languageName) {
  const { key: groqApiKey, envName } = getGroqApiKey();
  console.log('[TRANSLATE DEBUG]', {
    serverUrl: RENDER_SERVER_URL,
    targetLang: langCode,
    count: textsToTranslate.length,
    hasKey: Boolean(groqApiKey),
    keyName: envName
  });

  if (!groqApiKey) {
    throw new Error('No Groq API key found in process.env');
  }

  const prompt = [
    `Translate every string in this JSON array into ${languageName || langCode} (${langCode}).`,
    "Keep numbers, currency symbols like ₹, brand name 'Pinki Latest Fashions', and order IDs unchanged.",
    'Return ONLY a valid JSON array of strings in the exact same order. No markdown, no extra text.',
    JSON.stringify(textsToTranslate)
  ].join('\n');

  const groqResponse = await axios.post(
    GROQ_ENDPOINT,
    {
      model: 'openai/gpt-oss-120b',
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
    throw new Error('Model did not return a JSON array');
  }

  const parsedBatch = JSON.parse(cleaned.slice(startIdx, endIdx + 1));
  if (!Array.isArray(parsedBatch)) {
    throw new Error('Parsed value is not an array');
  }

  return textsToTranslate.map((srcText, i) => {
    const val = typeof parsedBatch[i] === 'string' && parsedBatch[i].trim() ? parsedBatch[i].trim() : srcText;
    translationCache.set(`${langCode}::${srcText}`, val);
    return val;
  });
}

// Clean URLs constructed via URL API so markdown formatting never breaks them
const GROQ_ENDPOINT = new URL('/openai/v1/chat/completions', '[https://api.groq.com](https://api.groq.com)').href;
const BREVO_ENDPOINT = new URL('/v3/smtp/email', '[https://api.brevo.com](https://api.brevo.com)').href;
const FAST2SMS_ENDPOINT = new URL('/dev/bulkV2', '[https://www.fast2sms.com](https://www.fast2sms.com)').href;
const MYMEMORY_ENDPOINT = new URL('/get', '[https://api.mymemory.translated.net](https://api.mymemory.translated.net)').href;
const BRAND_LOGO_URL = new URL('/p-logo.png', RENDER_SERVER_URL).href;

// Email, SMS aur API response templates
const SERVER_TEMPLATES = {
  hi: {
    registerSubject: 'आपका वेरिफिकेशन कोड - Pinki Latest Fashions',
    resetSubject: 'पासवर्ड रीसेट OTP - Pinki Latest Fashions',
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
    registerSubject: 'Your Verification Code - Pinki Latest Fashions',
    resetSubject: 'Password Reset OTP - Pinki Latest Fashions',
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

// 2. Root Route (safe check so ENOENT never crashes server)
app.get('/', (req, res) => {
  const accountFile = path.join(publicDirPath, 'account.html');
  if (fs.existsSync(accountFile)) {
    return res.sendFile(accountFile);
  }
  const indexFile = path.join(publicDirPath, 'index.html');
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.status(200).send(`Pinki Latest Fashions Server Running at ${RENDER_SERVER_URL}`);
});

// Helper route so static site can check active Render server URL & routes
app.get('/server-config', (req, res) => {
  return res.json({
    success: true,
    serverUrl: RENDER_SERVER_URL,
    endpoints: {
      translate: `${RENDER_SERVER_URL}/translate`,
      syncProductTranslations: `${RENDER_SERVER_URL}/sync-product-translations`,
      translateReview: `${RENDER_SERVER_URL}/translate-review`,
      sendEmailOtp: `${RENDER_SERVER_URL}/send-email-otp`,
      verifyEmailOtp: `${RENDER_SERVER_URL}/verify-email-otp`,
      sendOtp: `${RENDER_SERVER_URL}/send-otp`,
      verifyOtp: `${RENDER_SERVER_URL}/verify-otp`
    }
  });
});

// 2A. All Languages Batch Translation Route (Serial Queue + Missing Check + Groq + Server Cache)
app.post('/translate', async (req, res) => {
  try {
    const { targetLang, languageName, texts } = req.body || {};

    if (!targetLang || !Array.isArray(texts) || texts.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'targetLang and non-empty texts array are required'
      });
    }

    const langCode = String(targetLang).trim().toLowerCase();

    return await enqueueTranslationTask(async () => {
      const translations = texts.map((item) => {
        const val = String(item ?? '').trim();
        const cacheKey = `${langCode}::${val}`;
        return translationCache.has(cacheKey) ? translationCache.get(cacheKey) : val;
      });

      const missingItems = findMissingTexts(texts, langCode);
      const missingTexts = missingItems.map((m) => m.text);

      if (missingTexts.length === 0) {
        return res.json({
          success: true,
          cached: true,
          missingCount: 0,
          translations,
          receivedCount: texts.length,
          translatedCount: translations.length
        });
      }

      const translatedMissing = await translateBatchWithGroq(missingTexts, langCode, languageName);
      missingItems.forEach((entry, batchIdx) => {
        translations[entry.idx] = translatedMissing[batchIdx] || entry.text;
      });

      return res.json({
        success: true,
        cached: false,
        missingCount: missingTexts.length,
        translations,
        receivedCount: texts.length,
        translatedCount: translations.filter(Boolean).length
      });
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

// 2A-2. Scan products, find missing keywords for targetLang, translate only missing ones, save once
app.post('/sync-product-translations', async (req, res) => {
  try {
    const { targetLang, languageName, products, localeFilePath } = req.body || {};

    if (!targetLang || !Array.isArray(products)) {
      return res.status(400).json({
        success: false,
        error: 'targetLang and products array are required'
      });
    }

    const langCode = String(targetLang).trim().toLowerCase();
    const resolvedFilePath = localeFilePath
      ? path.resolve(publicDirPath, localeFilePath)
      : path.join(publicDirPath, 'locales', `${langCode}.json`);

    let existingData = {};
    if (fs.existsSync(resolvedFilePath)) {
      const rawFile = fs.readFileSync(resolvedFilePath, 'utf8');
      existingData = JSON.parse(rawFile || '{}');
    }

    const missingEntries = [];
    products.forEach((prod) => {
      const pid = String(prod.id || '').trim();
      if (!pid) return;

      if (!existingData[pid] || typeof existingData[pid] !== 'object') {
        existingData[pid] = {};
      }

      const fieldsToCheck = ['title', 'description', 'category', 'fabric', 'color', 'design'];
      fieldsToCheck.forEach((field) => {
        const sourceVal = String(prod[field] ?? '').trim();
        const currentVal = String(existingData[pid][field] ?? '').trim();
        if (sourceVal && !currentVal) {
          missingEntries.push({ pid, field, sourceText: sourceVal });
        }
      });

      const sourceKeywords = Array.isArray(prod.keywords) ? prod.keywords : [];
      const currentKeywords = Array.isArray(existingData[pid].keywords) ? existingData[pid].keywords : [];
      if (sourceKeywords.length > 0 && currentKeywords.length === 0) {
        missingEntries.push({
          pid,
          field: 'keywords',
          sourceText: sourceKeywords.join(', ')
        });
      }
    });

    if (missingEntries.length === 0) {
      return res.json({
        success: true,
        message: `No missing keywords found for ${langCode}`,
        translatedCount: 0,
        savedFile: resolvedFilePath
      });
    }

    const translatedTexts = await enqueueTranslationTask(async () => {
      const rawTexts = missingEntries.map((m) => m.sourceText);
      const out = rawTexts.map((t) => {
        const key = `${langCode}::${t}`;
        return translationCache.has(key) ? translationCache.get(key) : '';
      });

      const stillNeeded = [];
      rawTexts.forEach((t, idx) => {
        if (!out[idx]) stillNeeded.push({ idx, text: t });
      });

      if (stillNeeded.length > 0) {
        const batchResult = await translateBatchWithGroq(
          stillNeeded.map((s) => s.text),
          langCode,
          languageName
        );
        stillNeeded.forEach((entry, i) => {
          out[entry.idx] = batchResult[i] || entry.text;
        });
      }

      return out;
    });

    missingEntries.forEach((entry, idx) => {
      const translatedVal = translatedTexts[idx] || entry.sourceText;
      if (entry.field === 'keywords') {
        existingData[entry.pid].keywords = translatedVal
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean);
      } else {
        existingData[entry.pid][entry.field] = translatedVal;
      }
    });

    fs.mkdirSync(path.dirname(resolvedFilePath), { recursive: true });
    fs.writeFileSync(resolvedFilePath, JSON.stringify(existingData, null, 2), 'utf8');

    return res.json({
      success: true,
      targetLang: langCode,
      translatedCount: missingEntries.length,
      savedFile: resolvedFilePath
    });
  } catch (err) {
    console.error('[SYNC PRODUCT TRANSLATIONS ERROR]:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to sync product translations'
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
    const response = await axios.get(MYMEMORY_ENDPOINT, {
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

// 3. Send Email OTP Route (Brevo)
app.post('/send-email-otp', async (req, res) => {
  const { email, type, lang } = req.body || {};
  const tpl = getTemplatePack(lang);

  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ success: false, message: tpl.messages.invalidEmail });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  emailOtpStore[normalizedEmail] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) {
    console.error('BREVO_API_KEY is missing in environment variables!');
    return res.status(500).json({ success: false, message: tpl.messages.serverConfigError });
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL || 'support@pinkilatestfashions.in';
  const senderName = process.env.BREVO_SENDER_NAME || 'Pinki Latest Fashions';
  const emailSubject = type === 'forgot' ? tpl.resetSubject : tpl.registerSubject;
  const emailBodyContent = type === 'forgot' ? tpl.resetBody(otp) : tpl.registerBody(otp);

  try {
    await axios.post(
      BREVO_ENDPOINT,
      {
        sender: { name: senderName, email: senderEmail },
        to: [{ email: normalizedEmail }],
        subject: emailSubject,
        htmlContent: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
            <div style="max-width: 500px; margin: 0 auto; background: #ffffff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center;">
              <img src="${BRAND_LOGO_URL}" alt="P" width="52" height="52" style="border-radius: 50%; margin: 0 auto 10px; display: block;" />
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
          Accept: 'application/json'
        },
        timeout: 15000
      }
    );

    return res.json({ success: true, message: tpl.messages.emailOtpSent });
  } catch (error) {
    console.error('Brevo API Error:', error.response?.data || error.message);
    return res.status(500).json({ success: false, message: tpl.messages.emailSendFailed });
  }
});

// 4. Verify Email OTP Route
app.post('/verify-email-otp', (req, res) => {
  const { email, userEnteredOtp, lang } = req.body || {};
  const tpl = getTemplatePack(lang);
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const record = emailOtpStore[normalizedEmail];

  if (!record) {
    return res.status(400).json({ success: false, message: tpl.messages.requestOtpFirst });
  }

  if (Date.now() > record.expiresAt) {
    delete emailOtpStore[normalizedEmail];
    return res.status(400).json({ success: false, message: tpl.messages.otpExpired });
  }

  if (record.otp === String(userEnteredOtp || '').trim()) {
    delete emailOtpStore[normalizedEmail];
    return res.json({ success: true, message: tpl.messages.emailVerified });
  }

  return res.status(400).json({ success: false, message: tpl.messages.invalidOtp });
});

// 5. Send Mobile OTP Route (Fast2SMS with Rate Limiting & Daily Quota Protection)
app.post('/send-otp', async (req, res) => {
  const { phoneNumber, lang } = req.body || {};
  const tpl = getTemplatePack(lang);
  const cleanPhone = String(phoneNumber || '').replace(/\D/g, '').slice(-10);

  if (!cleanPhone || cleanPhone.length !== 10) {
    return res.status(400).json({ success: false, message: tpl.messages.invalidPhone });
  }

  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const cooldownMs = 60 * 1000;

  if (!smsTrackingStore[cleanPhone]) {
    smsTrackingStore[cleanPhone] = { count: 0, firstRequestTime: now, lastRequestTime: 0 };
  }

  const tracker = smsTrackingStore[cleanPhone];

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
  phoneOtpStore[cleanPhone] = { otp, expiresAt: now + 5 * 60 * 1000 };

  tracker.count += 1;
  tracker.lastRequestTime = now;

  const fast2smsApiKey = process.env.FAST2SMS_API_KEY;
  if (!fast2smsApiKey) {
    console.log(`[TEST MODE] Mobile OTP for ${cleanPhone}: ${otp}`);
    return res.json({ success: true, message: tpl.messages.testModeOtpSent });
  }

  try {
    const smsMessage = tpl.smsMessage(otp);
    await axios.get(FAST2SMS_ENDPOINT, {
      params: {
        authorization: fast2smsApiKey,
        route: 'q',
        message: smsMessage,
        language: tpl.smsLangParam || 'english',
        flash: '0',
        numbers: cleanPhone
      },
      timeout: 15000
    });
    return res.json({ success: true, message: tpl.messages.smsOtpSent });
  } catch (error) {
    console.error('Fast2SMS Error:', error.response?.data || error.message);
    return res.status(500).json({ success: false, message: tpl.messages.smsSendError });
  }
});

// 6. Verify Mobile OTP Route
app.post('/verify-otp', (req, res) => {
  const { phoneNumber, userEnteredOtp, lang } = req.body || {};
  const tpl = getTemplatePack(lang);
  const cleanPhone = String(phoneNumber || '').replace(/\D/g, '').slice(-10);
  const record = phoneOtpStore[cleanPhone];

  if (!record) {
    return res.status(400).json({ success: false, message: tpl.messages.requestSmsFirst });
  }

  if (Date.now() > record.expiresAt) {
    delete phoneOtpStore[cleanPhone];
    return res.status(400).json({ success: false, message: tpl.messages.smsOtpExpired });
  }

  if (record.otp === String(userEnteredOtp || '').trim()) {
    delete phoneOtpStore[cleanPhone];
    return res.json({ success: true, message: tpl.messages.phoneVerified });
  }

  return res.status(400).json({ success: false, message: tpl.messages.invalidSmsOtp });
});

// Global error guard so unhandled route errors don't crash the process
app.use((err, req, res, next) => {
  console.error('[UNHANDLED EXPRESS ERROR]:', err);
  if (res.headersSent) return next(err);
  return res.status(500).json({ success: false, message: 'Internal server error.' });
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (${RENDER_SERVER_URL})`);
});

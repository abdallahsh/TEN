// Simple i18n utility for English/Arabic toggle
const translations = {
  en: {
    payTitle: (name) => `${name}, unlock instant job alerts now`,
    paySubtitle: 'Get premium access to freelancer jobs before everyone else!',
    payAmount: '150 EGP',
    payPeriod: '30 days unlimited premium access',
    payStep1: 'Choose payment method',
    payStep2: 'Transfer payment',
    payStep3: 'Submit transaction ID',
    payCopy: 'Copy Account Number',
    payCopied: 'Account Copied!',
    payOpen: 'Open Payment Link',
    payComplete: \'I\'ve Completed the Payment ✅\',
    payInstructions: 'Instructions:',
    payHow1: (method) => `1️⃣ Scan the QR code above with ${method}`,
    payHow2: '2️⃣ OR click "Open Payment Link" to pay directly',
    payHow3: '3️⃣ OR copy account number and manually transfer',
    payAmountTo: 'Amount to transfer:',
    payPress: 'Press the button above when you\'ve completed the payment',
    payBenefits: [
      '🚀 Get freelancer jobs before everyone else',
      '📢 Instant notifications for new jobs',
      '🎯 Helps you land more contracts',
      '📊 5628 jobs notified daily',
      '⚠️ Your next job might already be posted — but you’re missing it now.'
    ],
    payMicrocopy: 'Takes less than a minute. Secure manual verification. No automatic charges.'
  },
  ar: {
    payTitle: (name) => `\u0645\u062d\u0645\u0648\u062f، \u0627\u0641\u062a\u062d \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a \u0627\u0644\u0641\u0648\u0631\u064a\u0629 \u0644\u0644\u0648\u0638\u0627\u0626\u0641 \u0627\u0644\u0622\u0646`,
    paySubtitle: 'احصل على وصول مميز لوظائف الفريلانسر قبل الجميع!',
    payAmount: '١٥٠ جنيه',
    payPeriod: '٣٠ يوم وصول بريميوم غير محدود',
    payStep1: 'اختر طريقة الدفع',
    payStep2: 'حوّل المبلغ',
    payStep3: 'أدخل رقم العملية',
    payCopy: 'نسخ رقم الحساب',
    payCopied: 'تم النسخ!',
    payOpen: 'فتح رابط الدفع',
    payComplete: 'أتممت الدفع ✅',
    payInstructions: 'التعليمات:',
    payHow1: (method) => `١️⃣ امسح رمز QR أعلاه باستخدام ${method}`,
    payHow2: '٢️⃣ أو اضغط "فتح رابط الدفع" للدفع مباشرة',
    payHow3: '٣️⃣ أو انسخ رقم الحساب وحوّل يدوياً',
    payAmountTo: 'المبلغ المطلوب تحويله:',
    payPress: 'اضغط الزر أعلاه بعد إتمام الدفع',
    payBenefits: [
      '🚀 احصل على وظائف الفريلانسر قبل الجميع',
      '📢 إشعارات فورية للوظائف الجديدة',
      '🎯 ساعدك في الفوز بمزيد من العقود',
      '📊 ٥٦٢٨ وظيفة يومياً',
      '⚠️ قد تكون وظيفتك القادمة منشورة الآن — لا تفوتها.'
    ],
    payMicrocopy: 'أقل من دقيقة. تحقق يدوي آمن. لا يوجد خصم تلقائي.'
  }
};

export function getTranslation(lang, key, ...args) {
  const t = translations[lang] || translations.en;
  const val = t[key];
  if (typeof val === 'function') return val(...args);
  return val;
}

export function getBenefits(lang) {
  return (translations[lang] || translations.en).payBenefits;
}

export function getMicrocopy(lang) {
  return (translations[lang] || translations.en).payMicrocopy;
}

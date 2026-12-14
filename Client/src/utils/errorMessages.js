// Known API and authentication errors. Keep server messages and API codes unchanged.
const hindiMessages = new Map([
  [
    "Something went wrong. Please try again",
    "कुछ गलत हो गया। कृपया फिर से कोशिश करें।",
  ],
  [
    "Request timed out. Please try again",
    "अनुरोध की समय सीमा समाप्त हो गई। फिर से कोशिश करें।",
  ],
  [
    "Unable to connect to the server. Check your connection",
    "सर्वर से कनेक्ट नहीं हो सका। अपना इंटरनेट कनेक्शन जाँचें।",
  ],
  ["Unable to restore your session", "आपका सेशन बहाल नहीं हो सका।"],
  ["Could not complete logout", "लॉग आउट पूरा नहीं हो सका।"],
  [
    "Server logout could not be confirmed. Your session may still be active",
    "सर्वर पर लॉग आउट की पुष्टि नहीं हुई। आपका सेशन अभी सक्रिय हो सकता है।",
  ],
  ["Invalid authentication request", "लॉग इन का अनुरोध अमान्य है।"],
  [
    "Signup is closed. Ask the owner to add you as staff",
    "नया खाता बनाने की सुविधा बंद है। स्टाफ खाता बनाने के लिए जिम मालिक से संपर्क करें।",
  ],
  ["Name must be 2 to 60 characters", "नाम 2 से 60 अक्षरों का होना चाहिए।"],
  [
    "Name must contain at least 2 characters",
    "नाम में कम से कम 2 अक्षर होने चाहिए।",
  ],
  [
    "Enter a valid 10-digit mobile number",
    "सही 10 अंकों का मोबाइल नंबर दर्ज करें।",
  ],
  [
    "This number is already registered. Please log in",
    "यह नंबर पहले से पंजीकृत है। कृपया लॉग इन करें।",
  ],
  ["Invalid or expired OTP", "OTP गलत है या उसकी समय सीमा समाप्त हो गई है।"],
  ["Enter a valid 6-digit OTP", "सही 6 अंकों का OTP दर्ज करें।"],
  [
    "OTP expired. Please request a new code",
    "OTP की समय सीमा समाप्त हो गई है। नया OTP माँगें।",
  ],
  ["Please request an OTP first", "कृपया पहले OTP का अनुरोध करें।"],
  [
    "Please wait before requesting another OTP",
    "दूसरा OTP माँगने से पहले थोड़ी देर प्रतीक्षा करें।",
  ],
  [
    "Too many requests. Please try again later",
    "बहुत अधिक अनुरोध किए गए हैं। कुछ देर बाद फिर कोशिश करें।",
  ],
  [
    "Too many OTP requests. Please try again in a few minutes",
    "बहुत अधिक OTP अनुरोध किए गए हैं। कुछ मिनट बाद फिर कोशिश करें।",
  ],
  [
    "Too many OTP requests for this number. Please try again later",
    "इस नंबर के लिए बहुत अधिक OTP अनुरोध किए गए हैं। कुछ देर बाद फिर कोशिश करें।",
  ],
  [
    "Too many attempts. Please try again in a few minutes",
    "बहुत अधिक प्रयास किए गए हैं। कुछ मिनट बाद फिर कोशिश करें।",
  ],
  ["Account is disabled", "आपका खाता निष्क्रिय है।"],
  ["Please log in to continue", "जारी रखने के लिए लॉग इन करें।"],
  [
    "Session expired. Please log in again",
    "सेशन की समय सीमा समाप्त हो गई है। फिर से लॉग इन करें।",
  ],
  [
    "You do not have permission to do this",
    "आपको यह कार्य करने की अनुमति नहीं है।",
  ],
  ["Session changed", "आपका सेशन बदल गया है। फिर से कोशिश करें।"],
  ["This record already exists", "यह रिकॉर्ड पहले से मौजूद है।"],
  ["Invalid ID", "ID अमान्य है।"],
  ["Invalid JSON in request body", "अनुरोध में JSON का प्रारूप गलत है।"],
  ["Request body is too large", "अनुरोध का आकार बहुत बड़ा है।"],
  ["Invalid member ID", "सदस्य ID अमान्य है।"],
  ["Member not found", "सदस्य नहीं मिला।"],
  [
    "An account with this mobile number already exists",
    "इस मोबाइल नंबर का खाता पहले से मौजूद है।",
  ],
  [
    "Mobile number changes require a separate verification process",
    "मोबाइल नंबर बदलने के लिए अलग से वेरिफिकेशन आवश्यक है।",
  ],
  [
    "isActive must be true or false",
    "खाते या प्लान की सक्रिय स्थिति सही नहीं है।",
  ],
  ["Invalid gender", "लिंग का चयन अमान्य है।"],
  [
    "Date of birth cannot be in the future",
    "जन्म की तारीख भविष्य की नहीं हो सकती।",
  ],
  ["Invalid fitness goal", "फिटनेस लक्ष्य अमान्य है।"],
  ["Invalid emergency contact", "आपातकालीन संपर्क की जानकारी अमान्य है।"],
  ["Invalid emergency contact number", "आपातकालीन संपर्क नंबर अमान्य है।"],
  ["This member account is inactive", "इस सदस्य का खाता निष्क्रिय है।"],
  ["Invalid plan ID", "प्लान ID अमान्य है।"],
  ["Membership plan is unavailable", "सदस्यता प्लान उपलब्ध नहीं है।"],
  [
    "This member already has membership history. Use renewal instead",
    "इस सदस्य की सदस्यता पहले से दर्ज है। नवीनीकरण का विकल्प चुनें।",
  ],
  [
    "Assign a membership before renewing",
    "नवीनीकरण से पहले सदस्यता आवंटित करें।",
  ],
  [
    "Membership has changed. Refresh and try again",
    "सदस्यता की जानकारी बदल गई है। रिफ्रेश करके फिर कोशिश करें।",
  ],
  ["An upcoming renewal already exists", "आगामी नवीनीकरण पहले से दर्ज है।"],
  [
    "Membership was updated by another request. Refresh and try again",
    "सदस्यता किसी अन्य अनुरोध से बदल गई है। रिफ्रेश करके फिर कोशिश करें।",
  ],
  ["Invalid plan information", "प्लान की जानकारी अमान्य है।"],
  [
    "A plan can contain up to 10 features",
    "एक प्लान में अधिकतम 10 सुविधाएँ हो सकती हैं।",
  ],
  ["A plan with this name already exists", "इस नाम का प्लान पहले से मौजूद है।"],
  ["No valid changes provided", "कोई मान्य बदलाव नहीं दिया गया।"],
  ["Membership plan not found", "सदस्यता प्लान नहीं मिला।"],
  [
    "Attendance has already been recorded for today",
    "आज की उपस्थिति पहले से दर्ज है।",
  ],
  [
    "This member does not have a membership plan",
    "इस सदस्य के पास सदस्यता प्लान नहीं है।",
  ],
  [
    "No active membership. Please renew the membership",
    "कोई सक्रिय सदस्यता नहीं है। सदस्यता का नवीनीकरण करें।",
  ],
  ["Invalid attendance ID", "उपस्थिति ID अमान्य है।"],
  ["Attendance record not found", "उपस्थिति रिकॉर्ड नहीं मिला।"],
  [
    "This attendance record cannot be checked out again",
    "इस रिकॉर्ड का दोबारा चेक आउट नहीं किया जा सकता।",
  ],
  ["Invalid attendance status", "उपस्थिति की स्थिति अमान्य है।"],
  [
    "Start date cannot be after end date",
    "शुरुआती तारीख अंतिम तारीख के बाद नहीं हो सकती।",
  ],
  [
    "Attendance date range cannot exceed 366 days",
    "तारीखों के बीच की अवधि 366 दिनों से अधिक नहीं हो सकती।",
  ],
  [
    "This payment request ID was already used with different information",
    "यह भुगतान अनुरोध ID अलग जानकारी के साथ पहले ही उपयोग हो चुकी है।",
  ],
  ["Membership not found", "सदस्यता नहीं मिली।"],
  ["Membership period not found", "सदस्यता की अवधि नहीं मिली।"],
  [
    "This membership is already fully paid",
    "इस सदस्यता का पूरा भुगतान हो चुका है।",
  ],
  [
    "Payment cannot exceed the outstanding amount",
    "भुगतान बकाया राशि से अधिक नहीं हो सकता।",
  ],
  [
    "Payment information changed. Refresh and try again",
    "भुगतान की जानकारी बदल गई है। रिफ्रेश करके फिर कोशिश करें।",
  ],
  ["Invalid payment method", "भुगतान का तरीका अमान्य है।"],
  ["Payment receipt not found", "भुगतान की रसीद नहीं मिली।"],
  ["Invalid payment status", "भुगतान की स्थिति अमान्य है।"],
  ["Invalid payment data", "भुगतान की जानकारी अमान्य है।"],
  [
    "Enter a valid positive payment amount in paise",
    "पैसे में शून्य से अधिक मान्य भुगतान राशि दर्ज करें।",
  ],
  [
    "A valid unique payment request ID is required",
    "एक मान्य और अलग भुगतान अनुरोध ID आवश्यक है।",
  ],
  ["Invalid transaction reference", "लेनदेन रेफ़रेंस अमान्य है।"],
  [
    "Transaction reference is required for non-cash payments",
    "नकद के अलावा अन्य भुगतानों के लिए लेनदेन रेफ़रेंस ज़रूरी है।",
  ],
]);

const hindiFields = new Map([
  ["name", "नाम"],
  ["address", "पता"],
  ["height", "लंबाई"],
  ["weight", "वज़न"],
  ["date of birth", "जन्म की तारीख"],
  ["joining date", "जुड़ने की तारीख"],
  ["emergency contact name", "आपातकालीन संपर्क का नाम"],
  ["relation", "रिश्ता"],
  ["plan name", "प्लान का नाम"],
  ["duration", "अवधि"],
  ["price in paise", "पैसे में कीमत"],
  ["description", "विवरण"],
  ["feature", "सुविधा"],
  ["start date", "शुरुआती तारीख"],
  ["end date", "अंतिम तारीख"],
  ["date", "तारीख"],
  ["membership period id", "सदस्यता अवधि ID"],
  ["payment id", "भुगतान ID"],
  ["member id", "सदस्य ID"],
  ["id", "ID"],
]);

// The optional trailing period differs between the backend and the auth store.
const normalize = (message) => message.trim().replace(/\.$/, "");
const fieldName = (field) => hindiFields.get(field.toLowerCase());

export const getCurrentLanguage = () => {
  if (typeof document !== "undefined") {
    const language = document.documentElement.lang;
    if (language === "hi" || language === "en") return language;
  }
  try {
    return globalThis.localStorage?.getItem("ak-language") === "hi"
      ? "hi"
      : "en";
  } catch {
    return "en";
  }
};

// Unknown messages are returned unchanged instead of inventing an explanation.
export const translateErrorMessage = (
  message,
  language = getCurrentLanguage(),
) => {
  if (typeof message !== "string" || !message.trim()) return message;
  if (!String(language).toLowerCase().startsWith("hi")) return message;

  const normalized = normalize(message);
  const translated = hindiMessages.get(normalized);
  if (translated) return translated;

  let match = normalized.match(/^Please wait (\d+) seconds? before resending$/);
  if (match) return `OTP फिर भेजने से पहले ${match[1]} सेकंड प्रतीक्षा करें।`;

  match = normalized.match(/^Invalid (.+)$/i);
  if (match && fieldName(match[1])) return `${fieldName(match[1])} अमान्य है।`;

  match = normalized.match(/^(.+) must be text$/);
  if (match && fieldName(match[1]))
    return `${fieldName(match[1])} टेक्स्ट में होना चाहिए।`;

  match = normalized.match(/^(.+) cannot exceed (\d+) characters$/);
  if (match && fieldName(match[1]))
    return `${fieldName(match[1])} ${match[2]} अक्षरों से अधिक नहीं हो सकता।`;

  match = normalized.match(/^(.+) must contain (\d+) to (\d+) characters$/);
  if (match && fieldName(match[1]))
    return `${fieldName(match[1])} ${match[2]} से ${match[3]} अक्षरों का होना चाहिए।`;

  match = normalized.match(
    /^(.+) must be (an integer )?between (\d+(?:\.\d+)?) and (\d+(?:\.\d+)?)$/,
  );
  if (match && fieldName(match[1]))
    return `${fieldName(match[1])} ${match[3]} से ${match[4]} के बीच ${match[2] ? "पूर्णांक " : ""}होना चाहिए।`;

  match = normalized.match(/^(.+) must use YYYY-MM-DD format$/);
  if (match && fieldName(match[1]))
    return `${fieldName(match[1])} YYYY-MM-DD प्रारूप में होनी चाहिए।`;

  if (normalized.startsWith("Route not found:"))
    return "अनुरोधित API रूट नहीं मिला।";
  return message;
};

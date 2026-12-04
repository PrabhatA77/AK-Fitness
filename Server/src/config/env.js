import "dotenv/config";

const required = ["MONGO_URI", "JWT_SECRET", "JWT_REFRESH_SECRET"];
const smsMode = process.env.SMS_MODE || "console";
const isProd = process.env.NODE_ENV === "production";

if (smsMode === "textbee") {
  required.push("TEXTBEE_API_KEY");
}

const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing required env vars: ${missing.join(", ")}`);
  process.exit(1);
}

if (isProd && smsMode !== "textbee") {
  console.error("SMS_MODE must be 'textbee' in production");
  process.exit(1);
}

const env = {
  port: Number(process.env.PORT) || 5000,
  isProd,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  accessExpires: process.env.ACCESS_TOKEN_EXPIRES || "15m",
  refreshDays: 7,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  smsMode,
  textbeeApiKey: process.env.TEXTBEE_API_KEY,
  textbeeDeviceId: process.env.TEXTBEE_DEVICE_ID || "",
};

export default env;
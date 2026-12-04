import env from "../config/env.js";
import { sendSms } from "../utils/sms.js";

const phone = process.argv[2];

if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
  console.error("Usage: node src/scripts/test-sms.js <10-digit mobile number>");
  process.exit(1);
}

if (env.smsMode !== "textbee") {
  console.error("Set SMS_MODE=textbee in .env first, or this only prints to the console.");
  process.exit(1);
}

try {
  await sendSms(phone, "AK-Fitness test: your SMS gateway is working.");
  console.log(`Request accepted by TextBee for ${phone}. Check your phone.`);
} catch (error) {
  console.error(`Failed: ${error.message}`);
  process.exit(1);
}
import env from "../config/env.js";

const TEXTBEE_URL = "https://api.textbee.dev/api/v1/gateway/send-sms";
const TIMEOUT_MS = 10000;

// Stored phones are 10-digit Indian numbers; TextBee needs the country code
const toInternational = (phone) => `+91${phone}`;

export const sendSms = async (phone, message) => {
  if (env.smsMode !== "textbee") {
    // Dev only: env.js blocks this mode in production
    console.log(`[SMS:console] to ${phone} -> ${message}`);
    return { success: true, mode: "console" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const payload = {
      recipients: [toInternational(phone)],
      message,
    };
    // Optional: pick a specific phone when more than one is registered
    if (env.textbeeDeviceId) payload.deviceId = env.textbeeDeviceId;

    const res = await fetch(TEXTBEE_URL, {
      method: "POST",
      headers: {
        "x-api-key": env.textbeeApiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`TextBee responded ${res.status}: ${body.slice(0, 200)}`);
    }

    const data = await res.json();

    const batchId = data.smsBatchId ?? data.data?.smsBatchId ?? null;

    console.log("[TextBee] Request accepted", {
      status: res.status,
      batchId,
    });

    return {
      success: true,
      mode: "textbee",
      batchId,
    };
  } catch (error) {
    // Message text is never logged here, because it may contain an OTP
    console.error(`SMS to ${phone} failed: ${error.message}`);
    const err = new Error("Could not send SMS. Please try again.");
    err.status = 502;
    throw err;
  } finally {
    clearTimeout(timer);
  }
};

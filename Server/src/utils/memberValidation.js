import AppError from "./AppError.js";
import { normalizePhone } from "../models/User.js";

const PHONE_REGEX = /^[6-9]\d{9}$/;

const genders = [
  "male",
  "female",
  "other",
  "unspecified",
];

const fitnessGoals = [
  "weight-loss",
  "muscle-gain",
  "strength",
  "general-fitness",
  "endurance",
  "other",
  "unspecified",
];

const validateText = (value, field, maxLength) => {
  if (typeof value !== "string") {
    throw new AppError(`${field} must be text`, 400);
  }

  const cleanValue = value.trim();

  if (cleanValue.length > maxLength) {
    throw new AppError(
      `${field} cannot exceed ${maxLength} characters`,
      400
    );
  }

  return cleanValue;
};

const validateNumber = (value, field, min, max) => {
  if (value === null || value === "") {
    return null;
  }

  if (
    typeof value !== "number" &&
    typeof value !== "string"
  ) {
    throw new AppError(`Invalid ${field}`, 400);
  }

  if (
    typeof value === "string" &&
    value.trim() === ""
  ) {
    return null;
  }

  const number = Number(value);

  if (
    !Number.isFinite(number) ||
    number < min ||
    number > max
  ) {
    throw new AppError(
      `${field} must be between ${min} and ${max}`,
      400
    );
  }

  return number;
};

const validateDate = (value, field) => {
  if (value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new AppError(`Invalid ${field}`, 400);
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new AppError(`Invalid ${field}`, 400);
  }

  return date;
};

// Validate member account information

export const validateMemberAccount = (body) => {
  const name = validateText(
    body.name,
    "Name",
    60
  );

  const phone = normalizePhone(body.phone);

  if (name.length < 2) {
    throw new AppError(
      "Name must contain at least 2 characters",
      400
    );
  }

  if (
    typeof phone !== "string" ||
    !PHONE_REGEX.test(phone)
  ) {
    throw new AppError(
      "Enter a valid 10-digit mobile number",
      400
    );
  }

  return { name, phone };
};

// Only allow known profile fields

export const validateMemberProfile = (body = {}) => {
  const profile = {};

  if (body.gender !== undefined) {
    if (!genders.includes(body.gender)) {
      throw new AppError("Invalid gender", 400);
    }

    profile.gender = body.gender;
  }

  if (body.dateOfBirth !== undefined) {
    const date = validateDate(
      body.dateOfBirth,
      "date of birth"
    );

    if (date && date > new Date()) {
      throw new AppError(
        "Date of birth cannot be in the future",
        400
      );
    }

    profile.dateOfBirth = date;
  }

  if (body.address !== undefined) {
    profile.address = validateText(
      body.address,
      "Address",
      300
    );
  }

  if (body.height !== undefined) {
    profile.height = validateNumber(
      body.height,
      "Height",
      30,
      300
    );
  }

  if (body.weight !== undefined) {
    profile.weight = validateNumber(
      body.weight,
      "Weight",
      5,
      700
    );
  }

  if (body.fitnessGoal !== undefined) {
    if (!fitnessGoals.includes(body.fitnessGoal)) {
      throw new AppError("Invalid fitness goal", 400);
    }

    profile.fitnessGoal = body.fitnessGoal;
  }

  if (body.joiningDate !== undefined) {
    profile.joiningDate = validateDate(
      body.joiningDate,
      "joining date"
    );
  }

  if (body.emergencyContact !== undefined) {
    const contact = body.emergencyContact;

    if (
      !contact ||
      typeof contact !== "object" ||
      Array.isArray(contact)
    ) {
      throw new AppError(
        "Invalid emergency contact",
        400
      );
    }

    const phone = normalizePhone(
      contact.phone ?? ""
    );

    if (
      typeof phone !== "string" ||
      (phone !== "" && !PHONE_REGEX.test(phone))
    ) {
      throw new AppError(
        "Invalid emergency contact number",
        400
      );
    }

    profile.emergencyContact = {
      name: validateText(
        contact.name ?? "",
        "Emergency contact name",
        60
      ),

      phone,

      relation: validateText(
        contact.relation ?? "",
        "Relation",
        40
      ),
    };
  }

  return profile;
};
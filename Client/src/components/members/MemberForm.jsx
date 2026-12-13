
import { useState } from "react";
import { Save, X } from "lucide-react";

import Input from "../ui/Input";
import Button from "../ui/Button";

const fitnessGoals = [
  ["unspecified", "Unspecified"],
  ["weight-loss", "Weight Loss"],
  ["muscle-gain", "Muscle Gain"],
  ["strength", "Strength"],
  ["general-fitness", "General Fitness"],
  ["endurance", "Endurance"],
  ["other", "Other"],
];

const selectClass = `
  w-full min-h-13 rounded-sharp
  border border-border bg-secondary
  px-4 py-3 text-base text-heading
  outline-none focus:border-accent
`;

const MemberForm = ({
  member,
  onSubmit,
  onCancel,
  isSaving = false,
}) => {
  const isEditing = Boolean(member);

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: member?.name ?? "",
    phone: member?.phone ?? "",
    gender: member?.gender ?? "unspecified",
    dateOfBirth: member?.dateOfBirth?.slice(0, 10) ?? "",
    address: member?.address ?? "",
    height: member?.height ?? "",
    weight: member?.weight ?? "",
    fitnessGoal: member?.fitnessGoal ?? "unspecified",
    joiningDate: member?.joiningDate?.slice(0, 10) ?? "",
    emergencyName: member?.emergencyContact?.name ?? "",
    emergencyPhone: member?.emergencyContact?.phone ?? "",
    emergencyRelation: member?.emergencyContact?.relation ?? "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    const cleanValue =
      name === "phone" || name === "emergencyPhone"
        ? value.replace(/\D/g, "").slice(0, 10)
        : value;

    setForm((previous) => ({
      ...previous,
      [name]: cleanValue,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSaving) return;

    if (form.name.trim().length < 2) {
      setError("Enter a valid full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    if (
      form.emergencyPhone &&
      !/^[6-9]\d{9}$/.test(form.emergencyPhone)
    ) {
      setError("Enter a valid emergency contact number.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      gender: form.gender,
      dateOfBirth: form.dateOfBirth || null,
      address: form.address.trim(),

      height:
        form.height === "" ? null : Number(form.height),

      weight:
        form.weight === "" ? null : Number(form.weight),

      fitnessGoal: form.fitnessGoal,
      joiningDate: form.joiningDate || null,

      emergencyContact: {
        name: form.emergencyName.trim(),
        phone: form.emergencyPhone,
        relation: form.emergencyRelation.trim(),
      },
    };

    // Backend does not allow changing an existing phone
    if (!isEditing) {
      payload.phone = form.phone;
    }

    await onSubmit(payload);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl sm:text-2xl">
          {isEditing ? "Edit Member" : "Add Member"}
        </h2>

        <button
          type="button"
          aria-label="Close member form"
          onClick={onCancel}
          disabled={isSaving}
          className="flex h-11 w-11 items-center justify-center text-muted hover:text-heading"
        >
          <X size={22} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5">
        <fieldset disabled={isSaving} className="space-y-6">

          {/* Account information */}

          <section>
            <h3 className="mb-4 text-xs tracking-widest text-accent">
              Account Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                minLength={2}
                maxLength={60}
                required
              />

              <Input
                label="Mobile Number"
                name="phone"
                type="tel"
                inputMode="numeric"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
                disabled={isEditing || isSaving}
                helperText={
                  isEditing
                    ? "Changing a mobile number requires verification."
                    : undefined
                }
                required
              />
            </div>
          </section>

          {/* Personal information */}

          <section className="border-t border-border pt-5">
            <h3 className="mb-4 text-xs tracking-widest text-accent">
              Personal Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Gender

                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={`mt-2 ${selectClass}`}
                >
                  <option value="unspecified">Unspecified</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </label>

              <Input
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
                max={new Date().toISOString().slice(0, 10)}
              />

              <Input
                label="Joining Date"
                name="joiningDate"
                type="date"
                value={form.joiningDate}
                onChange={handleChange}
              />

              <label className="block text-sm font-semibold sm:col-span-2">
                Address

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows={3}
                  maxLength={300}
                  className={`mt-2 resize-y ${selectClass}`}
                />
              </label>
            </div>
          </section>

          {/* Fitness information */}

          <section className="border-t border-border pt-5">
            <h3 className="mb-4 text-xs tracking-widest text-accent">
              Fitness Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Height (cm)"
                name="height"
                type="number"
                min={30}
                max={300}
                step="0.1"
                value={form.height}
                onChange={handleChange}
              />

              <Input
                label="Weight (kg)"
                name="weight"
                type="number"
                min={5}
                max={700}
                step="0.1"
                value={form.weight}
                onChange={handleChange}
              />

              <label className="block text-sm font-semibold sm:col-span-2">
                Fitness Goal

                <select
                  name="fitnessGoal"
                  value={form.fitnessGoal}
                  onChange={handleChange}
                  className={`mt-2 ${selectClass}`}
                >
                  {fitnessGoals.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* Emergency contact */}

          <section className="border-t border-border pt-5">
            <h3 className="mb-4 text-xs tracking-widest text-accent">
              Emergency Contact
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Contact Name"
                name="emergencyName"
                value={form.emergencyName}
                maxLength={60}
                onChange={handleChange}
              />

              <Input
                label="Contact Number"
                name="emergencyPhone"
                type="tel"
                inputMode="numeric"
                value={form.emergencyPhone}
                maxLength={10}
                onChange={handleChange}
              />

              <Input
                label="Relationship"
                name="emergencyRelation"
                value={form.emergencyRelation}
                maxLength={40}
                onChange={handleChange}
              />
            </div>
          </section>
        </fieldset>

        {error && (
          <p
            role="alert"
            className="mt-4 text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            disabled={isSaving}
            onClick={onCancel}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            leftIcon={Save}
            isLoading={isSaving}
            loadingText="Saving..."
          >
            {isEditing ? "Save Changes" : "Create Member"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default MemberForm;

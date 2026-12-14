import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Save, X } from "lucide-react";
import Input from "../ui/Input";
import Button from "../ui/Button";

const fitnessGoals = [
  "unspecified",
  "weight-loss",
  "muscle-gain",
  "strength",
  "general-fitness",
  "endurance",
  "other",
];
const genders = ["unspecified", "male", "female", "other"];
const selectClass = `w-full min-h-13 rounded-sharp border border-border bg-secondary px-4 py-3 text-base text-heading outline-none focus:border-accent`;

const MemberForm = ({ member, onSubmit, onCancel, isSaving = false }) => {
  const { t } = useTranslation();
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
    setForm((previous) => ({ ...previous, [name]: cleanValue }));
    setError("");
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving) return;
    if (form.name.trim().length < 2) {
      setError("members.invalidName");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("auth.invalidPhone");
      return;
    }
    if (form.emergencyPhone && !/^[6-9]\d{9}$/.test(form.emergencyPhone)) {
      setError("members.invalidEmergency");
      return;
    }
    const payload = {
      name: form.name.trim(),
      gender: form.gender,
      dateOfBirth: form.dateOfBirth || null,
      address: form.address.trim(),
      height: form.height === "" ? null : Number(form.height),
      weight: form.weight === "" ? null : Number(form.weight),
      fitnessGoal: form.fitnessGoal,
      joiningDate: form.joiningDate || null,
      emergencyContact: {
        name: form.emergencyName.trim(),
        phone: form.emergencyPhone,
        relation: form.emergencyRelation.trim(),
      },
    };
    if (!isEditing) payload.phone = form.phone;
    await onSubmit(payload);
  };
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl sm:text-2xl">
          {t(isEditing ? "members.editMember" : "dashboard.addMember")}
        </h2>
        <button
          type="button"
          aria-label={t("members.closeForm")}
          onClick={onCancel}
          disabled={isSaving}
          className="flex h-11 w-11 items-center justify-center text-muted hover:text-heading"
        >
          <X size={22} />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="mt-5">
        <fieldset disabled={isSaving} className="space-y-6">
          <section>
            <h3 className="mb-4 text-xs tracking-widest text-accent">
              {t("members.accountInfo")}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t("authPages.fullName")}
                name="name"
                value={form.name}
                onChange={handleChange}
                minLength={2}
                maxLength={60}
                required
              />
              <Input
                label={t("auth.mobileNumber")}
                name="phone"
                type="tel"
                inputMode="numeric"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
                disabled={isEditing || isSaving}
                helperText={
                  isEditing ? t("members.phoneVerification") : undefined
                }
                required
              />
            </div>
          </section>
          <section className="border-t border-border pt-5">
            <h3 className="mb-4 text-xs tracking-widest text-accent">
              {t("members.personalInfo")}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                {t("members.gender")}
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={`mt-2 ${selectClass}`}
                >
                  {genders.map((value) => (
                    <option key={value} value={value}>
                      {t(`memberGender.${value}`)}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label={t("members.dob")}
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
                max={new Date().toISOString().slice(0, 10)}
              />
              <Input
                label={t("members.joiningDate")}
                name="joiningDate"
                type="date"
                value={form.joiningDate}
                onChange={handleChange}
              />
              <label className="block text-sm font-semibold sm:col-span-2">
                {t("members.address")}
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
          <section className="border-t border-border pt-5">
            <h3 className="mb-4 text-xs tracking-widest text-accent">
              {t("members.fitnessInfo")}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t("members.heightCm")}
                name="height"
                type="number"
                min={30}
                max={300}
                step="0.1"
                value={form.height}
                onChange={handleChange}
              />
              <Input
                label={t("members.weightKg")}
                name="weight"
                type="number"
                min={5}
                max={700}
                step="0.1"
                value={form.weight}
                onChange={handleChange}
              />
              <label className="block text-sm font-semibold sm:col-span-2">
                {t("members.fitnessGoal")}
                <select
                  name="fitnessGoal"
                  value={form.fitnessGoal}
                  onChange={handleChange}
                  className={`mt-2 ${selectClass}`}
                >
                  {fitnessGoals.map((value) => (
                    <option key={value} value={value}>
                      {t(`fitnessGoals.${value}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
          <section className="border-t border-border pt-5">
            <h3 className="mb-4 text-xs tracking-widest text-accent">
              {t("members.emergencyContact")}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t("members.contactName")}
                name="emergencyName"
                value={form.emergencyName}
                maxLength={60}
                onChange={handleChange}
              />
              <Input
                label={t("members.contactNumber")}
                name="emergencyPhone"
                type="tel"
                inputMode="numeric"
                value={form.emergencyPhone}
                maxLength={10}
                onChange={handleChange}
              />
              <Input
                label={t("members.relationship")}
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
            {t(error)}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button variant="secondary" disabled={isSaving} onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            leftIcon={Save}
            isLoading={isSaving}
            loadingText={t("members.saving")}
          >
            {t(isEditing ? "common.saveChanges" : "members.createMember")}
          </Button>
        </div>
      </form>
    </div>
  );
};
export default MemberForm;

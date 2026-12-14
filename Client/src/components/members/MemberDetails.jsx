import { X, Pencil, UserRound, UserCheck, UserX } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";

const formatDate = (value, locale) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return null;
  return new Date(value).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};
const Detail = ({ label, value }) => {
  const { t } = useTranslation();
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 wrap-break-word text-sm font-semibold">
        {value ?? t("members.notProvided")}
      </p>
    </div>
  );
};
const MemberDetails = ({
  member,
  isOwner,
  isSaving,
  onClose,
  onEdit,
  onStatusChange,
}) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  if (!member) return null;
  const number = (value) => new Intl.NumberFormat(locale).format(value);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl">{t("members.profile")}</h2>
        <button
          type="button"
          aria-label={t("members.closeDetails")}
          onClick={onClose}
          disabled={isSaving}
          className="flex h-11 w-11 items-center justify-center text-muted"
        >
          <X size={22} />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-4 rounded-sharp border border-border bg-primary p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-accent/10 text-accent">
          <UserRound size={32} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="wrap-break-word text-lg">{member.name}</h3>
          <p className="mt-1 text-sm text-muted">+91 {member.phone}</p>
          <p className="mt-1 text-xs text-muted">
            {member.memberCode ?? t("members.codeNotAssigned")}
          </p>
        </div>
        <span
          className={`text-xs font-semibold ${member.isActive ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}
        >
          {t(
            member.isActive
              ? "members.activeAccount"
              : "members.inactiveAccount",
          )}
        </span>
      </div>
      <section>
        <h3 className="mb-4 text-sm tracking-widest text-accent">
          {t("members.personalDetails")}
        </h3>
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
          <Detail
            label={t("members.gender")}
            value={
              member.gender
                ? t(`memberGender.${member.gender}`, {
                    defaultValue: member.gender,
                  })
                : null
            }
          />
          <Detail
            label={t("members.dob")}
            value={formatDate(member.dateOfBirth, locale)}
          />
          <Detail
            label={t("members.joiningDate")}
            value={formatDate(member.joiningDate, locale)}
          />
          <Detail
            label={t("members.registeredOn")}
            value={formatDate(member.registeredAt, locale)}
          />
          <Detail
            label={t("members.lastLogin")}
            value={formatDate(member.lastLoginAt, locale)}
          />
          <Detail label={t("members.address")} value={member.address || null} />
        </div>
      </section>
      <section className="border-t border-border pt-5">
        <h3 className="mb-4 text-sm tracking-widest text-accent">
          {t("members.fitnessDetails")}
        </h3>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          <Detail
            label={t("members.height")}
            value={
              member.height != null
                ? t("members.cmValue", { value: number(member.height) })
                : null
            }
          />
          <Detail
            label={t("members.weight")}
            value={
              member.weight != null
                ? t("members.kgValue", { value: number(member.weight) })
                : null
            }
          />
          <Detail
            label={t("members.fitnessGoal")}
            value={
              member.fitnessGoal
                ? t(`fitnessGoals.${member.fitnessGoal}`, {
                    defaultValue: member.fitnessGoal.replaceAll("-", " "),
                  })
                : null
            }
          />
        </div>
      </section>
      <section className="border-t border-border pt-5">
        <h3 className="mb-4 text-sm tracking-widest text-accent">
          {t("members.emergencyContact")}
        </h3>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          <Detail
            label={t("members.name")}
            value={member.emergencyContact?.name || null}
          />
          <Detail
            label={t("members.phone")}
            value={member.emergencyContact?.phone || null}
          />
          <Detail
            label={t("members.relationship")}
            value={member.emergencyContact?.relation || null}
          />
        </div>
      </section>
      <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row">
        <Button
          leftIcon={Pencil}
          variant="outline"
          disabled={isSaving}
          onClick={onEdit}
        >
          {t("members.editProfile")}
        </Button>
        {isOwner && (
          <Button
            variant={member.isActive ? "danger" : "secondary"}
            leftIcon={member.isActive ? UserX : UserCheck}
            isLoading={isSaving}
            loadingText={t("members.updating")}
            onClick={() => onStatusChange(member)}
          >
            {t(
              member.isActive
                ? "members.deactivateAccount"
                : "members.activateAccount",
            )}
          </Button>
        )}
      </div>
    </div>
  );
};
export default MemberDetails;

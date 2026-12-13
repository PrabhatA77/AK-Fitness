
import {
  X,
  Pencil,
  UserRound,
  UserCheck,
  UserX,
} from "lucide-react";

import Button from "../ui/Button";

const formatDate = (value) => {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not provided";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

const Detail = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-xs text-muted">{label}</p>

    <p className="mt-1 wrap-break-word text-sm font-semibold">
      {value ?? "Not provided"}
    </p>
  </div>
);

const MemberDetails = ({
  member,
  isOwner,
  isSaving,
  onClose,
  onEdit,
  onStatusChange,
}) => {
  if (!member) return null;

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl">
          Member Profile
        </h2>

        <button
          type="button"
          aria-label="Close member details"
          onClick={onClose}
          disabled={isSaving}
          className="flex h-11 w-11 items-center justify-center text-muted"
        >
          <X size={22} />
        </button>
      </div>

      {/* Member identity */}

      <div className="flex flex-wrap items-center gap-4 rounded-sharp border border-border bg-primary p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-accent/10 text-accent">
          <UserRound size={32} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="wrap-break-word text-lg">
            {member.name}
          </h3>

          <p className="mt-1 text-sm text-muted">
            +91 {member.phone}
          </p>

          <p className="mt-1 text-xs text-muted">
            {member.memberCode ?? "Member code not assigned"}
          </p>
        </div>

        <span
          className={`text-xs font-semibold ${
            member.isActive
              ? "text-green-700 dark:text-green-400"
              : "text-red-700 dark:text-red-400"
          }`}
        >
          {member.isActive ? "Active Account" : "Inactive Account"}
        </span>
      </div>

      {/* Personal details */}

      <section>
        <h3 className="mb-4 text-sm tracking-widest text-accent">
          Personal Details
        </h3>

        <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
          <Detail
            label="Gender"
            value={member.gender}
          />

          <Detail
            label="Date of Birth"
            value={formatDate(member.dateOfBirth)}
          />

          <Detail
            label="Joining Date"
            value={formatDate(member.joiningDate)}
          />

          <Detail
            label="Registered On"
            value={formatDate(member.registeredAt)}
          />

          <Detail
            label="Last Login"
            value={formatDate(member.lastLoginAt)}
          />

          <Detail
            label="Address"
            value={member.address || "Not provided"}
          />
        </div>
      </section>

      {/* Fitness details */}

      <section className="border-t border-border pt-5">
        <h3 className="mb-4 text-sm tracking-widest text-accent">
          Fitness Details
        </h3>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          <Detail
            label="Height"
            value={
              member.height != null
                ? `${member.height} cm`
                : null
            }
          />

          <Detail
            label="Weight"
            value={
              member.weight != null
                ? `${member.weight} kg`
                : null
            }
          />

          <Detail
            label="Fitness Goal"
            value={member.fitnessGoal?.replaceAll("-", " ")}
          />
        </div>
      </section>

      {/* Emergency contact */}

      <section className="border-t border-border pt-5">
        <h3 className="mb-4 text-sm tracking-widest text-accent">
          Emergency Contact
        </h3>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          <Detail
            label="Name"
            value={member.emergencyContact?.name || null}
          />

          <Detail
            label="Phone"
            value={member.emergencyContact?.phone || null}
          />

          <Detail
            label="Relationship"
            value={member.emergencyContact?.relation || null}
          />
        </div>
      </section>

      {/* Actions */}

      <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row">
        <Button
          leftIcon={Pencil}
          variant="outline"
          disabled={isSaving}
          onClick={onEdit}
        >
          Edit Profile
        </Button>

        {isOwner && (
          <Button
            variant={member.isActive ? "danger" : "secondary"}
            leftIcon={member.isActive ? UserX : UserCheck}
            isLoading={isSaving}
            loadingText="Updating..."
            onClick={() => onStatusChange(member)}
          >
            {member.isActive
              ? "Deactivate Account"
              : "Activate Account"}
          </Button>
        )}
      </div>
    </div>
  );
};

export default MemberDetails;

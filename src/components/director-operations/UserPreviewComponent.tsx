import React from "react";
import type { UserPreviewResponse } from "../../types/api-response/TypeApiResponse";

interface Props {
  user: UserPreviewResponse;
}

/* ----------------------------- UI HELPERS ----------------------------- */

const Badge = ({
  label,
  variant = "default",
}: {
  label: string;
  variant?: "default" | "success" | "warning" | "danger";
}) => {
  const styles = {
    default: "bg-sky-50 text-sky-600",
    success: "bg-emerald-50 text-emerald-600",
    warning: "bg-amber-50 text-amber-600",
    danger: "bg-rose-100 text-rose-600",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${styles[variant]}`}
    >
      {label}
    </span>
  );
};

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-xs text-gray-500">{label}</span>
    <span className="text-sm font-medium text-gray-900">{value}</span>
  </div>
);

const ExpandableSection = ({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div className="rounded-3xl bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-6 py-5"
      >
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <span className="text-2xl text-gray-700 cursor-pointer">
          {open ? "−" : "+"}
        </span>
      </button>

      {open && <div className="px-6 pb-6">{children}</div>}
    </div>
  );
};

/* ----------------------------- MAIN VIEW ----------------------------- */

const UserPreview: React.FC<Props> = ({ user }) => {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* ===================== HEADER ===================== */}
      <div className="flex items-center gap-5 rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-sky-100 text-xl font-semibold text-sky-600">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.fullName}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            user.fullName.charAt(0)
          )}
        </div>

        <div className="flex-1">
          <h2 className="text-xl font-semibold text-gray-900">
            {user.fullName}
          </h2>
          <p className="text-sm text-gray-500">@{user.userName}</p>

          <div className="mt-2 flex flex-wrap gap-2">
            <Badge label={user.role} />
            <Badge
              label={
                user.isEmailVerified ? "Email Verified" : "Email Not Verified"
              }
              variant={user.isEmailVerified ? "success" : "warning"}
            />
            <Badge
              label={
                user.phoneVerified ? "Phone Verified" : "Phone Not Verified"
              }
              variant={user.phoneVerified ? "success" : "warning"}
            />
          </div>
        </div>
      </div>

      {/* ===================== CONTACT & ADDRESS ===================== */}
      <div className="grid grid-cols-1 gap-6 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2">
        <InfoItem label="Email" value={user.emailId} />
        <InfoItem label="Phone" value={user.phoneNumber ?? "—"} />
        <InfoItem label="Address" value={user.address ?? "—"} />
        <InfoItem label="Pin Code" value={user.pinCode ?? "—"} />
        <InfoItem label="City" value={user.city ?? "—"} />
        <InfoItem label="State" value={user.state ?? "—"} />
        <InfoItem label="Country" value={user.country ?? "—"} />
        <InfoItem
          label="Joined On"
          value={new Date(user.createdAt).toLocaleDateString()}
        />
      </div>

      {/* ===================== ACCOUNT STATUS HISTORY ===================== */}
      <ExpandableSection title="Costing Approval History" defaultOpen>
        {user.approvalDecisions.length === 0 ? (
          <p className="text-sm text-gray-500">No approval history found.</p>
        ) : (
          <div className="space-y-4">
            {user.approvalDecisions.map((decision) => (
              <div
                key={decision.id}
                className="flex items-start justify-between border-b border-gray-400
                 pb-3 last:border-0"
              >
                <div>
                  <Badge
                    label={
                      !decision.rejectionMessage
                        ? `(${decision.costingId}) - Costing Sheet Was Approved!`
                        : `Rejection Message - ${decision.rejectionMessage}`
                    }
                    variant={
                      decision.approvalStatus === "APPROVED"
                        ? "success"
                        : "danger"
                    }
                  />
                  <p className="mt-1 text-sm text-gray-800">
                    Responded by {decision.doneBy?.fullName}
                  </p>
                </div>

                <span className="text-xs text-gray-600">
                  {new Date(decision.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </ExpandableSection>

      {/* ===================== NOTIFICATIONS ===================== */}
      <ExpandableSection title="Notifications">
        {user.notifications.length === 0 ? (
          <p className="text-sm text-gray-500">No notifications available.</p>
        ) : (
          <ol className="relative border-l border-gray-200">
            {user.notifications.map((n) => (
              <li key={n.id} className="ml-6 mb-6">
                <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                  🔔
                </span>
                <p className="text-sm font-medium text-gray-900">
                  {n.itemName}
                </p>
                <p className="text-xs text-gray-500">{n.message}</p>
                <time className="text-xs text-gray-400">
                  {new Date(n.createdAt).toLocaleString()}
                </time>
              </li>
            ))}
          </ol>
        )}
      </ExpandableSection>

      {/* ===================== RELATIONS SUMMARY ===================== */}
      <div className="grid grid-cols-1 gap-4 rounded-3xl bg-white p-6 shadow-sm sm:grid-cols-4">
        <InfoItem label="Costings" value={String(user.costings.length)} />
        <InfoItem
          label="Approvals"
          value={String(user.approvalDecisions.length)}
        />
        <InfoItem
          label="Vendor Productions"
          value={String(user.vendorProdRef.length)}
        />
        <InfoItem
          label="Notifications"
          value={String(user.notifications.length)}
        />
      </div>

      {/* ===================== SYSTEM METADATA ===================== */}
      <div className="rounded-3xl bg-gray-50 p-6">
        <h4 className="mb-4 text-sm font-semibold text-gray-700">
          System Metadata
        </h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoItem label="User ID" value={user.id} />
          <InfoItem
            label="Last Updated"
            value={new Date(user.updatedAt).toLocaleString()}
          />
        </div>
      </div>
    </div>
  );
};

export default UserPreview;

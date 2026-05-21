import { Link } from "react-router";

export function SettingCard({
  title,
  description,
  actionLabel,
  onClick,
  danger = false,
  redirectTo,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onClick: (() => void) | null;
  danger?: boolean;
  redirectTo: string | null;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="font-medium text-gray-800">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>

      {redirectTo === null && onClick ? (
        <button
          onClick={onClick}
          className={`mt-2 sm:mt-0 px-4 py-2 rounded-lg text-sm font-medium cursor-pointer
          ${
            danger
              ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {actionLabel}
        </button>
      ) : (
        <Link
          to={redirectTo as string}
          className={`mt-2 sm:mt-0 px-4 py-2 rounded-lg text-sm font-medium cursor-pointer
          ${
            danger
              ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

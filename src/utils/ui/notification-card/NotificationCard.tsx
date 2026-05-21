import React from "react";
import { Info, CheckCircle, AlertTriangle, XCircle } from "lucide-react";

type NotificationType = "INFO" | "SUCCESS" | "WARNING" | "ERROR";

interface NotificationProps {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string;
}

const typeConfig: Record<
  NotificationType,
  { color: string; icon: React.ReactNode }
> = {
  INFO: {
    color: "bg-blue-500",
    icon: <Info size={16} className="text-blue-500" />,
  },
  SUCCESS: {
    color: "bg-green-500",
    icon: <CheckCircle size={16} className="text-green-500" />,
  },
  WARNING: {
    color: "bg-yellow-500",
    icon: <AlertTriangle size={16} className="text-yellow-500" />,
  },
  ERROR: {
    color: "bg-rose-500",
    icon: <XCircle size={16} className="text-rose-500" />,
  },
};

const NotificationCard: React.FC<NotificationProps> = ({
  title,
  message,
  type,
  createdAt,
}) => {
  const { color, icon } = typeConfig[type];

  return (
    <li className="group flex gap-3 rounded-xl px-3 py-3 transition hover:bg-gray-50">
      {/* Left color dot */}
      <span
        className={`mt-2 h-2 w-2 rounded-full ${color} shrink-0`}
      />

      {/* Content */}
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-gray-900 leading-tight">
            {title}
          </h4>
          <span className="shrink-0">{icon}</span>
        </div>

        <p className="mt-0.5 text-sm text-gray-600 leading-snug">
          {message}
        </p>

        <span className="mt-1 block text-xs text-gray-400">
          {new Date(createdAt).toLocaleString()}
        </span>
      </div>
    </li>
  );
};

export default NotificationCard;

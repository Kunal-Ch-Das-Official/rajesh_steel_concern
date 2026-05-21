import { useState, useRef, useEffect, type FC } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MoreVertical, CalendarCog, Trash2, Edit3, Clock } from "lucide-react";
import { TbLocationCancel, TbReportSearch } from "react-icons/tb";
import { FaArrowCircleRight } from "react-icons/fa";
import { FaTruckFast } from "react-icons/fa6";
import type { TypeInspectionCallData } from "../../../types/api-response/TypeApiResponse";

// --- Types ---
interface ProductionRecord {
  id: string | number;
  requiredTimeline?: number | string;
  calculatedTimelineDate?: string;
}

interface Order {
  id: string | number;
  currentStatus: string;
  orderDeliveryStatus: string;
  inspectionAgency: string | null;
  productionRecord?: ProductionRecord | null;
  inspectionCall?: TypeInspectionCallData[];
}

interface OrderActionMenuCardProps {
  order: Order;
  handleOnClick: (id: string | number) => void;
}

const OrderActionMenuCard: FC<OrderActionMenuCardProps> = ({
  order,
  handleOnClick,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // --- 1. Basic Status Helpers ---
  const isCompleted = order.currentStatus === "COMPLETED";
  const isDelivered = order.orderDeliveryStatus === "DELIVERED";
  const isConsigneeOrNull =
    order.inspectionAgency === "Consignee" || order.inspectionAgency === null;

  // --- 2. Inspection Call Check ---
  const calls = order.inspectionCall || [];
  const latestCall = calls.length > 0 ? calls[calls.length - 1] : null;

  // A call is "Active" if it exists and has not been rejected
  const hasActiveCall = !!latestCall?.inspectionProcess?.some(
    (process) => !process.rejectionReason,
  );
  // --- 3. Timeline Alert Logic (Critical Deadline) ---
  let isInspectionDue = false;
  if (
    !isCompleted &&
    order.productionRecord?.calculatedTimelineDate &&
    !hasActiveCall
  ) {
    const timelineNum = Number(order.productionRecord.requiredTimeline);
    let executionBefore = timelineNum >= 45 ? 15 : timelineNum >= 25 ? 10 : 7;

    const deadline = new Date(order.productionRecord.calculatedTimelineDate);
    deadline.setDate(deadline.getDate() - executionBefore);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Due only if past deadline AND no active call exists
    if (today >= deadline) {
      isInspectionDue = true;
    }
  }

  // --- 4. Visibility Toggle for Inspection/Extension ---
  // Show only if (Completed OR Due) AND no active call is already in progress

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node))
        setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ... (ActionItem sub-component remains the same)
  const ActionItem = ({
    to,
    onClick,
    icon: Icon,
    label,
    variant = "default",
  }: any) => {
    const baseStyles =
      "flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-all duration-200 rounded-lg mx-1 my-0.5 group cursor-pointer";
    const variants: any = {
      default: "text-slate-600 hover:bg-slate-50 hover:text-indigo-600",
      danger: "text-slate-600 hover:bg-rose-50 hover:text-rose-600",
      success: "text-slate-600 hover:bg-emerald-50 hover:text-emerald-600",
      warning: "text-slate-600 hover:bg-amber-50 hover:text-amber-600",
      info: "text-slate-600 hover:bg-blue-50 hover:text-blue-600",
    };

    const content = (
      <>
        <div className="p-1.5 rounded-md group-hover:scale-110 transition-transform duration-200">
          <Icon size={18} />
        </div>
        <span className="flex-1">{label}</span>
      </>
    );

    return to ? (
      <Link
        to={to}
        className={`${baseStyles} ${variants[variant]}`}
        onClick={() => setIsOpen(false)}
      >
        {content}
      </Link>
    ) : (
      <button
        onClick={() => {
          onClick?.();
          setIsOpen(false);
        }}
        className={`${baseStyles} ${variants[variant]} w-[calc(100%-8px)] text-left`}
      >
        {content}
      </button>
    );
  };

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 rounded-xl transition-all duration-300 focus:outline-none cursor-pointer ${
          isOpen
            ? "bg-indigo-50 text-indigo-600 shadow-inner"
            : "hover:bg-slate-100 text-slate-500"
        }`}
      >
        <MoreVertical
          size={20}
          className={
            isOpen ? "rotate-90 transition-transform" : "transition-transform"
          }
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="
    
    fixed top-0 inset-x-4 bottom-6 z-100 w-auto 
    md:absolute md:inset-auto md:right-0 md:top-full md:mt-3 md:w-64
    origin-bottom md:origin-top-right rounded-2xl border border-slate-200 bg-white shadow-2xl p-1.5
  "
          >
            {/* --- SECTION 1: TOP PRIORITY (Production Complete) --- */}
            {isCompleted && !isDelivered && (
              <div className="mb-2 pb-2 border-b border-slate-100">
                <div className="px-3 py-1 text-[10px] font-bold text-indigo-500 uppercase tracking-tight">
                  Action Required
                </div>
                {isConsigneeOrNull ? (
                  <ActionItem
                    to={`/dispatch/${order.id}`}
                    icon={FaTruckFast}
                    label="Dispatch Now"
                    variant="warning"
                  />
                ) : (
                  // Only show if no active call exists
                  !hasActiveCall && (
                    <ActionItem
                      to={`/inspection-call/${order.id}`}
                      icon={TbReportSearch}
                      label="Inspection Call"
                      variant="info"
                    />
                  )
                )}
              </div>
            )}

            {/* --- SECTION 2: TIMELINE ALERT --- */}
            {isInspectionDue && (
              <div className="mb-2 pb-2 border-b border-slate-100">
                <div className="px-3 py-1 text-[10px] font-bold text-amber-600 uppercase tracking-tight">
                  Critical Deadline
                </div>
                <ActionItem
                  to={`/inspection-call/${order.id}`}
                  icon={Clock}
                  label="Due for Inspection"
                  variant="warning"
                />
              </div>
            )}

            <div
              className="px-3 py-2 text-[10px] font-bold
             text-slate-400 uppercase tracking-widest"
            >
              Management
            </div>

            {/* --- SECTION 3: STANDARD ACTIONS --- */}
            {/* Add logic here if you have a "Delivery Extension" action to hide as well */}
            {!isCompleted && (
              <>
                <ActionItem
                  to={`/update-purchase-order/${order.id}`}
                  icon={Edit3}
                  label="Edit Order"
                  variant="success"
                />
                {order.orderDeliveryStatus !== "DELIVERED" && (
                  <ActionItem
                    to="/"
                    icon={TbLocationCancel}
                    label="Cancel Order"
                    variant="danger"
                  />
                )}
                <ActionItem
                  onClick={() => handleOnClick(order.id)}
                  icon={Trash2}
                  label="Remove Record"
                  variant="danger"
                />
              </>
            )}

            <div className="my-1 border-t border-slate-100" />

            {/* --- SECTION 4: PRODUCTION RECORD --- */}
            {!isCompleted ? (
              <ActionItem
                to={`/production-record/${order.id}`}
                icon={CalendarCog}
                label="Schedule Production"
                variant="warning"
              />
            ) : order.productionRecord ? (
              <ActionItem
                to={`/preview-production-record/${order.productionRecord.id}`}
                icon={FaArrowCircleRight}
                label="View Production History"
                variant="success"
              />
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OrderActionMenuCard;

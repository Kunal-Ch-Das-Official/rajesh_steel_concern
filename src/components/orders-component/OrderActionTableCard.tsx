import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MoreVertical, CalendarCog, Trash2, FileText } from "lucide-react";
import { FaTruckFast } from "react-icons/fa6";
import { PiPhoneCallFill } from "react-icons/pi";
import { CgAlarm } from "react-icons/cg";
import { MdEditDocument } from "react-icons/md";
import { FaArrowCircleRight } from "react-icons/fa";

const OrderActionTableCard = ({ order, handleOnClick }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isProductionComplete = order.currentStatus === "COMPLETED";
  const isDelivered = order.orderDeliveryStatus === "DELIVERED";
  const isConsigneeOrNull =
    !order.inspectionAgency || order.inspectionAgency === "Consignee";

  const timeline = order.deliveryTimelineDetails || [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingDeliveries = timeline.filter(
    (t: any) => new Date(t.deliveryDate) >= today,
  );
  const isOverdue = upcomingDeliveries.length === 0 && !isDelivered;
  const latestCall = order.inspectionCall?.[order.inspectionCall.length - 1];
  const hasActiveCall =
    latestCall && !latestCall?.inspectionProcess?.[0]?.rejectionReason;

  useEffect(() => {
    const clickOut = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        setIsOpen(false);
    };
    document.addEventListener("mousedown", clickOut);
    return () => document.removeEventListener("mousedown", clickOut);
  }, []);

  const ActionItem = ({
    to,
    onClick,
    icon: Icon,
    label,
    variant = "default",
  }: any) => {
    const variants: any = {
      default: "hover:bg-slate-50 text-slate-600",
      danger: "hover:bg-rose-50 text-rose-600",
      warning: "hover:bg-amber-50 text-amber-600",
      info: "hover:bg-blue-50 text-indigo-600",
    };

    const baseClass = `flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${variants[variant]}`;

    return to ? (
      <Link to={to} className={baseClass} onClick={() => setIsOpen(false)}>
        <Icon size={18} /> {label}
      </Link>
    ) : (
      <button
        onClick={() => {
          onClick();
          setIsOpen(false);
        }}
        className={`${baseClass} w-full text-left cursor-pointer`}
      >
        <Icon size={18} /> {label}
      </button>
    );
  };

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 rounded-full transition-all ${
          isOpen
            ? "bg-slate-200 text-slate-900 shadow-inner"
            : "text-slate-500 hover:bg-slate-100"
        }`}
      >
        <MoreVertical size={18} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            // Changed "bottom-full" to "top-full" to prevent being hidden by table headers
            // Added high z-50 to stay above progress bars
            className="absolute right-0 top-full mt-2 w-52 md:w-60 bg-white rounded-xl shadow-2xl border border-slate-200 p-1.5 z-100 origin-top-right"
          >
            <ActionItem
              to={`/preview-purchase-order/${order.id}`}
              icon={FileText}
              label="Preview PO"
            />

            {isProductionComplete && isConsigneeOrNull && !isDelivered && (
              <ActionItem
                to={`/dispatch-order/${order.id}`}
                icon={FaTruckFast}
                label="Dispatch"
                variant="warning"
              />
            )}

            {!hasActiveCall &&
              (isProductionComplete || isOverdue) &&
              !isDelivered && (
                <>
                  <ActionItem
                    to={`/inspection-call/${order.id}`}
                    icon={PiPhoneCallFill}
                    label="Inspection Call"
                    variant="info"
                  />
                  <ActionItem
                    to={`/request-extension/${order.id}`}
                    icon={CgAlarm}
                    label="Req. Extension"
                    variant="danger"
                  />
                </>
              )}

            <div className="h-px bg-slate-100 my-1" />

            {!isProductionComplete && (
              <>
                <ActionItem
                  to={`/update-purchase-order/${order.id}`}
                  icon={MdEditDocument}
                  label="Edit Order"
                />
                <ActionItem
                  onClick={() => handleOnClick(order.id)}
                  icon={Trash2}
                  label="Delete"
                  variant="danger"
                />
              </>
            )}

            {!order.productionRecord ? (
              <ActionItem
                to={`/production-record/${order.id}`}
                icon={CalendarCog}
                label="Plan Production"
                variant="warning"
              />
            ) : (
              <ActionItem
                to={`/preview-production-record/${order.productionRecord.id}`}
                icon={FaArrowCircleRight}
                label="View Record"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OrderActionTableCard;

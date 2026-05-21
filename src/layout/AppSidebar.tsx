import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import rscLogoLight from "../assets/icons/rsc-full-logo-light.png";
import rscLogo from "../assets/icons/rajesh_steel_logo_clean.png";
import { useLayoutStore } from "../../store/useLayoutStore";

// Icons
import { RxDashboard } from "react-icons/rx";
import { IoIosArrowDown, IoIosLock } from "react-icons/io"; // Added Lock Icon
import { GrUserAdmin, GrUserWorker } from "react-icons/gr";
import { LuCircleUserRound } from "react-icons/lu";
import { TbBuildingFactory } from "react-icons/tb";
import { CgFileDocument } from "react-icons/cg";
import { FaRegNewspaper } from "react-icons/fa6";
import { VscBook } from "react-icons/vsc";
import { MdPrecisionManufacturing } from "react-icons/md";
import { Recycle } from "lucide-react";
import { RiLuggageCartLine } from "react-icons/ri";
import { useAuthStore } from "../../store/useAuthStore";

// Role Definitions
type Role =
  | "DIRECTOR"
  | "EMPLOYEE"
  | "VENDOR"
  | "USER"
  | "HUMAN_RESOURCE"
  | string;

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  allowedRoles: Role[]; // Required roles for the main item
  subItems?: { name: string; path: string; allowedRoles: Role[] }[];
};

type NavSection = {
  groupName: string;
  items: NavItem[];
  accentColor: string;
};

// Define all-access for Directors
const ALL_ROLES: Role[] = [
  "DIRECTOR",
  "EMPLOYEE",
  "VENDOR",
  "USER",
  "HUMAN_RESOURCE",
];
const STAFF_ROLES: Role[] = ["DIRECTOR", "EMPLOYEE"];

const navigationSchema: NavSection[] = [
  {
    groupName: "Executive Overview",
    accentColor: "blue",
    items: [
      {
        icon: <RxDashboard />,
        name: "Command Center",
        allowedRoles: STAFF_ROLES,
        subItems: [
          {
            name: "Workforce Analytics",
            path: "/work-force-analytics",
            allowedRoles: STAFF_ROLES,
          },
          {
            name: "Order Analytics",
            path: "/purchase-order-analytics",
            allowedRoles: STAFF_ROLES,
          },
        ],
      },
      {
        icon: <LuCircleUserRound />,
        name: "User Profile",
        path: "/profile",
        allowedRoles: ALL_ROLES, // Everyone has a profile
      },
      {
        name: "Administrative Ops",
        icon: <GrUserAdmin />,
        allowedRoles: ["DIRECTOR"], // Only Director
        subItems: [
          {
            name: "Account Verification",
            path: "/update-user-account-status",
            allowedRoles: ["DIRECTOR"],
          },
          {
            name: "Costing Approvals",
            path: "/approve-costing",
            allowedRoles: ["DIRECTOR"],
          },
        ],
      },
    ],
  },
  {
    groupName: "Inventory & Assets",
    accentColor: "emerald",
    items: [
      {
        name: "Product Portfolio",
        icon: <VscBook />,
        allowedRoles: STAFF_ROLES,
        subItems: [
          {
            name: "Inventory Catalogue ",
            path: "/manage-product-catalogue",
            allowedRoles: STAFF_ROLES,
          },
          {
            name: "Item Registration",
            path: "/add-product-catalogue",
            allowedRoles: STAFF_ROLES,
          },
        ],
      },
      {
        name: "Material Logistics",
        icon: <RiLuggageCartLine />,
        allowedRoles: STAFF_ROLES,
        subItems: [
          {
            name: "Procurement List",
            path: "/list-new-raw-material",
            allowedRoles: STAFF_ROLES,
          },
          {
            name: "Stock Management",
            path: "/manage-all-raw-materials",
            allowedRoles: STAFF_ROLES,
          },
        ],
      },
    ],
  },
  {
    groupName: "Commercial Operations",
    accentColor: "indigo",
    items: [
      {
        name: "Tender Management",
        icon: <CgFileDocument />,
        allowedRoles: STAFF_ROLES,
        subItems: [
          {
            name: "Tender Submission",
            path: "/upload-tender",
            allowedRoles: STAFF_ROLES,
          },
          {
            name: "Active Tenders",
            path: "/manage-tender",
            allowedRoles: STAFF_ROLES,
          },
        ],
      },
      {
        icon: <FaRegNewspaper />,
        name: "Purchase Ledgers",
        path: "/manage-purchase-orders",
        allowedRoles: STAFF_ROLES,
      },
    ],
  },
  {
    groupName: "Production Control",
    accentColor: "amber",
    items: [
      {
        name: "Manufacturing",
        icon: <TbBuildingFactory />,
        allowedRoles: ["DIRECTOR", "EMPLOYEE", "VENDOR"],
        subItems: [
          {
            name: "Operational Records",
            path: "/manage-production-records",
            allowedRoles: ["DIRECTOR", "EMPLOYEE"],
          },
          {
            name: "Production Console",
            path: "/manufacturing-dashboard",
            allowedRoles: ["DIRECTOR", "EMPLOYEE", "VENDOR"],
          },
        ],
      },
      {
        name: "Machinery Assets",
        icon: <MdPrecisionManufacturing />,
        allowedRoles: STAFF_ROLES,
        subItems: [
          {
            name: "Equipment Maintenance",
            path: "/manage-machines",
            allowedRoles: STAFF_ROLES,
          },
        ],
      },
    ],
  },
  {
    groupName: "Human Capital",
    accentColor: "rose",
    items: [
      {
        name: "Workforce Management",
        icon: <GrUserWorker />,
        allowedRoles: ["DIRECTOR", "HUMAN_RESOURCE"],
        subItems: [
          {
            name: "Personnel Directory",
            path: "/manage-labour",
            allowedRoles: ["DIRECTOR", "HUMAN_RESOURCE"],
          },
          {
            name: "Deployment Logs",
            path: "/labour-job-entry",
            allowedRoles: ["DIRECTOR", "HUMAN_RESOURCE"],
          },
        ],
      },
      {
        icon: <Recycle />,
        name: "Data Archive",
        path: "/recycle-bin",
        allowedRoles: ["DIRECTOR"],
      },
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { role } = useAuthStore();
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } =
    useLayoutStore();
  const location = useLocation();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  // Replace this with your actual role logic (e.g. const { role } = useAuth())
  const userRole: Role = role;

  const showText = isExpanded || isHovered || isMobileOpen;

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname],
  );

  const hasAccess = (allowed: Role[]) => allowed.includes(userRole);

  useEffect(() => {
    navigationSchema.forEach((section) => {
      section.items.forEach((item) => {
        item.subItems?.forEach((sub) => {
          if (isActive(sub.path)) setOpenSubmenu(item.name);
        });
      });
    });
  }, [location.pathname, isActive]);

  return (
    <aside
      className={`fixed mt-16 lg:mt-0 top-0 left-0 bg-white text-slate-900 border-r border-slate-200 z-50 transition-all duration-300 ease-in-out h-screen flex flex-col
      ${showText ? "w-[280px]" : "w-20"} 
      ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex items-center transition-all duration-300 ${showText ? "px-8" : "justify-center"}`}
      >
        <Link to="/" className="relative">
          <img
            src={showText ? rscLogoLight : rscLogo}
            alt="Logo"
            className={`transition-all duration-300 object-contain ${showText ? "h-9" : "h-10 w-10"}`}
          />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-10 px-3">
        {navigationSchema.map((section) => (
          <div key={section.groupName} className="mb-4">
            {showText ? (
              <h3 className="px-4 mb-3 text-[10px] font-bold uppercase tracking-[1.5px] text-slate-400">
                {section.groupName}
              </h3>
            ) : (
              <div className="flex justify-center mb-4">
                <div className="h-px w-8 bg-slate-100" />
              </div>
            )}

            <ul className="space-y-1.5">
              {section.items.map((nav) => {
                const isOpen = openSubmenu === nav.name;
                const activeMain = nav.path && isActive(nav.path);
                const isSubItemActive = nav.subItems?.some((sub) =>
                  isActive(sub.path),
                );
                const canAccessItem = hasAccess(nav.allowedRoles);

                const colors = {
                  blue: "text-blue-600 bg-blue-50/60 border-blue-100",
                  emerald:
                    "text-emerald-600 bg-emerald-50/60 border-emerald-100",
                  indigo: "text-indigo-600 bg-indigo-50/60 border-indigo-100",
                  amber: "text-amber-600 bg-amber-50/60 border-amber-100",
                  rose: "text-rose-600 bg-rose-50/60 border-rose-100",
                }[section.accentColor];

                const ItemWrapper = ({
                  children,
                }: {
                  children: React.ReactNode;
                }) => {
                  const commonClass = `w-full flex items-center rounded-xl transition-all duration-200 group relative
                    ${showText ? "px-4 py-2.5 gap-3" : "justify-center py-3 px-0"}
                    ${!canAccessItem ? "opacity-50 grayscale-[0.5] cursor-not-allowed bg-slate-50" : isOpen || activeMain ? `${colors} shadow-sm border` : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"}`;

                  if (nav.subItems) {
                    return (
                      <button
                        onClick={() =>
                          canAccessItem &&
                          setOpenSubmenu(isOpen ? null : nav.name)
                        }
                        className={commonClass}
                      >
                        {children}
                      </button>
                    );
                  }
                  return canAccessItem ? (
                    <Link to={nav.path || "#"} className={commonClass}>
                      {children}
                    </Link>
                  ) : (
                    <div className={commonClass}>{children}</div>
                  );
                };

                return (
                  <li key={nav.name} className="relative">
                    {!showText &&
                      canAccessItem &&
                      (activeMain || isSubItemActive) && (
                        <div
                          className={`absolute -left-3 top-2 bottom-2 w-1 rounded-r-full transition-all ${colors?.split(" ")[0].replace("text", "bg")}`}
                        />
                      )}

                    <ItemWrapper>
                      <span
                        className={`text-xl transition-all duration-300 ${isOpen || activeMain ? "scale-110" : "opacity-80 group-hover:opacity-100"}`}
                      >
                        {nav.icon}
                      </span>

                      {showText && (
                        <>
                          <span className="text-[13.5px] font-semibold flex-1 text-left tracking-tight">
                            {nav.name}
                          </span>
                          {!canAccessItem ? (
                            <IoIosLock className="text-slate-400" />
                          ) : nav.subItems ? (
                            <IoIosArrowDown
                              className={`text-[10px] transition-transform duration-300 ${isOpen ? "rotate-180" : "-rotate-90 opacity-40"}`}
                            />
                          ) : null}
                        </>
                      )}
                      {!showText && !canAccessItem && (
                        <div className="absolute top-1 right-1 bg-white rounded-full p-0.5 shadow-sm border border-slate-100">
                          <IoIosLock className="text-[10px] text-slate-500" />
                        </div>
                      )}
                    </ItemWrapper>

                    {nav.subItems && showText && isOpen && canAccessItem && (
                      <div className="overflow-hidden transition-all duration-300 ease-in-out bg-slate-50/50 mx-2 rounded-b-xl border-x border-b border-slate-100">
                        <ul className="py-1.5 ml-8 border-l border-slate-200">
                          {nav.subItems.map((sub) => {
                            const canAccessSub = hasAccess(sub.allowedRoles);
                            return (
                              <li key={sub.path}>
                                {canAccessSub ? (
                                  <Link
                                    to={sub.path}
                                    className={`flex items-center justify-between py-2 px-4 text-[12.5px] font-medium transition-all
                                      ${isActive(sub.path) ? "text-blue-600 font-bold" : "text-slate-500 hover:text-slate-900 hover:translate-x-1"}`}
                                  >
                                    {sub.name}
                                  </Link>
                                ) : (
                                  <div className="flex items-center justify-between py-2 px-4 text-[12.5px] font-medium text-slate-300 cursor-not-allowed">
                                    <span>{sub.name}</span>
                                    <IoIosLock className="text-[10px]" />
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default AppSidebar;

import React from "react";
import { Link, useNavigate } from "react-router-dom";

interface BreadcrumbProps {
  isHideStatic?: boolean;
  staticTitle?: string | null;
  pageTitle: string;
  pageDescription?: string;
  pageMeta: {
    pageName: string;
    pageUrl?: string; // ✅ optional now
  }[];
}

// Minimal Chevron Icon
const Chevron = () => (
  <svg
    className="stroke-slate-300 group-hover:stroke-slate-400 transition-colors"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9 18l6-6-6-6"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PrivateBreadCrumb: React.FC<BreadcrumbProps> = ({
  pageMeta,
  pageDescription,
  pageTitle,
  isHideStatic = false,
  staticTitle,
}) => {
  const navigate = useNavigate();
  const lastIndex = pageMeta.length - 1;

  return (
    <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-6">
      {/* Page Heading */}
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-slate-600">{pageTitle}</h2>
        {pageDescription && (
          <p className="text-xs md:text-sm text-slate-500 font-light max-w-2xl">
            {pageDescription}
          </p>
        )}
      </div>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center">
        <ol className="flex items-center whitespace-nowrap overflow-x-auto no-scrollbar py-1 text-xs md:text-sm font-medium">
          {/* Home */}
          {!isHideStatic && (
            <li className="flex items-center group">
              <Link
                to="/"
                className="text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Home
              </Link>
              <div className="mx-2">
                <Chevron />
              </div>
            </li>
          )}

          {/* Static Back */}
          {isHideStatic && staticTitle && (
            <li className="flex items-center group">
              <button
                onClick={() => navigate(-1)}
                className="text-slate-500 hover:text-indigo-600 transition-colors  cursor-pointer"
              >
                {staticTitle}
              </button>
              <div className="mx-2">
                <Chevron />
              </div>
            </li>
          )}

          {/* Dynamic Breadcrumbs */}
          {pageMeta.map((item, index) => {
            const isLast = index === lastIndex;

            return (
              <li
                key={`${item.pageName}-${index}`}
                className="flex items-center group"
              >
                {!isLast ? (
                  <>
                    {item.pageUrl ? (
                      <Link
                        to={item.pageUrl}
                        className="text-slate-500 hover:text-indigo-600 transition-colors"
                      >
                        {item.pageName}
                      </Link>
                    ) : (
                      <button
                        onClick={() => navigate(-1)}
                        className="text-slate-500 hover:text-indigo-600 transition-colors  cursor-pointer"
                      >
                        {item.pageName}
                      </button>
                    )}
                    <div className="mx-2">
                      <Chevron />
                    </div>
                  </>
                ) : (
                  <span className="text-slate-600 font-semibold">
                    {item.pageName}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Hide Scrollbar */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default PrivateBreadCrumb;

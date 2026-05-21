import React from "react";
import { FileText, ExternalLink, CheckCircle } from "lucide-react";
import type { TypeTenderCostingSheets } from "../../types/api-response/TypeApiResponse";
import { FcCancel } from "react-icons/fc";
import { Link } from "react-router";
import { GrUpdate } from "react-icons/gr";
import { MdFileOpen } from "react-icons/md";

interface Props {
  costingArray: TypeTenderCostingSheets[];
}

const CostingPdfCard: React.FC<Props> = ({ costingArray }) => {
  const visibleCostings = costingArray.filter((costing) =>
    costing.approvalDecision.some(
      (d) =>
        d.approvalStatus === "APPROVED" ||
        d.approvalStatus === "REJECTED"
    )
  );

  if (visibleCostings.length === 0) {
    return (
      <div className="text-center text-sm text-gray-500 py-10">
        No costing sheets available
      </div>
    );
  }

  return (
    <section className="space-y-4">
      {visibleCostings.map((costing) => {
        const rejectedReasons = costing.approvalDecision.filter(
          (d) => d.approvalStatus === "REJECTED" && d.rejectionMessage
        );

        return (
          <div
            key={costing.id}
            className="group rounded-2xl border border-blue-100
            bg-linear-to-br from-blue-50/60 to-green-50/60
            p-5 shadow-sm transition hover:shadow-lg"
          >
            {/* Header */}
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2">
                <h3 className="line-clamp-2 text-sm font-semibold text-slate-700">
                  {costing.costingFor}
                </h3>

                {/* Rejection Reasons */}
                {costing.isApproved === false &&
                  rejectedReasons.length > 0 && (
                    <div>
                      <span className="text-rose-600 text-xs font-semibold">
                        Rejection Reason:
                      </span>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        {rejectedReasons.map((item) => (
                          <li
                            key={item.id}
                            className="text-xs text-gray-700"
                          >
                            {item.rejectionMessage}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>

              {/* Status Badge */}
              {costing.isApproved ? (
                <span className="flex items-center gap-1 rounded-full
                bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                  <CheckCircle size={14} />
                  Approved
                </span>
              ) : costing.amendment ? (
                <span className="flex items-center gap-1 rounded-full
                bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">
                  <MdFileOpen size={14} />
                  Amendment
                </span>
              ) : (
                <span className="flex items-center gap-1 rounded-full
                bg-rose-100 px-2 py-1 text-xs font-medium text-rose-700">
                  <FcCancel size={14} />
                  Rejected
                </span>
              )}
            </div>

            {/* PDF Preview */}
            <div className="relative mb-4 overflow-hidden rounded-xl border bg-white">
              <iframe
                src={`${costing.costingSheet.accessUrl}#toolbar=0&navpanes=0`}
                title="Costing PDF"
                className="h-48 w-full"
                loading="lazy"
              />

              <div
                className="absolute inset-0 flex items-center justify-center
                gap-2 bg-black/0 transition group-hover:bg-black/30"
              >
                <a
                  href={costing.costingSheet.accessUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg bg-white
                  px-4 py-2 text-sm font-medium text-slate-700
                  opacity-0 shadow-md transition group-hover:opacity-100"
                >
                  <ExternalLink size={16} />
                  Open PDF
                </a>

                {costing.isApproved === false && (
                  <Link
                    to={`/update-costing-sheet/${costing.id}/${costing.tenderId}`}
                    className="flex items-center gap-2 rounded-lg
                    bg-amber-600 px-4 py-2 text-sm font-medium text-white
                    opacity-0 shadow-md transition group-hover:opacity-100"
                  >
                    <GrUpdate size={16} />
                    Update
                  </Link>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <FileText size={14} />
                Costing Sheet
              </span>
              <span>
                {new Date(costing.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default CostingPdfCard;

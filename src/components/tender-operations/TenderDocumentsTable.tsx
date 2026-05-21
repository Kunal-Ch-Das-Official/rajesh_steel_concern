import React from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableCell,
  TableBody,
} from "../../utils/ui/table";
import { BsTrash } from "react-icons/bs";
import { LuSquareArrowOutUpRight } from "react-icons/lu";
import { MdPictureAsPdf, MdTipsAndUpdates } from "react-icons/md";
import { type SetStateAction } from "react";
import Confirmation from "../../utils/ui/modals/Confirmation";
import type { TypeAllTenderDocument } from "../../types/component-types/TypeComponentProps";
import { FiFileText } from "react-icons/fi";
import { RiMoneyRupeeCircleLine } from "react-icons/ri";
import { Link } from "react-router";
import AdvanceLink from "../../utils/ui/links/AdvanceLink";
import { BiSolidPurchaseTag } from "react-icons/bi";

interface Props {
  documents: TypeAllTenderDocument[];
  setCurrentId: React.Dispatch<SetStateAction<string>>;
  onDelete: () => Promise<void>;
  isConfirmed: boolean;
  setIsConfirmed: React.Dispatch<SetStateAction<boolean>>;
}

const TenderDocumentsTable: React.FC<Props> = ({
  documents,
  setCurrentId,
  onDelete,
  isConfirmed,
  setIsConfirmed,
}) => {
  // Helper to determine status Badge
  const getStatus = (doc: TypeAllTenderDocument) => {
    if (doc.costings.length === 0)
      return {
        label: "N/A",
        class: "bg-gray-100 text-gray-600 border-gray-200",
      };

    const firstCosting = doc.costings[0];
    if (firstCosting.amendment)
      return {
        label: "Amendment",
        class: "bg-amber-50 text-amber-700 border-amber-100",
      };
    if (firstCosting.approvedBy === null && !firstCosting.isApproved)
      return {
        label: "Pending",
        class: "bg-blue-50 text-blue-700 border-blue-100",
      };
    if (!firstCosting.isApproved)
      return {
        label: "Rejected",
        class: "bg-rose-50 text-rose-700 border-rose-100",
      };
    return {
      label: "Approved",
      class: "bg-emerald-50 text-emerald-700 border-emerald-100",
    };
  };

  const ActionGroup = ({ doc }: { doc: TypeAllTenderDocument }) => (
    <div className="flex items-center gap-3">
      <button
        type="button"
        title="Remove document"
        disabled={doc.isRemoved}
        className="text-gray-400 hover:text-rose-600 disabled:opacity-30 transition-colors cursor-pointer"
        onClick={() => {
          setCurrentId(doc.id);
          setIsConfirmed(true);
        }}
      >
        <BsTrash className="size-4.5" />
      </button>

      <Link
        to={`/preview-tender/${doc.id}`}
        title="Open document"
        className="text-gray-400 hover:text-blue-600 transition-colors"
      >
        <LuSquareArrowOutUpRight className="size-4.5" />
      </Link>

      <AdvanceLink
        title={["Costing approved", "Create costing"]}
        isDisabled={doc.costings.length !== 0}
        url={`/create-new-costing/${doc.id}`}
        children={
          doc.costings.length > 0 ? (
            <MdTipsAndUpdates className="size-5 text-amber-500" />
          ) : (
            <RiMoneyRupeeCircleLine className="size-5 text-gray-400 hover:text-emerald-600" />
          )
        }
      />

      <AdvanceLink
        title={[
          `${doc.purchaseOrder !== null ? "Already exist" : "No costing"}`,
          "Purchase Order",
        ]}
        isDisabled={
          doc.costings.length === 0 ||
          doc.purchaseOrder !== null ||
          doc.costings.some((item) => !item.isApproved || item.amendment)
        }
        url={`/new-purchase-order/${doc.id}`}
        children={<BiSolidPurchaseTag className="size-5" />}
      />
    </div>
  );

  return (
    <>
      {isConfirmed && (
        <Confirmation
          popupTitle="Remove Tender Document?"
          popupDetails="This document will be removed from the tender list."
          mountUnmount
          setMountUnmount={() => setIsConfirmed(false)}
          confirmBtnColor="bg-rose-600 text-white rounded-lg px-4 py-2 text-sm font-medium"
          confirmBtnText="Remove"
          cancelBtnColor="text-gray-500 px-4 py-2 text-sm"
          cancelBtnText="Cancel"
          confirmHandler={onDelete}
        />
      )}

      {/* --- MOBILE CARDS --- */}
      <div className="md:hidden space-y-4">
        {documents.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-gray-100 text-center">
            <FiFileText className="size-10 mx-auto text-gray-200 mb-2" />
            <p className="text-gray-500 text-sm">No documents found</p>
          </div>
        ) : (
          documents.map((doc) => {
            const status = getStatus(doc);
            return (
              <div
                key={doc.id}
                className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4"
              >
                <div className="flex item-center gap-2">
                  <span className="text-xs flex items-center text-gray-600">
                    Tender No:
                  </span>
                  <p className="text-xs border w-[100px] min-w-[100px] max-w-full 
                   border-gray-300 rounded-md text-slate-600 text-center font-semibold bg-gray-100">
                    {doc.tenderNo ? doc.tenderNo : "NO REF"}
                  </p>
                </div>

                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-bold text-gray-800 leading-snug pr-4">
                    {doc.itemName}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold border
                       uppercase tracking-wider ${status.class}`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                  <div className="flex items-center gap-2">
                    <MdPictureAsPdf className="text-rose-500" size={16} />
                    <span className="font-medium">Tender PDF</span>
                  </div>
                  <span className="tabular-nums font-medium">
                    {new Date(doc.tenderDate).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex justify-end pt-2 border-t border-gray-50">
                  <ActionGroup doc={doc} />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* --- DESKTOP TABLE --- */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="max-w-full overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/50 border-b border-gray-100">
              <TableRow>
                <TableCell
                  isHeader
                  className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-tight text-start"
                >
                  Item Details
                </TableCell>
                <TableCell
                  isHeader
                  className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-tight text-start"
                >
                 Tender File
                </TableCell>
                <TableCell
                  isHeader
                  className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-tight text-center"
                >
                  Tender Date
                </TableCell>
                <TableCell
                  isHeader
                  className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-tight text-center"
                >
                  Costing Status
                </TableCell>
                <TableCell
                  isHeader
                  className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-tight text-right"
                >
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-50">
              {documents.map((doc) => {
                const status = getStatus(doc);
                return (
                  <TableRow
                    key={doc.id}
                    className="hover:bg-gray-50/40 transition-colors"
                  >
                    <TableCell className="px-6 py-5 max-w-[350px]">
                      <div className="flex items-start gap-3">
                        {/* Left-side visual accent */}
                        <div className="mt-1 shrink-0 size-1.5 rounded-full bg-slate-300 group-hover:bg-blue-500 transition-all duration-300" />

                        <div className="flex flex-col gap-0.5">
                          <p className="text-[10px] font-semibold uppercase text-green-600">
                            <span
                              className="text-gray-600 *:
                            "
                            >
                              TENDER NO:
                            </span>{" "}
                            {doc.tenderNo || "NO REF"}
                          </p>
                          <p
                            className="text-[14px] font-semibold text-slate-700 leading-snug line-clamp-2"
                            title={doc.itemName}
                          >
                            {doc.itemName}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <a
                        href={doc.tenderFile.accessUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        <MdPictureAsPdf className="size-4" />
                        PDF
                      </a>
                    </TableCell>

                    <TableCell className="px-6 py-4 text-xs text-gray-500 text-center font-medium tabular-nums">
                      {new Date(doc.tenderDate).toLocaleDateString()}
                    </TableCell>

                    <TableCell className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${status.class}`}
                      >
                        {status.label}
                      </span>
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <div className="flex justify-end">
                        <ActionGroup doc={doc} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
};

export default TenderDocumentsTable;

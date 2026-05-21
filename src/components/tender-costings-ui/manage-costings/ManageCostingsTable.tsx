import { BsTrash } from "react-icons/bs";
import { LuSquareArrowOutUpRight } from "react-icons/lu";
import { MdPictureAsPdf } from "react-icons/md";
import { type SetStateAction } from "react";
import { FiFileText } from "react-icons/fi";
import Confirmation from "../../../utils/ui/modals/Confirmation";
import { GrDocumentUpdate } from "react-icons/gr";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../../utils/ui/table";
import type { TypeTenderCostingSheets } from "../../../types/api-response/TypeApiResponse";
import UpdateCostingStatus from "../../director-operations/UpdateCostingStatus";

interface Props {
  allCostingData: TypeTenderCostingSheets[];
  setCurrentId: React.Dispatch<SetStateAction<string>>;
  onDelete: () => Promise<void>;
  isConfirmed: boolean;
  setIsConfirmed: React.Dispatch<SetStateAction<boolean>>;
  isStatusUpdateModalOpen: boolean;
  setIsStatusUpdateModalOpen: React.Dispatch<SetStateAction<boolean>>;
  handleUpdateCostingSheetStatus: (
    event: React.FormEvent<HTMLFormElement>,
  ) => Promise<void>;
  costingStatus: "APPROVED" | "REJECTED" | string;
  setCostingStatus: React.Dispatch<
    SetStateAction<"APPROVED" | "REJECTED" | string>
  >;
  serRejectionMessage: React.Dispatch<
    SetStateAction<string | "APPROVED" | "REJECTED">
  >;
}

const ManageCostingsTable: React.FC<Props> = ({
  allCostingData,
  setCurrentId,
  onDelete,
  isConfirmed,
  setIsConfirmed,
  isStatusUpdateModalOpen,
  setIsStatusUpdateModalOpen,
  handleUpdateCostingSheetStatus,
  costingStatus,
  setCostingStatus,
  serRejectionMessage,
}) => {
  // Helper to determine status style
  const getStatusDetails = (doc: TypeTenderCostingSheets) => {
    if (doc.approvedBy === null && doc.amendment !== true)
      return {
        label: "Pending",
        class: "bg-blue-50 text-blue-700 border-blue-100",
      };
    if (doc.amendment === true)
      return {
        label: "Amendment",
        class: "bg-amber-50 text-amber-700 border-amber-100",
      };
    if (doc.isApproved)
      return {
        label: "Approved",
        class: "bg-emerald-50 text-emerald-700 border-emerald-100",
      };
    return {
      label: "Rejected",
      class: "bg-rose-50 text-rose-700 border-rose-100",
    };
  };

  const ActionButtons = ({ doc }: { doc: TypeTenderCostingSheets }) => (
    <div className="flex items-center gap-4">
      <button
        type="button"
        title="Remove document"
        disabled={doc.isRemoved}
        className="cursor-pointer text-gray-400 hover:text-rose-600 disabled:opacity-20 transition-colors"
        onClick={() => {
          setCurrentId(doc.id);
          setIsConfirmed(true);
        }}
      >
        <BsTrash className="size-4.5" />
      </button>

      <a
        href={doc.costingSheet.accessUrl}
        target="_blank"
        rel="noopener noreferrer"
        title="View Sheet"
        className="text-gray-400 hover:text-blue-600 transition-colors"
      >
        <LuSquareArrowOutUpRight className="size-4.5" />
      </a>

      <button
        type="button"
        disabled={doc.approvedBy !== null}
        title="Update status"
        className="cursor-pointer text-gray-400 hover:text-emerald-600 disabled:opacity-20 transition-colors"
        onClick={() => {
          setCurrentId(doc.id);
          setIsStatusUpdateModalOpen(true);
        }}
      >
        <GrDocumentUpdate className="size-4" />
      </button>
    </div>
  );

  return (
    <>
      <UpdateCostingStatus
        handleSaveChanges={handleUpdateCostingSheetStatus}
        isOpen={isStatusUpdateModalOpen}
        closeModal={setIsStatusUpdateModalOpen}
        costingStatus={costingStatus}
        setCostingStatus={setCostingStatus}
        setRejectionMessage={serRejectionMessage}
      />

      {isConfirmed && (
        <Confirmation
          popupTitle="Remove This Costing?"
          popupDetails="This document will be removed from the tender list."
          mountUnmount
          setMountUnmount={() => setIsConfirmed(false)}
          confirmBtnColor="bg-rose-600 text-white rounded px-4 py-2 text-sm"
          confirmBtnText="Remove"
          cancelBtnColor="text-gray-500 text-sm px-4"
          cancelBtnText="Cancel"
          confirmHandler={onDelete}
        />
      )}

      {/* --- MOBILE CARD VIEW --- */}
      <div className="md:hidden space-y-4">
        {allCostingData.length === 0 ? (
          <div className="p-10 text-center bg-white border border-gray-100 rounded-xl">
            <FiFileText className="mx-auto size-8 text-gray-300 mb-2" />
            <p className="text-gray-500 text-sm font-medium">
              No costing sheets found.
            </p>
          </div>
        ) : (
          allCostingData.map((doc) => {
            const status = getStatusDetails(doc);
            return (
              <div
                key={doc.id}
                className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1 pr-4">
                    <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
                      {doc.costingFor}
                    </h4>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap ${status.class}`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <MdPictureAsPdf className="text-rose-500 size-4" />
                  <span className="text-xs font-medium text-gray-600">
                    Costing Document
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                  <span className="text-[11px] text-gray-400 font-medium">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </span>
                  <ActionButtons doc={doc} />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* --- DESKTOP TABLE VIEW --- */}
      <div className="hidden md:block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-gray-50/50 border-b border-gray-200">
            <TableRow>
              <TableCell
                isHeader
                className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-tight"
              >
                Item Description
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-tight"
              >
                Document
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-tight"
              >
                Created
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-tight"
              >
                Status
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-tight"
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100">
            {allCostingData.map((doc) => {
              const status = getStatusDetails(doc);
              return (
                <TableRow
                  key={doc.id}
                  className="transition-colors hover:bg-gray-50/30"
                >
                  <TableCell className="px-6 py-4 max-w-[300px]">
                    <p
                      className="text-sm font-medium text-gray-800 line-clamp-1"
                      title={doc.costingFor}
                    >
                      {doc.costingFor}
                    </p>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <a
                      href={doc.costingSheet.accessUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <MdPictureAsPdf size={16} />
                      View Sheet
                    </a>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-sm text-gray-500 font-medium">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[11px] font-bold border ${status.class}`}
                    >
                      {status.label}
                    </span>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex justify-end">
                      <ActionButtons doc={doc} />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default ManageCostingsTable;

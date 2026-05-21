import type { TypeUserData } from "../../types/api-response/TypeApiResponse";
import {
  Table,
  TableHeader,
  TableRow,
  TableCell,
  TableBody,
} from "../../utils/ui/table";
import nullishAvatar from "../../assets/fillup-avatar.jpg";
import { BsTrash } from "react-icons/bs";
import { MdPendingActions } from "react-icons/md";
import { LuSquareArrowOutUpRight } from "react-icons/lu";
import { Link } from "react-router";
import Confirmation from "../../utils/ui/modals/Confirmation";
import { useMemo, type SetStateAction } from "react";
import UpdateProfileStatus from "./UpdateProfileStatus";
import { useAuthStore } from "../../../store/useAuthStore";

const AllRegisteredUsersTable = ({
  usersData,
  setCurrentId,
  onClick,
  isConfirmed,
  setIsConfirmed,
  handleProfileStatus,
  accountStatus,
  setAccountStatus,
  assignRole,
  setAssignRole,
  isModalOpen,
  setIsModalOpen,
}: {
  usersData: TypeUserData[];
  setCurrentId: React.Dispatch<SetStateAction<string>>;
  onClick: () => Promise<void>;
  setIsConfirmed: React.Dispatch<SetStateAction<boolean>>;
  isConfirmed: boolean;
  handleProfileStatus: (
    event: React.FormEvent<HTMLFormElement>,
  ) => Promise<void>;
  accountStatus: string;
  setAccountStatus: (value: string) => void;
  assignRole: string;
  setAssignRole: (value: string) => void;
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<SetStateAction<boolean>>;
}) => {
  const { userId } = useAuthStore();

  const sortedUsers = useMemo(() => {
    return [...usersData].sort((a, b) => {
      if (a.id === userId) return -1;
      if (b.id === userId) return 1;
      return 0;
    });
  }, [usersData, userId]);

  const ActionButtons = ({ user }: { user: TypeUserData }) => (
    <div className="flex items-center gap-3">
      <button
        disabled={user.id === userId}
        type="button"
        title="Suspend Account"
        className={`p-1 transition-colors ${user.id === userId ? "opacity-20 cursor-not-allowed" : "cursor-pointer text-gray-400 hover:text-rose-600"}`}
        onClick={() => {
          setCurrentId(user.id);
          setIsConfirmed(true);
        }}
      >
        <BsTrash size={18} />
      </button>

      <button
        disabled={user.id === userId}
        type="button"
        title="Update Status"
        className={`p-1 transition-colors ${user.id === userId ? "opacity-20 cursor-not-allowed" : "cursor-pointer text-gray-400 hover:text-emerald-600"}`}
        onClick={() => {
          setCurrentId(user.id);
          setIsModalOpen(true);
        }}
      >
        <MdPendingActions size={20} />
      </button>

      <Link
        to={`/view-user/${user.id}`}
        title="View Details"
        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
      >
        <LuSquareArrowOutUpRight size={18} />
      </Link>
    </div>
  );

  return (
    <>
      <UpdateProfileStatus
        handleSaveChanges={handleProfileStatus}
        isOpen={isModalOpen}
        closeModal={setIsModalOpen}
        accountStatus={accountStatus}
        setAccountStatus={setAccountStatus}
        assignRole={assignRole}
        setAssignRole={setAssignRole}
      />

      {isConfirmed && (
        <Confirmation
          popupTitle="Confirm Suspension"
          popupDetails="This will temporarily restrict the user's access."
          mountUnmount={true}
          setMountUnmount={() => setIsConfirmed((prev) => !prev)}
          confirmBtnColor="bg-amber-600 text-white rounded px-4 py-2 text-sm"
          confirmBtnText="Suspend"
          cancelBtnColor="text-gray-500 text-sm px-4"
          cancelBtnText="Cancel"
          confirmHandler={onClick}
        />
      )}

      {/* --- MOBILE VIEW --- */}
      <div className="md:hidden space-y-3">
        {sortedUsers.length === 0 ? (
          <div className="p-8 text-center bg-white border border-gray-100 rounded-lg">
            <p className="text-gray-400 text-sm">No users found.</p>
          </div>
        ) : (
          sortedUsers.map((user) => (
            <div
              key={user.id}
              className={`p-4 bg-white border border-gray-200 rounded-lg ${user.id === userId ? "border-blue-200 bg-blue-50/30" : ""}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={user.avatar || nullishAvatar}
                  className="size-10 rounded-full border border-gray-100"
                  alt=""
                />
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-gray-900">
                    {user.fullName}
                  </h4>
                  <p className="text-xs text-gray-500 uppercase">{user.role}</p>
                </div>
                <div
                  className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                    user.directorResponse === "APPROVED"
                      ? "bg-green-50 text-green-700 border-green-100"
                      : "bg-amber-50 text-amber-700 border-amber-100"
                  }`}
                >
                  {user.directorResponse}
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <span className="text-[11px] text-gray-400">
                  Joined: {new Date(user.createdAt).toLocaleDateString()}
                </span>
                <ActionButtons user={user} />
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- DESKTOP VIEW --- */}
      <div className="hidden md:block overflow-hidden bg-white border border-gray-200 rounded-lg">
        <Table>
          <TableHeader className="bg-gray-50/50 border-b border-gray-200">
            <TableRow>
              <TableCell
                isHeader
                className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase"
              >
                User
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase"
              >
                Registered
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase"
              >
                Status
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase"
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100">
            {sortedUsers.map((user) => (
              <TableRow
                key={user.id}
                className={`transition-colors hover:bg-gray-50/30 ${user.id === userId ? "bg-blue-50/40" : ""}`}
              >
                <TableCell className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatar || nullishAvatar}
                      className="size-9 rounded-full"
                      alt=""
                    />
                    <div className="leading-tight">
                      <p className="text-sm font-medium text-gray-900">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {user.role.toLowerCase()}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-4 text-sm text-gray-600">
                  {new Date(user.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="px-6 py-4">
                  <span
                    className={`text-xs font-medium capitalize ${user.directorResponse === "APPROVED" ? "text-emerald-600" : "text-amber-600"}`}
                  >
                    {user.directorResponse.toLowerCase()}
                  </span>
                </TableCell>
                <TableCell className="px-6 py-4">
                  <div className="flex justify-end">
                    <ActionButtons user={user} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default AllRegisteredUsersTable;

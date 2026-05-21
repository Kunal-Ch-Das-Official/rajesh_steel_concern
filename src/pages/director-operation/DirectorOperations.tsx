import React, { useEffect, useState } from "react";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { toast } from "react-toastify";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import ComponentWrapper from "../../utils/ui/component-wrapper/ComponentWrapper";
import type { TypeUserData } from "../../types/api-response/TypeApiResponse";
import { useSearchClients } from "../../hooks/use-search/useUsersSearch";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import AllRegisteredUsersTable from "../../components/director-operations/AllRegisteredUsersTable";

const DirectorOperations: React.FC = () => {
  const [allUsersData, setAllUsersData] = useState<TypeUserData[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);
  const [currentId, setCurrentId] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  const { filteredOutput, getSearchInput } = useSearchClients({
    data: allUsersData,
    setSearchQuery: setSearch,
  });

  const [accountStatus, setAccountStatus] = useState<string>("");

  const [assignRole, setAssignRole] = useState<string>("");

  const [isAccountStatusModalOpen, setIsAccountStatusModalOpen] =
    useState<boolean>(false);

  // Profile Suspend handler
  const handleProfileSuspendByDirector = async () => {
    try {
      const response = await apiUrl.delete(
        `${envConfig.REMOVE_TEMPORARY_SINGLE_PROFILE_URL}/${currentId}`,
        {
          withCredentials: true,
        }
      );

      if (!response.data) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-800">
              Unable to remove user. Response not coming.
            </p>
          </div>
        );
      } else {
        toast.success(
          <div>
            <strong className="text-green-600">{response.data.message}</strong>
            <p className="text-xs text-gray-800">{response.data.details}</p>
          </div>
        );
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setIsConfirmed(false);
    }
  };

  // Fetch All users
  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        const response = await apiUrl.get(envConfig.FETCH_USERS_URL, {
          withCredentials: true,
          params: {
            page: pagination.page,
            limit: pagination.limit,
          },
        });

        if (!response.data?.data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed to fetch</strong>
              <p className="text-xs text-gray-800">
                Something went wrong, Unable to fetch users data, please try
                again
              </p>
            </div>
          );
          return;
        }

        setAllUsersData(response.data.data);
        setPagination((prev) => ({
          ...prev,
          ...response.data.pagination,
        }));
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    };

    fetchAllUsers();
  }, [
    pagination.page,
    pagination.limit,
    isConfirmed,
    isAccountStatusModalOpen,
  ]);

  const pageMetaData = [
    {
      pageName: "Director",
      pageUrl: "/director-operations",
    },
  ];

  const handleProfileStatus = async (
    event: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();
    try {
      const response = await apiUrl.patch(
        `${envConfig.UPDATE_USERS_ACCOUNT_STATUS}/${currentId}`,
        {
          userRole: !assignRole ? "USER" : assignRole,
          directorResponse: accountStatus,
        },
        { withCredentials: true }
      );

      if (!response.data) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-800">
              Response were not coming. Something went wrong, Please try again.
            </p>
          </div>
        );
      } else {
        toast.success(
          <div>
            <strong className="text-green-600">{response.data.message}</strong>
            <p className="text-xs text-gray-800">{response.data.details}</p>
          </div>
        );
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setIsAccountStatusModalOpen(false);
      setAccountStatus("");
      setAssignRole("");
    }
  };

  return (
    <div>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle={""} />
      <ComponentWrapper
        title="All Registered Users"
        desc="Manage all registered users"
        searchValue={search}
        onSearchChange={getSearchInput}
        pagination={pagination}
        setPagination={setPagination}
        
      >
        <AllRegisteredUsersTable
          usersData={filteredOutput ? filteredOutput : allUsersData}
          isConfirmed={isConfirmed}
          setIsConfirmed={setIsConfirmed}
          setCurrentId={setCurrentId}
          onClick={handleProfileSuspendByDirector}
          handleProfileStatus={handleProfileStatus}
          accountStatus={accountStatus}
          setAccountStatus={setAccountStatus}
          assignRole={assignRole}
          setAssignRole={setAssignRole}
          isModalOpen={isAccountStatusModalOpen}
          setIsModalOpen={setIsAccountStatusModalOpen}
        />
      </ComponentWrapper>
    </div>
  );
};

export default DirectorOperations;

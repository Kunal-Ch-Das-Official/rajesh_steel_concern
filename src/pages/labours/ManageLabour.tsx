import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { TypeLabour } from "../../types/api-response/TypeApiResponse";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import LabourManagementTable from "../../components/labour-management/LabourManagementTable";
import ComponentWrapper from "../../utils/ui/component-wrapper/ComponentWrapper";
import { useLabourSearch } from "../../hooks/use-search/useLabourSearch";
import Spinner from "../../utils/ui/spinner/Spinner";
import LabourEntryForm from "../../components/labour-management/LabourEntryForm";
import { toast } from "react-toastify";
import Confirmation from "../../utils/ui/modals/Confirmation";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const ManageLabour: React.FC = () => {
  const [removeLabourById, setRemoveLabourById] = useState<string | null>(null);
  const [isAddNewLabourModal, setAddNewLabourModal] = useState(false);
  const [labourDetails, setLabourDetails] = useState<TypeLabour[]>([]);
  const [searchLabour, setSearchLabour] = useState("");
  const [loading, setLoading] = useState(true);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [labourName, setLabourName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dailyWage, setDailyWage] = useState(0);
  const [isFixedWage, setIsFixedWage] = useState(false);

  /* ---------------- FETCH ---------------- */
  const fetchLabourDetails = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiUrl.get(envConfig.FETCH_LABOURS_URL, {
        withCredentials: true,
        params: {
          page: pagination.page,
          limit: pagination.limit,
        },
      });

      if (!response.data) {
        throw new Error("Failed to fetch labour data.");
      }

      setLabourDetails(response.data.data);
      setPagination((prev) => ({
        ...prev,
        total: response.data.pagination.total,
        totalPages: response.data.pagination.totalPages,
      }));
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  /* Fetch ONLY on mount & pagination change */
  useEffect(() => {
    fetchLabourDetails();
  }, [fetchLabourDetails]);

  /* ---------------- SEARCH ---------------- */
  const { filteredOutput, getSearchInput } = useLabourSearch({
    data: labourDetails,
    setSearchQuery: setSearchLabour,
  });

  const tableData = useMemo<TypeLabour[] | undefined>(() => {
    return searchLabour.trim().length > 0 ? filteredOutput : labourDetails;
  }, [searchLabour, filteredOutput, labourDetails]);

  /* ---------------- ADD ---------------- */
  const handleAddNewLabour = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      const response = await apiUrl.post(
        envConfig.ADD_NEW_LABOUR_URL,
        {
          labourName,
          phoneNumber,
          dailyWage: String(dailyWage),
          isFixedWage,
        },
        { withCredentials: true }
      );
      setAddNewLabourModal(false);
      toast.success(
        <div>
          <strong className="text-green-600">{response.data.message}</strong>
          <p className="text-xs text-gray-500">{response.data.details}</p>
        </div>
      );

      fetchLabourDetails(); // manual refresh
    } catch (error) {
      setAddNewLabourModal(false);
      InternalErrorRes(error);
    } finally {
      event.currentTarget.reset();
      setIsFixedWage(false);
    }
  };

  /* ---------------- DELETE ---------------- */
  const handleRemoveLabourDetails = async () => {
    if (!removeLabourById) return;

    try {
      const response = await apiUrl.delete(
        `${envConfig.REMOVE_TEMPORARY_SINGLE_LABOUR_URL}/${removeLabourById}`,
        { withCredentials: true }
      );

      toast.success(
        <div>
          <strong className="text-green-600">{response.data.message}</strong>
          <p className="text-xs text-gray-500">{response.data.details}</p>
        </div>
      );

      fetchLabourDetails(); // manual refresh
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setRemoveLabourById(null);
    }
  };

  const pageMetaData = [
    {
      pageName: "Manage labours",
      pageUrl: "/manage-labour",
    },
  ];

  /* ---------------- RENDER ---------------- */
  return (
    <>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle="Manage All Listed Products"
      />
      {removeLabourById && (
        <Confirmation
          popupTitle="Really Want To Remove This?"
          popupDetails="The labour details will be removed permanently."
          mountUnmount
          setMountUnmount={() => setRemoveLabourById(null)}
          confirmBtnColor="bg-rose-600 border-rose-600 border rounded-lg text-white hover:text-rose-600 hover:bg-white"
          confirmBtnText="Remove"
          cancelBtnColor="bg-white border-rose-500 border rounded-lg text-rose-500 hover:text-white hover:bg-rose-500"
          cancelBtnText="Cancel"
          confirmHandler={handleRemoveLabourDetails}
        />
      )}

      <LabourEntryForm
        isLabourAddModalOpen={isAddNewLabourModal}
        setIsLabourAddModalOpen={setAddNewLabourModal}
        isFixedWage={isFixedWage}
        setLabourName={setLabourName}
        setPhoneNumber={setPhoneNumber}
        setDailyWage={setDailyWage}
        setIsFixedWage={setIsFixedWage}
        handleSubmitLabourDetails={handleAddNewLabour}
      />

      <ComponentWrapper
        title="Labour Management"
        desc="Manage your workforce and wage structures."
        searchValue={searchLabour}
        onSearchChange={getSearchInput}
        pagination={pagination}
        setPagination={setPagination}
      >
        {loading ? (
          <Spinner /> // ✅ proper fallback spinner
        ) : (
          <LabourManagementTable
            data={tableData}
            onAddClick={setAddNewLabourModal}
            onDelete={setRemoveLabourById}
          />
        )}
      </ComponentWrapper>
    </>
  );
};

export default ManageLabour;

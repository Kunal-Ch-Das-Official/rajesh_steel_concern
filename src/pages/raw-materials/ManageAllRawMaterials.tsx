import React, { useCallback, useEffect, useState } from "react";
import ManageAllRawMaterialTable from "../../components/raw-materials/ManageAllRawMaterialTable";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import Spinner from "../../utils/ui/spinner/Spinner";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

interface TypeAllRawMaterials {
  id: string;
  itemName: string;
  ratePerKg: number;
  weightPerPcs: number;
  createdAt: string;
  updatedAt: string | null;
  isRemoved: boolean;
}

const ManageAllRawMaterials: React.FC = () => {
  const [allRawMaterials, setAllRawMaterials] = useState<TypeAllRawMaterials[]>(
    [],
  );
  const [loading, setLoading] = useState(false);

  const fetchAllRawMaterials = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);

      const response = await apiUrl.get(envConfig.FETCH_ALL_RAW_MATERIALS_URL, {
        withCredentials: true,
        signal,
      });

      setAllRawMaterials(response.data);
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const abortController = new AbortController();

    fetchAllRawMaterials(abortController.signal);

    return () => abortController.abort();
  }, [fetchAllRawMaterials]);

  const pageMetaData = [
    {
      pageName: "Manage all materials",
      pageUrl: `/manage-all-raw-materials`,
    },
  ];

  return (
    <>
      <PrivateBreadCrumb
        pageTitle="Manage all raw materials"
        pageDescription="Review assigned raw materials before starting production"
        pageMeta={pageMetaData}
      />
      <div>
        {loading === true ? (
          <Spinner />
        ) : (
          <ManageAllRawMaterialTable data={allRawMaterials} />
        )}
      </div>
    </>
  );
};

export default ManageAllRawMaterials;

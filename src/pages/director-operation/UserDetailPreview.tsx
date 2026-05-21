import React, { useEffect, useState } from "react";
import { useParams } from "react-router";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { toast } from "react-toastify";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import UserPreviewComponent from "../../components/director-operations/UserPreviewComponent";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const UserDetailPreview: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const [userData, setUserData] = useState();

  useEffect(() => {
    const fetchRequestedUser = async () => {
      try {
        const response = await apiUrl.get(
          `${envConfig.FETCH_USERS_URL}/${userId}`,
          {
            withCredentials: true,
          }
        );

        if (!response.data) {
          return toast.error(
            <div>
              <strong className="text-rose-600">{response.data.message}</strong>
              <p className="text-xs text-gray-800">{response.data.details}</p>
            </div>
          );
        } else {
          setUserData(response.data);
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    };

    fetchRequestedUser();
  }, [userId]);

  const pageMetaData = [
    {
      pageName: "All users",
      pageUrl: "/update-user-account-status",
    },
    {
      pageName: "Preview",
      pageUrl: "/view-user",
    },
  ];

  return (
    <div>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle={""} />

      {userData && <UserPreviewComponent user={userData} />}
    </div>
  );
};

export default UserDetailPreview;

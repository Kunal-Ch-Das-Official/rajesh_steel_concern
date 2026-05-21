import { useState } from "react";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { SettingCard } from "./SettingCard";
import Confirmation from "../../../utils/ui/modals/Confirmation";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";

export default function AccountSettings() {
  const [askConfirmDelete, setAskConfirmDelete] = useState<boolean>(false);
  const navigate = useNavigate();
  const pageMetaData = [
    {
      pageName: "Settings",
      pageUrl: "/account-settings",
    },
  ];

  const handleRemoveProfileVerification = async () => {
    try {
      const response = await apiUrl.post(
        envConfig.VERIFY_REMOVE_ACCOUNT,
        {},
        {
          withCredentials: true,
        }
      );

      if (!response.data) {
        return toast.error(
          <div>
            <strong className="text-rose-600">Response not coming!</strong>
            <p className="text-xs text-gray-800">
              Something went wrong, Please try again later.
            </p>
          </div>
        );
      } else {
        setAskConfirmDelete(false);
        navigate(`/remove-account/verify/${response.data.user.emailId}`);
        return toast.success(
          <div>
            <strong className="text-green-600">{response.data.message}</strong>
            <p className="text-xs text-gray-800">{response.data.details}</p>
          </div>
        );
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  };
  return (
    <>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle={"Account Settings"} />

      {askConfirmDelete && (
        <Confirmation
          popupTitle="Really Want To Delete ?"
          popupDetails="Remember once profile is removed, account will be removed permanently. Account data won't be recover."
          mountUnmount={true}
          setMountUnmount={() => setAskConfirmDelete((prev) => !prev)}
          confirmBtnColor="bg-rose-500 border-rose-500 border rounded-lg 
              text-white hover:text-rose-500 hover:bg-white cursor-pointer"
          confirmBtnText="Verify"
          cancelBtnColor="bg-white border-rose-500 border rounded-lg text-rose-500 hover:text-white 
          hover:bg-rose-500 cursor-pointer"
          cancelBtnText="Cancel"
          confirmHandler={handleRemoveProfileVerification}
        />
      )}

      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-xl font-semibold text-gray-800">
          Account Settings
        </h1>

        {/* Change Password */}
        <SettingCard
          title="Change Password"
          description="Update your account password regularly to stay secure."
          actionLabel="Change Password"
          onClick={null}
          redirectTo="/change-password"
        />

        {/* Add Passkey */}
        <SettingCard
          title="Add Passkey"
          description="Use passkey for faster and more secure sign-in."
          actionLabel="Add Passkey"
          onClick={() => console.log("Add passkey")}
          redirectTo="/"
        />

        {/* Remove Account */}
        <SettingCard
          title="Remove Account"
          description="This action is permanent and cannot be undone."
          actionLabel="Delete Account"
          danger
          onClick={() => setAskConfirmDelete((prev) => !prev)}
          redirectTo={null}
        />
      </div>
    </>
  );
}

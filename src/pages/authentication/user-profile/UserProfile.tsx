import { useEffect, useState } from "react";
import UserAddressCard from "../../../components/layout-component/users/UserAddressCard";
import UserInfoCard from "../../../components/layout-component/users/UserInfoCard";
import UserMetaCard from "../../../components/layout-component/users/UserMetaCard";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";
import { useModal } from "../../../hooks/use-modal/useModal";
import type { TypeUserData } from "../../../types/api-response/TypeApiResponse";
import { useAuthStore } from "../../../../store/useAuthStore";
import { useNavigate } from "react-router";

export default function UserProfile() {
  const { userId } = useAuthStore();
  const navigate = useNavigate();
  const [userData, setUserData] = useState<TypeUserData | null>(null);
  const { isOpen, openModal, closeModal } = useModal();
  const [newFullName, setNewFullName] = useState<string | null>(null);
  const [newStreetName, setNewStreetName] = useState<string | null>(null);
  const [newPincode, setNewPincode] = useState<string | null>(null);
  const [newCity, setNewCity] = useState<string | null>(null);
  const [newRegionalState, setNewRegionalState] = useState<string | null>(null);
  const [newCountry, setNewCountry] = useState<string | null>(null);
  const [isProfileAvatarChanged, setIsProfileAvatarChanged] =
    useState<boolean>(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await apiUrl.get(
          `${envConfig.FETCH_USERS_URL}/${userId}`,
          { withCredentials: true }
        );

        if (!response) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-500">
                An unexpected error occurred, Please try again.
              </p>
            </div>
          );
        } else {
          setUserData(response.data);
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    };

    fetchUserData();
  }, [userId, isOpen, isProfileAvatarChanged]);



  // User information update 
  const handleProfileUpdate = async (
    event: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();
    const profileData = new FormData();
    try {
      profileData.append("fullName", newFullName || "");
      profileData.append("address", newStreetName || "");
      profileData.append("pinCode", newPincode || "");
      profileData.append("city", newCity || "");
      profileData.append("state", newRegionalState || "");
      profileData.append("country", newCountry || "");

      const response = await apiUrl.patch(
        envConfig.UPDATE_PROFILE_URL,
        profileData,
        {
          withCredentials: true,
        }
      );

      if (!response) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-500">
              An unexpected error occurred, Please try again.
            </p>
          </div>
        );
      } else {
        toast.success(
          <div>
            <strong className="text-green-600">Successful!</strong>
            <p className="text-xs text-gray-500">{response.data.message}</p>
          </div>
        );
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      closeModal();
      navigate(0);
    }
  };


  const pageMetaData = [
    {
    pageName: "Profile",
    pageUrl: "/profile"
    }
  ]
  return (
    <>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle="My Profile"/>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 lg:mb-7">
          Profile
        </h3>
        <div className="space-y-6">
          <UserMetaCard
            userData={userData}
            setIsProfileAvatarChanged={setIsProfileAvatarChanged}
          />
          <UserInfoCard
            setNewFullName={setNewFullName}
            setNewStreetName={setNewStreetName}
            setNewPincode={setNewPincode}
            setNewCity={setNewCity}
            setNewRegionalState={setNewRegionalState}
            setNewCountry={setNewCountry}
            handleProfileUpdate={handleProfileUpdate}
            isOpen={isOpen}
            openModal={openModal}
            closeModal={closeModal}
            userData={userData}
          />
          <UserAddressCard
            setNewFullName={setNewFullName}
            setNewStreetName={setNewStreetName}
            setNewPincode={setNewPincode}
            setNewCity={setNewCity}
            setNewRegionalState={setNewRegionalState}
            setNewCountry={setNewCountry}
            handleProfileUpdate={handleProfileUpdate}
            isOpen={isOpen}
            openModal={openModal}
            closeModal={closeModal}
            userData={userData}
          />
        </div>
      </div>
    </>
  );
}

import { BrowserRouter as Router, Routes, Route } from "react-router";
import SignUp from "./pages/authentication/sign-up/SignUp";
import SignIn from "./pages/authentication/sign-in/SignIn";
import ProtectedRoute from "./private/ProtectedRouter";
import HomeDashboard from "./pages/home-dashboard/HomeDashboard";
import VerifyEmailId from "./pages/authentication/sign-up/VerifyEmailId";
import ForgetPassword from "./pages/authentication/forget-password/ForgetPassword";
import ResetPassword from "./pages/authentication/forget-password/ResetPassword";
import UserProfile from "./pages/authentication/user-profile/UserProfile";
import AccountSetting from "./pages/authentication/account-settings/AccountSetting";
import ChangePassword from "./pages/authentication/change-password/ChangePassword";
import AuthUserVerification from "./pages/authentication/account-remove/AuthUserVerification";
import { GoogleOAuthWrapper } from "../GoogleOAuthWrapper";
import DirectorOperations from "./pages/director-operation/DirectorOperations";
import UserDetailPreview from "./pages/director-operation/UserDetailPreview";
import UploadTender from "./pages/tender/UploadTender";
import TenderManagementPage from "./pages/tender/TenderManagementPage";
import PreviewTenderPage from "./pages/tender/PreviewTenderPage";
import CreateNewCosting from "./pages/tender-costing/CreateNewCosting";
import ManageAllTenderCostings from "./pages/tender-costing/ManageAllTenderCostings";
import UpdateRejectedCostingSheet from "./pages/tender-costing/UpdateRejectedCostingSheet";
import AddNewProductCatalogue from "./pages/product-catalogue/AddNewProductCatalogue";
import ManageProductCatalogue from "./pages/product-catalogue/ManageProductCatalogue";
import ProducedItemPreview from "./pages/product-catalogue/ProducedItemPreview";
import UpdateProductCatalogue from "./pages/product-catalogue/UpdateProductCatalogue";
import UploadPurchaseOrder from "./pages/purchase-orders/UploadPurchaseOrder";
import ManageAllPurchaseOrders from "./pages/purchase-orders/ManageAllPurchaseOrders";
import PreviewPurchaseOrder from "./pages/purchase-orders/PreviewPurchaseOrder";
import UpdatePurchaseOrder from "./pages/purchase-orders/UpdatePurchaseOrder";
import ManageLabour from "./pages/labours/ManageLabour";
import UpdateLabour from "./pages/labours/UpdateLabour";
import ManageMachines from "./pages/machines/ManageMachines";
import ManageAllProductionRecords from "./pages/productions/ManageAllProductionRecords";
import ProductionRecord from "./pages/productions/ProductionRecord";
import NewProductionProcess from "./pages/productions/production-process/NewProductionProcess";
import ProductionPreview from "./pages/productions/ProductionPreview";
import ManageProductionProcess from "./pages/productions/production-process/ManageProductionProcess";
// import NewInHouseProductionEntry from "./pages/productions/inhouse-production/NewInHouseProductionEntry";
import PreviewProductionProcess from "./pages/productions/production-process/PreviewProductionProcess";
// import CreateGoodsSentToVendorRecord from "./pages/productions/vendor-production/CreateGoodsSentToVendorRecord";
import GoodsReceiptFromVendor from "./pages/productions/vendor-production/GoodsReceiptFromVendor";
import AddNewRawMaterial from "./pages/raw-materials/AddNewRawMaterial";
import ManageAllRawMaterials from "./pages/raw-materials/ManageAllRawMaterials";
import OneRawMaterialPurchase from "./pages/purchase-raw-material/OneRawMaterialPurchase";
import PreviewRawMaterialPage from "./pages/raw-materials/PreviewRawMaterialPage";
import DetailPreviewRawConsumptions from "./components/productions/process-stock/DetailPreviewRawConsumptions";
import InhouseProductionEntry from "./pages/productions/inhouse-production/InhouseProductionEntry";
import GoodsSentToVendorRecord from "./pages/productions/vendor-production/GoodsSentToVendorRecord";
import PreviewLabour from "./pages/labours/PreviewLabour";
import PaymentVoucher from "./pages/labours/PaymentVoucher";
import ProductionEntry from "./pages/productions/ProductionEntry";
import GenericLabourJobEntry from "./pages/labours/GenericLabourJobEntry";
import WorkForceAnalytics from "./pages/analytics/WorkForceAnalytics";
import RecycleBin from "./pages/recycle-bin/RecycleBin";
import PurchaseOrderAnalytics from "./pages/analytics/PurchaseOrderAnalytics";
import DispatchProduct from "./pages/purchase-orders/DispatchProduct";
import InspectionCall from "./components/inspection-process/InspectionCall";
import UploadInspectionDocs from "./components/orders-component/inspection/UploadInspectionDocs";
import LatePurchaseRawMaterials from "./pages/purchase-raw-material/LatePurchaseRawMaterials";
import CreateConsigneeProduction from "./pages/productions/consignee-production/CreateConsigneeProduction";
import PreviewDailyProduction from "./pages/productions/inhouse-production/PreviewDailyProduction";
import PreviewVendorDashboard from "./pages/productions/vendor-production/PreviewVendorDashboard";
// import { useEffect } from "react";

function App() {
  // window.onbeforeunload = function () {
  //   return "Are you sure you want to leave?";
  // };
  // useEffect(() => {
  //   const handlePopState = () => {
  //     window.location.href = "/";
  //   };

  //   window.addEventListener("popstate", handlePopState);

  //   return () => {
  //     window.removeEventListener("popstate", handlePopState);
  //   };
  // }, []);

  return (
    <>
      <Router>
        <Routes>
          <Route
            path="/sign-up"
            element={
              <GoogleOAuthWrapper>
                <SignUp />{" "}
              </GoogleOAuthWrapper>
            }
          />
          <Route
            path="/sign-in"
            element={
              <GoogleOAuthWrapper>
                <SignIn />{" "}
              </GoogleOAuthWrapper>
            }
          />
          <Route path="/verify-otp/:emailId" element={<VerifyEmailId />} />
          <Route path="/forget-password" element={<ForgetPassword />} />
          <Route
            path="/reset-password/:userId/:token"
            element={<ResetPassword />}
          />

          <Route element={<ProtectedRoute />}>
            <Route index element={<HomeDashboard />} />
            <Route path="/portal" element={<HomeDashboard />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/account-settings" element={<AccountSetting />} />
            <Route path="/change-password" element={<ChangePassword />} />
            <Route
              path="/remove-account/verify/:userEmail"
              element={<AuthUserVerification />}
            />
            <Route
              path="/update-user-account-status"
              element={<DirectorOperations />}
            />
            <Route
              path="/approve-costing"
              element={<ManageAllTenderCostings />}
            />
            <Route path="/view-user/:userId" element={<UserDetailPreview />} />
            <Route path="/upload-tender" element={<UploadTender />} />
            <Route path="/manage-tender" element={<TenderManagementPage />} />
            <Route
              path="/preview-tender/:tenderId"
              element={<PreviewTenderPage />}
            />
            <Route
              path="/create-new-costing/:tenderId"
              element={<CreateNewCosting />}
            />
            <Route
              path="/update-costing-sheet/:costingId/:tenderId"
              element={<UpdateRejectedCostingSheet />}
            />
            <Route
              path="/add-product-catalogue"
              element={<AddNewProductCatalogue />}
            />
            <Route
              path="/manage-product-catalogue"
              element={<ManageProductCatalogue />}
            />
            <Route
              path="/preview-catalogue/:productId"
              element={<ProducedItemPreview />}
            />
            <Route
              path="/update-catalogue/:productId"
              element={<UpdateProductCatalogue />}
            />{" "}
            <Route
              path="/new-purchase-order/:tenderId"
              element={<UploadPurchaseOrder />}
            />
            <Route
              path="/manage-purchase-orders"
              element={<ManageAllPurchaseOrders />}
            />
            <Route
              path="/preview-purchase-order/:orderId"
              element={<PreviewPurchaseOrder />}
            />
            <Route
              path="/update-purchase-order/:orderId"
              element={<UpdatePurchaseOrder />}
            />
            <Route
              path="/dispatch/:purchaseOrderId"
              element={<DispatchProduct />}
            />
            <Route path="/manage-labour" element={<ManageLabour />} />
            <Route path="/update-labour/:labourId" element={<UpdateLabour />} />
            <Route
              path="/preview-labour/:labourId"
              element={<PreviewLabour />}
            />
            <Route
              path="/labour-job-entry"
              element={<GenericLabourJobEntry />}
            />
            <Route
              path="/payment-voucher/:labourId"
              element={<PaymentVoucher />}
            />
            <Route path="/manage-machines" element={<ManageMachines />} />
            <Route
              path="/manage-production-records"
              element={<ManageAllProductionRecords />}
            />
            <Route
              path="/production-record/:orderId"
              element={<ProductionRecord />}
            />
            <Route
              path="/raw-material-purchase-record-entry"
              element={<ProductionRecord />}
            />
            <Route
              path="/start-production-process/:consigneeWiseProductionId/:purchaseOrderId"
              element={<NewProductionProcess />}
            />
            <Route
              path="/manufacturing-dashboard"
              element={<ProductionEntry />}
            />
            <Route
              path="/preview-production-record/:recordId"
              element={<ProductionPreview />}
            />
            <Route
              path="/manage-production-process/:recordId"
              element={<ManageProductionProcess />}
            />
            {/* <Route
              path="/new-production-entry"
              element={<NewInHouseProductionEntry />}
            /> */}
            <Route
              path="/daily-production-entry/:processId/:remainingQty"
              element={<InhouseProductionEntry />}
            />

            <Route path="/daily-logs/:processId" element={<PreviewDailyProduction />} />
            <Route
              path="/preview-process-breakdown/:processId"
              element={<PreviewProductionProcess />}
            />
            <Route
              path="/add-consignee-to-production/:consigneeId/:recordId"
              element={<CreateConsigneeProduction />}
            />
            <Route
              path="/goods-send-record/vendor/:processId/:plannedQty/:maxLimit"
              element={<GoodsSentToVendorRecord />}
            />
            <Route
              path="/goods-receive-record/vendor/:productionId/:sentId/:processId/:sentQty"
              element={<GoodsReceiptFromVendor />}
            />

                        <Route
              path="/preview-vendor-production-dashboard/:vendorProductionId"
              element={<PreviewVendorDashboard />}
            />

            
            <Route
              path="/list-new-raw-material"
              element={<AddNewRawMaterial />}
            />
            <Route
              path="/manage-all-raw-materials"
              element={<ManageAllRawMaterials />}
            />
            <Route
              path="/purchase-raw-material/:itemId"
              element={<OneRawMaterialPurchase />}
            />
            <Route
              path="/purchase-raw-material/:itemId/:orderId"
              element={<OneRawMaterialPurchase />}
            />
            <Route
              path="/purchase-raw-material/:itemId/:orderId/:consigneeWiseRecordId"
              element={<LatePurchaseRawMaterials />}
            />
            <Route
              path="/preview-raw-material/:materialId"
              element={<PreviewRawMaterialPage />}
            />
            <Route
              path="/preview-details/:stock"
              element={<DetailPreviewRawConsumptions />}
            />
            <Route
              path="/work-force-analytics"
              element={<WorkForceAnalytics />}
            />
            <Route
              path="/purchase-order-analytics"
              element={<PurchaseOrderAnalytics />}
            />
            <Route path="/recycle-bin" element={<RecycleBin />} />
            <Route
              path="/inspection-call/:purchaseOrderId"
              element={<InspectionCall />}
            />
            <Route
              path="/inspection-documents/:callId/:orderId"
              element={<UploadInspectionDocs />}
            />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;

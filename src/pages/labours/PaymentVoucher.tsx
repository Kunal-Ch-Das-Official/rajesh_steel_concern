import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import type { TypeCloudinaryResponse } from "../../types/api-response/TypeApiResponse";
import PaymentSelectionDateForm from "../../components/labour-management/labour-payment/PaymentSelectionDateForm";
import PaymentHistory from "../../components/labour-management/labour-payment/PaymentHistory";
import { toast } from "react-toastify";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import Spinner from "../../utils/ui/spinner/Spinner";

export interface TypeLabourPayment {
  id: string;
  labourId: string;
  totalHours: string;
  startDate: string;
  endDate: string;
  totalPayment: string;
  paymentVoucher: TypeCloudinaryResponse;
  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;
}

interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const PaymentVoucher: React.FC = () => {
  const { labourId }: { labourId?: string } = useParams();

  // State Management
  const [labourPayment, setLabourPayment] = useState<TypeLabourPayment[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  // State for Generating Vouchers (Top Form)
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  // State for Filtering History (Table Filter)
  const [appliedRange, setAppliedRange] = useState<{
    from: Date | null;
    to: Date | null;
  }>({ from: null, to: null });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  /**
   * Fetch paginated and filtered data
   */
  const fetchLabourDetails = useCallback(
    async (pageNumber: number = 1, from?: Date | null, to?: Date | null) => {
      if (!labourId) return;
      try {
        const response = await apiUrl.get(
          `${envConfig.FETCH_LABOUR_VOUCHER_URL}/${labourId}`,
          {
            params: {
              page: pageNumber,
              limit: 10,
              // Send range as ISO strings for the backend
              startDate: from?.toISOString(),
              endDate: to?.toISOString(),
            },
            withCredentials: true,
          },
        );

        if (response.data) {
          setLabourPayment(response.data.data);
          setPagination(response.data.pagination);
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    },
    [labourId],
  );

  useEffect(() => {
    fetchLabourDetails();
  }, [fetchLabourDetails, isLoading]);

  const handlePageChange = (newPage: number) => {
    fetchLabourDetails(newPage, appliedRange.from, appliedRange.to);
  };

  /**
   * Filter history based on range picker in the table
   */
  const handleDateRangeFilter = (from: Date | null, to: Date | null) => {
    setAppliedRange({ from, to });
    fetchLabourDetails(1, from, to); // Always reset to page 1 on new filter
  };

  /**
   * Generate a NEW voucher (POST Request)
   */
  const handleGenerateVoucher = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates");
      return;
    }

    try {
      setIsLoading(true);

      const response = await apiUrl.post(
        `${envConfig.GENERATE_LABOUR_VOUCHER_URL}/${labourId}?fromDate=${startDate}&toDate=${endDate}`,
        {},
        { withCredentials: true },
      );

      if (response.status === 201 || response.status === 200) {
        toast.success("Voucher generated successfully!");

        fetchLabourDetails(1);

        setStartDate(null);
        setEndDate(null);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setIsLoading(false);
    }
  };

  const pageMetaData = [
    {
      pageName: "Preview Labour",
      pageUrl: `/preview-labour/${labourId}`,
    },
    {
      pageName: "Manage Payment",
      pageUrl: `/payment-voucher/${labourId}`,
    },
  ];

  return (
    <>
      {isLoading ? (
        <Spinner />
      ) : (
        <main>
          <PrivateBreadCrumb
            pageTitle="Preview Stocks"
            pageDescription="Review assigned raw materials before starting production"
            isHideStatic
            staticTitle="Back"
            pageMeta={pageMetaData}
          />
          <section className="min-h-screen bg-[#f8fafc]">
            <PaymentSelectionDateForm
              handleSubmit={handleGenerateVoucher}
              startDate={startDate}
              setStartDate={setStartDate}
              endDate={endDate}
              setEndDate={setEndDate}
            />

            <div className="pb-12">
              <PaymentHistory
                payment={labourPayment}
                pagination={pagination}
                onPageChange={handlePageChange}
                onDateRangeFilter={handleDateRangeFilter}
              />
            </div>
          </section>
        </main>
      )}
    </>
  );
};

export default PaymentVoucher;

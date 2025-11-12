import React, { useEffect, useState } from "react";
import boxx from "../../../../../assets/boxx.png";
import moment from "moment";
import { axiosApi } from "../../../../services/axios_api";
import { toast } from "react-toastify";

const Dashboard = ({ fromDate, toDate, loading, setLoading }) => {
  const [summaryData, setSummaryData] = useState(null);

  const getListingData = async () => {
    setLoading(true);
    try {
      const payload = {
        from_date: fromDate ? moment(fromDate).format("YYYY-MM-DD") : null,
        to_date: toDate ? moment(toDate).format("YYYY-MM-DD") : null,
      };

      const response = await axiosApi.post(`/store/summary`, payload);

      if (response.data) {
        setSummaryData(response.data);
      } else {
        setSummaryData(null);
        toast.info("No record found for selected date range.");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error(error.response?.data?.message || "Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getListingData();
  }, [fromDate, toDate]);

  const stats = [
    {
      title: "Transactions",
      value: summaryData?.no_of_transactions ?? 0,
      currency: "PKR",
    },
    {
      title: "Today's Collected",
      value: summaryData?.today_collected ?? 0,
      currency: "PKR",
    },
    {
      title: "Today's Submitted",
      value: summaryData?.today_submitted ?? 0,
      currency: "PKR",
    },
    {
      title: "Total Collected",
      value: summaryData?.total_collected ?? 0,
      currency: "PKR",
    },
    {
      title: "Total Submitted",
      value: summaryData?.total_submitted ?? 0,
      currency: "PKR",
    },
    {
      title: "Balance",
      value: summaryData?.balance ?? 0,
      currency: "PKR",
    },
  ];

  return (
    <div className="container-fluid">
      <div className="row justify-content-center">
        {stats.map((item, index) => (
          <div key={index} className="col-sm-12 col-md-4 col-lg-2 mb-3">
            <div
              className="p-3 rounded-4 text-white d-flex flex-column justify-content-center"
              style={{
                backgroundImage: `url(${boxx})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                height: "90px",
              }}
            >
              <small className="opacity-75">{item.title}</small>
              <div className="d-flex align-items-end gap-1 mt-1">
                <h4 className="mb-0 fw-semibold">
                  {item.value?.toLocaleString()}
                </h4>
                {item.title !== "Transactions" && (
                  <small className="mb-1 opacity-75">{item.currency}</small>
                )}{" "}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;

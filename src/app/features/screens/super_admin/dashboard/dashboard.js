import React, { useState, useEffect, useRef } from "react";
import moment from "moment";
import { Calendar } from "primereact/calendar";
import Spinner from "../../../components/spinner";
import { axiosApi } from "../../../../services/axios_api";
import { toast } from "react-toastify";

const Dashboard = ({}) => {
  const [loading, setLoading] = useState(false);
  const [filteredList, setFilteredList] = useState([]);
  const [fromDate, setFromDate] = useState(moment().startOf("month").toDate());
  const [toDate, setToDate] = useState(moment().endOf("month").toDate());

  const getListingData = async () => {
    setLoading(true);
    try {
      const payload = {
        from_date: fromDate ? moment(fromDate).format("YYYY-MM-DD") : null,
        to_date: toDate ? moment(toDate).format("YYYY-MM-DD") : null,
      };

      const response = await axiosApi.post(`/dashboard/summary`, payload);

      if (response.data?.transactions?.length > 0) {
        setFilteredList(response.data.transactions);
      } else {
        setFilteredList([]);
        toast.info("No record found for selected date range.");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      // toast.error(error.response?.data?.message || "Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
      getListingData();
    }, [fromDate, toDate]);
  
  return (
    <>
      <h5>Dashboard</h5>
    </>
  );
};

export default Dashboard;

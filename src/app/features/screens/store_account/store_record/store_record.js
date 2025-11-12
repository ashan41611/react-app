import React, { useEffect, useState } from "react";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import Spinner from "../../../components/spinner";
import { axiosApi } from "../../../../services/axios_api";
import { toast } from "react-toastify";
import useDebounce from "../../../components/hooks/useDebounce";
import { exportToExcel, formatDate } from "../../../components/helper";
import { InputText } from "primereact/inputtext";
import moment from "moment";
import { Calendar } from "primereact/calendar";
import Dashboard from "../dashboard/dashboard";

export default function StoreRecordScreen({}) {
  const [res, setRes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filteredList, setFilteredList] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const debouncedSearch = useDebounce(globalFilter, 500);

  const [fromDate, setFromDate] = useState(moment().startOf("month").toDate());
  const [toDate, setToDate] = useState(moment().endOf("month").toDate());

  const getListingData = async () => {
    setLoading(true);
    try {
      const payload = {
        from_date: fromDate ? moment(fromDate).format("YYYY-MM-DD") : null,
        to_date: toDate ? moment(toDate).format("YYYY-MM-DD") : null,
      };

      const response = await axiosApi.post(`/store/tills`, payload);

      if (response.data?.tills?.length > 0) {
        setFilteredList(response.data.tills);
      } else {
        setFilteredList([]);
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
  }, [debouncedSearch, res, fromDate, toDate]);

  const columnsData = [
    { field: "id", header: "Store ID" },
    { field: "name", header: "Store Name" },
    { field: "no_of_transactions", header: "Transactions" },
    {
      field: "today_collected",
      header: "Today Collected",
      body: (rowData) => rowData.today_collected?.toLocaleString(),
    },
    {
      field: "today_submitted",
      header: "Today Submitted",
      body: (rowData) => rowData.today_submitted?.toLocaleString(),
    },
    {
      field: "total_collected",
      header: "Total Collected",
      body: (rowData) => rowData.total_collected?.toLocaleString(),
    },
    {
      field: "total_submitted",
      header: "Total Submitted",
      body: (rowData) => rowData.total_submitted?.toLocaleString(),
    },
    {
      field: "balance",
      header: "Balance",
      body: (rowData) => rowData.balance?.toLocaleString(),
    },
  ];

  const exportCSVHandler = async () => {
    setLoading(true);
    try {
      const payload = {
        from_date: fromDate ? moment(fromDate).format("YYYY-MM-DD") : null,
        to_date: toDate ? moment(toDate).format("YYYY-MM-DD") : null,
      };
      const response = await axiosApi.post(`/store/tills`, payload);
      const data = response.data?.tills || [];
      if (!data.length) {
        toast.info("No records found to export for selected date range.");
        return;
      }

      exportToExcel(data, "Till Data");
    } catch (error) {
      toast.error("Failed to export data.");
      console.error("Export Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="grid align-items-center mb-3 p-2 justify-content-between gap-3">
        <div>
          <span className="p-input-icon-left">
            <i className="pi pi-search" />
            <InputText
              className="mbl_view"
              placeholder="Search"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
            />
          </span>
        </div>

        <div className="grid gap-3">
          <div className="custom-calendar">
            <Calendar
              placeholder="Select From Date"
              value={fromDate}
              onChange={(e) => setFromDate(e.value)}
              maxDate={toDate}
            />
            <span className="custom-calendar-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6c757d"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </span>
          </div>
          <div className="custom-calendar">
            <Calendar
              placeholder="Select To Date"
              value={toDate}
              onChange={(e) => setToDate(e.value)}
              minDate={fromDate}
            />
            <span className="custom-calendar-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6c757d"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </span>
          </div>

          <Button
            className="custom-btn export-excel secondary-button"
            label="Export Excel"
            icon="pi pi-window-maximize"
            onClick={exportCSVHandler}
          />
        </div>
      </div>

      {loading && (
        <div className="spinner-overlay">
          <Spinner />
        </div>
      )}

      <Dashboard
        fromDate={fromDate}
        toDate={toDate}
        loading={loading}
        setLoading={setLoading}
      />

      <div className="card card-container">
        <DataTable
          emptyMessage="No record found."
          value={filteredList}
          className="custom-data-table"
          scrollable
          globalFilter={globalFilter}
          paginator={filteredList?.length > 10}
          rows={10}
          paginatorTemplate="CurrentPageReport RowsPerPageDropdown FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
          currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
        >
          {columnsData.map((data, index) => (
            <Column
              key={index}
              field={data.field}
              header={data.header}
              body={data.body}
              // frozen={data.frozen}
            />
          ))}
        </DataTable>
      </div>
    </>
  );
}

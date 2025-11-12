import React, { useEffect, useState } from "react";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Column } from "primereact/column";
import EditAddForm from "./edit-add-form";
import Spinner from "../../../components/spinner";
import { axiosApi } from "../../../../services/axios_api";
import { toast } from "react-toastify";
import editIcon from "../../../../../assets/edit.png";
import Dots from "../../../../../assets/detail.png";
import { Tag } from "primereact/tag";
import { confirmDialog } from "primereact/confirmdialog";
import PaginatorComponent from "../../../components/paginator";
import useDebounce from "../../../components/hooks/useDebounce";
import { exportToExcel, formatDate } from "../../../components/helper";
import { InputText } from "primereact/inputtext";
import ChangePasswordForm from "./change-password-form";

export default function UserManagementScreen({}) {
  const [res, setRes] = useState([]);
  const [rowselect, setRowselect] = useState(null);
  const [editable, setEditable] = useState();
  const [loading, setLoading] = useState(false);
  const [filteredList, setFilteredList] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [globalFilter, setGlobalFilter] = useState("");
  const [selectedData, setSelectedData] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [expandedRows, setExpandedRows] = useState(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  const debouncedSearch = useDebounce(globalFilter, 500);

  const getListingData = async (pageNumber = 1, pageSize = rows) => {
    setLoading(true);
    try {
      const response = await axiosApi.get(`/user/paginated/`, {
        params: {
          pageNumber,
          pageSize,
          searchTerm: debouncedSearch || "",
        },
      });
      setFilteredList(response.data.items);
      setTotalRecords(response.data.totalCount);
    } catch (error) {
      toast.error("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (event) => {
    const { first, rows } = event;
    setFirst(first);
    setRows(rows);
    const pageNumber = first / rows + 1;
    getListingData(pageNumber, rows);
  };

  useEffect(() => {
    getListingData();
  }, [debouncedSearch, res]);

  const onHide = () => {
    setShowDialog(false);
  };

  const editAction = (rowData) => {
    setEditable(true);
    setIsEdit(true);
    setRowselect(rowData);
    setShowDialog(true);
  };

  const toggleDialogMode = (editMode = false, rowData = null) => {
    setShowDialog(true);
    setIsEdit(editMode);
    setRowselect(rowData);
    setEditable(editMode);

    if (!editMode) {
      setSelectedData(null);
      setRowselect(null);
    }
  };

  const toggleStatus = (rowData) => {
    confirmDialog({
      header: "User Status Confirmation",
      icon: "pi pi-info-circle",
      message: `Are you sure you want to ${
        rowData.isActive ? "deactivate" : "activate"
      } this user?`,
      accept: async () => {
        try {
          const response = await axiosApi.delete(`/User/delete/${rowData.id}`);

          const updatedUsers = filteredList.map((user) =>
            user.id === rowData.id
              ? { ...user, isActive: !rowData.isActive }
              : user
          );
          setFilteredList(updatedUsers);

          toast.success(
            `User ${
              rowData.isActive ? "deactivated" : "activated"
            } successfully`
          );
          setRes(response);
        } catch (error) {
          console.error("Error updating user status:", error);
          toast.error("Failed to update user status");
        }
      },
      reject: () => {},
    });
  };

  const actionTemplate = (rowData) => {
    const isActive = rowData?.isActive;
    return (
      <div className="action-buttons">
        <Button
          className=" p-button-edit p-0 mr-3"
          onClick={() => {
            editAction(rowData);
          }}
          aria-label="Edit"
        >
          <img src={editIcon} alt="Edit" />
        </Button>
        <div
          className={`toggle-switch ${isActive ? "active" : "inactive"}`}
          onClick={() => toggleStatus(rowData)}
        >
          <div className={`toggle-knob ${isActive ? "active" : "inactive"}`} />
        </div>
        <Button
          className="p-button-edit p-0 mr-3"
          onClick={() => {
            setSelectedUserId(rowData.id);
            setShowPasswordDialog(true);
          }}
        >
          <img src={Dots} alt="Change Password" />
        </Button>
      </div>
    );
  };

  const columnsData = [
    {
      field: "id",
      header: "ID",
    },
    {
      field: "userName",
      header: "User Name",
      body: (rowData) => rowData.userName || "--",
      frozen: true,
    },
    {
      field: "email",
      header: "Email",
      body: (rowData) => rowData.email || "--",
    },
    {
      field: "mobileNumber",
      header: "Mobile Number",
      body: (rowData) => rowData.mobileNumber || "--",
    },
    {
      field: "roleName",
      header: "Role",
      body: (rowData) => rowData.roleName || "--",
    },
    {
      field: "modifiedDate",
      header: " Date",
      body: (rowData) => formatDate(rowData.modifiedDate),
    },
    {
      field: "isActive",
      header: "Status",
      body: (rowData) =>
        rowData.isActive !== null ? (
          rowData.isActive ? (
            <Tag className="custom-success-tag" value="Active" />
          ) : (
            <Tag className="custom-danger-tag" value="Inactive" />
          )
        ) : (
          "--"
        ),
    },
    {
      header: "Action",
      body: actionTemplate,
    },
  ];

  const rowExpansionTemplate = (rowData) => {
    const nestedColumns = [
      { field: "accountTitle", header: "Account Title" },
      { field: "accountLevel", header: "Account Level" },
      {
        field: "isBlocked",
        header: "Blocked",
        body: (data) =>
          data.isBlocked ? (
            <Tag value="Yes" className="custom-tag-toll" />
          ) : (
            <Tag value="No" className="custom-tag-toll" />
          ),
      },
      {
        field: "forceLogout",
        header: "force Logout",
        body: (data) =>
          data.forceLogout ? (
            <Tag value="Yes" className="custom-tag-toll" />
          ) : (
            <Tag value="No" className="custom-tag-toll" />
          ),
      },
      {
        field: "emailVerified",
        header: "Email Verified",
        body: (data) =>
          data.emailVerified ? (
            <Tag value="Yes" className="custom-tag-toll" />
          ) : (
            <Tag value="No" className="custom-tag-toll" />
          ),
      },
      {
        field: "phoneNumberVerified",
        header: "Phone Verified",
        body: (data) =>
          data.phoneNumberVerified ? (
            <Tag value="Yes" className="custom-tag-toll" />
          ) : (
            <Tag value="No" className="custom-tag-toll" />
          ),
      },
    ];

    const nestedData = [rowData];

    return (
      <div className="p-3">
        <h6 className="mb-3">Account Details</h6>
        <DataTable
          value={nestedData}
          responsiveLayout="scroll"
          className="p-datatable-sm custom-nested-table"
        >
          {nestedColumns.map((data, index) => (
            <Column
              key={index}
              field={data.field}
              header={data.header}
              body={data.body}
            />
          ))}
        </DataTable>
      </div>
    );
  };

  const exportCSVHandler = async () => {
    setLoading(true);
    try {
      const response = await axiosApi.get(`/user/all`);
      const data = response.data;

      exportToExcel(data, "UsersData");
    } catch (error) {
      toast.error("Failed to export data.");
      console.error("Export Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog
        header={
          <div className="popup-header">
            <div className="popup-header-text">
              {isEdit ? "Edit User" : "Add New User"}
            </div>
          </div>
        }
        visible={showDialog}
        onHide={onHide}
        className="dialog-size"
      >
        <EditAddForm
          rowData={isEdit ? rowselect : null}
          setShowDialog={setShowDialog}
          getListingData={getListingData}
          showDialog={showDialog}
          editable={editable}
          onHide={onHide}
          formData={isEdit ? selectedData : null}
          setRes={setRes}
        />
      </Dialog>

      <Dialog
        header={
          <div className="popup-header">
            <div className="popup-header-text">Change Password</div>
          </div>
        }
        visible={showPasswordDialog}
        onHide={() => setShowPasswordDialog(false)}
        className="dialog-size"
      >
        <ChangePasswordForm
          userId={selectedUserId}
          onClose={() => setShowPasswordDialog(false)}
          setRes={setRes}
        />
      </Dialog>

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
          <Button
            className="custom-btn export-excel secondary-button"
            label="Export Excel"
            icon="pi pi-window-maximize"
            onClick={exportCSVHandler}
          />
          <Button
            label="Add New"
            icon="pi pi-plus"
            onClick={() => {
              toggleDialogMode(false, null);
            }}
            className="p-button"
          />
        </div>
      </div>

      {loading && (
        <div className="spinner-overlay">
          <Spinner />
        </div>
      )}

      <div className="card card-container">
        <DataTable
          emptyMessage="No record found."
          value={filteredList}
          className="custom-data-table"
          scrollable
          globalFilter={globalFilter}
          expandedRows={expandedRows}
          onRowToggle={(e) => setExpandedRows(e.data)}
          rowExpansionTemplate={rowExpansionTemplate}
          dataKey="id"
        >
          <Column expander />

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
        {totalRecords > 0 && (
          <PaginatorComponent
            first={first}
            rows={rows}
            totalRecords={totalRecords}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </>
  );
}

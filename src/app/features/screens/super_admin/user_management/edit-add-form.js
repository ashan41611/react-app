import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Dropdown } from "primereact/dropdown";
import { InputSwitch } from "primereact/inputswitch";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { axiosApi } from "../../../../services/axios_api";
import ActionButtons from "../../../components/action_buttons";

const EditAddForm = ({ onHide, editable, setRes, rowData, setShowDialog }) => {
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    const fetchRoles = async () => {
      setLoading(true);
      try {
        const response = await axiosApi.get(`/user/roles`);
        setRoles(response.data.dist);
      } catch (error) {
        toast.error("Failed to fetch roles data.");
      } finally {
        setLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Please enter a valid email address")
      .required("Email is required"),
    mobileNumber: Yup.string()
      .required("Mobile Number is required.")
      .matches(/^03\d{9}$/, "Must start with 03 and be 11 digits."),
    roleId: Yup.string().required("Please select a role."),
    accountTitle: Yup.string().required("Account title is required."),
    accountLevel: Yup.string().required("Account level is required."),
    ...(editable
      ? {
          oldPassword: Yup.string()
            .matches(/^\d{4}$/, "Must be 4 digits only.")
            .nullable(),
          newPassword: Yup.string().when("oldPassword", {
            is: (val) => val && val.length > 0,
            then: (schema) =>
              schema
                .required(
                  "New password is required when old password is entered."
                )
                .matches(/^\d{4}$/, "Must be 4 digits only."),
            otherwise: (schema) => schema.notRequired(),
          }),
        }
      : {
          password: Yup.string()
            .required("Password is required.")
            .matches(/^\d{4}$/, "Must be 4 digits only."),
          userName: Yup.string()
            .required("Username is required.")
            .matches(/^03\d{9}$/, "Must start with 03 and be 11 digits."),
        }),
  });

  const formik = useFormik({
    initialValues: {
      userName: rowData?.userName || "",
      mobileNumber: rowData?.mobileNumber || "",
      email: rowData?.email || "",
      password: "",
      oldPassword: "",
      newPassword: "",
      roleId: rowData?.roleId || "",
      accountTitle: rowData?.accountTitle || "",
      accountLevel: rowData?.accountLevel || "",
      isActive: rowData?.isActive ?? false,
      isBlocked: rowData?.isBlocked ?? false,
      forceLogout: rowData?.forceLogout ?? false,
    },
    validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        let payload;
        let response;

        if (editable) {
          payload = {
            Id: rowData.id,
            email: values.email,
            mobileNumber: values.mobileNumber,
            isActive: values.isActive,
            isBlocked: values.isBlocked,
            forceLogout: values.forceLogout,
            oldPassword: values.oldPassword || null,
            newPassword: values.newPassword || null,
            roleId: values.roleId,
            accountTitle: values.accountTitle || null,
            accountLevel: values.accountLevel || null,
          };

          response = await axiosApi.put("/User/update", payload);
        } else {
          payload = {
            userName: values.userName,
            roleId: values.roleId,
            email: values.email,
            mobileNumber: values.mobileNumber,
            password: values.password,
            accountTitle: values.accountTitle || null,
            accountLevel: values.accountLevel || null,
          };

          response = await axiosApi.post("/User/add", payload);
        }

        if (response.status === 200 && !response.data) {
          toast.success(
            editable ? "User updated successfully!" : "User added successfully!"
          );
        } else if (response.data?.responseCode === "200") {
          toast.success(response.data?.responseDescription || "Success");
        } else {
          toast.error(
            response.data?.responseDescription || "Something went wrong"
          );
        }

        setRes(response);
        setShowDialog(false);
      } catch (error) {
        if (error.response?.status === 409) {
          toast.error(error.response?.data || "Something went wrong");
        } else {
          toast.error(
            error.response?.data?.message ||
              "An error occurred. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="main-form">
      <form onSubmit={formik.handleSubmit}>
        <div className="p-fluid formgrid grid">
          {!editable && (
            <>
              <div className="field col-12 md:col-6">
                <label>
                  User Name <span className="text-danger">*</span>
                </label>
                <InputText
                  id="userName"
                  name="userName"
                  maxLength={11}
                  placeholder="Enter Username (Numeric)"
                  value={formik.values.userName}
                  onChange={(e) => {
                    const sanitized = e.target.value.replace(/[^0-9]/g, "");
                    formik.setFieldValue("userName", sanitized);
                  }}
                />
                {formik.touched.userName && formik.errors.userName && (
                  <small className="p-error">{formik.errors.userName}</small>
                )}
              </div>

              <div className="field col-12 md:col-6">
                <label>
                  Password <span className="text-danger">*</span>
                </label>
                <Password
                  id="password"
                  name="password"
                  value={formik.values.password}
                  placeholder="4-digit Password"
                  feedback={false}
                  toggleMask
                  maxLength={4}
                  onChange={(e) => {
                    const sanitized = e.target.value.replace(/[^0-9]/g, "");
                    formik.setFieldValue("password", sanitized);
                  }}
                />
                {formik.touched.password && formik.errors.password && (
                  <small className="p-error">{formik.errors.password}</small>
                )}
              </div>
            </>
          )}

          <div className="field col-12 md:col-6">
            <label>
              Mobile Number <span className="text-danger">*</span>
            </label>
            <InputText
              id="mobileNumber"
              name="mobileNumber"
              maxLength={11}
              placeholder="Enter Mobile Number"
              value={formik.values.mobileNumber}
              onChange={(e) => {
                const sanitized = e.target.value.replace(/[^0-9]/g, "");
                formik.setFieldValue("mobileNumber", sanitized);
              }}
            />
            {formik.touched.mobileNumber && formik.errors.mobileNumber && (
              <small className="p-error">{formik.errors.mobileNumber}</small>
            )}
          </div>

          <div className="field col-12 md:col-6">
            <label>
              Email <span className="text-danger">*</span>
            </label>
            <InputText
              id="email"
              name="email"
              type="email"
              value={formik.values.email}
              placeholder="Enter Email"
              onChange={formik.handleChange}
            />
            {formik.touched.email && formik.errors.email && (
              <small className="p-error">{formik.errors.email}</small>
            )}
          </div>

          <div className="field col-12 md:col-6">
            <label>
              Role <span className="text-danger">*</span>
            </label>
            <Dropdown
              filter
              id="roleId"
              name="roleId"
              value={formik.values.roleId}
              onChange={formik.handleChange}
              options={roles.map((r) => ({ label: r.name, value: r.id }))}
              placeholder="Select Role"
            />
            {formik.touched.roleId && formik.errors.roleId && (
              <small className="p-error">{formik.errors.roleId}</small>
            )}
          </div>
          <div className="field col-12 md:col-6">
            <label>Account Title</label>
            <InputText
              id="accountTitle"
              name="accountTitle"
              value={formik.values.accountTitle}
              placeholder="Enter Account Title (optional)"
              onChange={formik.handleChange}
            />
          </div>

          <div className="field col-12 md:col-6">
            <label>Account Level</label>
            <InputText
              id="accountLevel"
              name="accountLevel"
              value={formik.values.accountLevel}
              placeholder="Enter Account Level (optional)"
              onChange={formik.handleChange}
            />
          </div>

          {editable && (
            <>
              <div className="field col-12 md:col-6">
                <label>Old Password</label>
                <Password
                  id="oldPassword"
                  name="oldPassword"
                  feedback={false}
                  toggleMask
                  maxLength={4}
                  placeholder="Enter Old Password"
                  value={formik.values.oldPassword}
                  onChange={(e) => {
                    const sanitized = e.target.value.replace(/[^0-9]/g, "");
                    formik.setFieldValue("oldPassword", sanitized);
                  }}
                />
                {formik.touched.oldPassword && formik.errors.oldPassword && (
                  <small className="p-error">{formik.errors.oldPassword}</small>
                )}
              </div>

              <div className="field col-12 md:col-6">
                <label>New Password</label>
                <Password
                  id="newPassword"
                  name="newPassword"
                  feedback={false}
                  toggleMask
                  maxLength={4}
                  placeholder="Enter New Password"
                  value={formik.values.newPassword}
                  onChange={(e) => {
                    const sanitized = e.target.value.replace(/[^0-9]/g, "");
                    formik.setFieldValue("newPassword", sanitized);
                  }}
                />
                {formik.touched.newPassword && formik.errors.newPassword && (
                  <small className="p-error">{formik.errors.newPassword}</small>
                )}
              </div>

              <div className="field col-12 md:col-6">
                <label>Active</label>
                <div>
                  <InputSwitch
                    checked={formik.values.isActive}
                    onChange={(e) => formik.setFieldValue("isActive", e.value)}
                  />
                </div>
              </div>

              <div className="field col-12 md:col-6">
                <label>Blocked</label>
                <div>
                  <InputSwitch
                    checked={formik.values.isBlocked}
                    onChange={(e) => formik.setFieldValue("isBlocked", e.value)}
                  />
                </div>
              </div>

              <div className="field col-12 md:col-6">
                <label>Force Logout</label>
                <div>
                  <InputSwitch
                    checked={formik.values.forceLogout}
                    onChange={(e) =>
                      formik.setFieldValue("forceLogout", e.value)
                    }
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="form-buttons mt-4">
          <ActionButtons
            loading={loading}
            onCancel={onHide}
            onSave={formik.handleSubmit}
            saveLabel={editable ? "Update Changes" : "Save Changes"}
            showSave={true}
            cancelLabel="Cancel"
          />
        </div>
      </form>
    </div>
  );
};

export default EditAddForm;

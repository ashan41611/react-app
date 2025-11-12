import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Password } from "primereact/password";
import { axiosApi } from "../../../../services/axios_api";
import { toast } from "react-toastify";
import ActionButtons from "app/features/components/action_buttons";

const ChangePasswordForm = ({ userId, onClose, setRes }) => {
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      oldPassword: "",
      newPassword: "",
    },
    validationSchema: Yup.object({
      oldPassword: Yup.string().required("Old password is required"),
      newPassword: Yup.string().required("New password is required"),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const payload = {
          Id: userId,
          oldPassword: values.oldPassword,
          newPassword: values.newPassword,
        };

        const response = await axiosApi.post("/User/change-pwd", payload);

        if (response.status === 200 && !response.data) {
          toast.success("Password changed successfully!");
        } else if (response.data?.responseCode === "200") {
          toast.success(
            response.data?.responseDescription ||
              "Password updated successfully!"
          );
        } else {
          toast.error(
            response.data?.responseDescription || "Something went wrong"
          );
        }

        setRes(response);
        onClose();
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to update password."
        );
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <div className="p-fluid grid formgrid">
        <div className="field col-12">
          <label htmlFor="oldPassword">
            Old Password <span className="text-danger">*</span>
          </label>
          <Password
            id="oldPassword"
            name="oldPassword"
            value={formik.values.oldPassword}
            onChange={formik.handleChange}
            toggleMask
            feedback={false}
            maxLength={4}
            placeholder="Enter Old Password"
          />
          {formik.touched.oldPassword && formik.errors.oldPassword && (
            <small className="p-error">{formik.errors.oldPassword}</small>
          )}
        </div>

        <div className="field col-12">
          <label htmlFor="newPassword">
            New Password <span className="text-danger">*</span>
          </label>
          <Password
            id="newPassword"
            name="newPassword"
            value={formik.values.newPassword}
            onChange={formik.handleChange}
            toggleMask
            feedback={false}
            maxLength={4}
            placeholder="Enter New Password"
          />
          {formik.touched.newPassword && formik.errors.newPassword && (
            <small className="p-error">{formik.errors.newPassword}</small>
          )}
        </div>
      </div>
      <div className="form-buttons mt-4">
        <ActionButtons
          loading={loading}
          onCancel={onClose}
          onSave={formik.handleSubmit}
          saveLabel="Change Password"
          showSave={true}
          cancelLabel="Cancel"
        />
      </div>
    </form>
  );
};

export default ChangePasswordForm;

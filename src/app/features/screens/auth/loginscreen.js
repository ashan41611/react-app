import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import config from "../../../../config";
import { toast } from "react-toastify";
import logoBg from "../../../../assets/login-bg.png";
import logo from "../../../../assets/logo.png";
import { useAuth } from "app/services/auth";

export default function LoginScreen() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [loading, setLoading] = useState(false);

  const validationSchema = Yup.object({
    username: Yup.string().required("Username is required."),
    password: Yup.string().required("Password is required."),
  });

  const formik = useFormik({
    validationSchema,
    initialValues: {
      username: "",
      password: "",
    },
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${config.baseUrl}/Auth/login`,
          values,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (response.status === 200 && response.data?.statusCode === "200") {
          const { user, tokens } = response.data.dist;

          if (tokens?.accessToken) {
            login(user, tokens);

            toast.success("User logged in successfully.");

            const role = user?.roleName;

            // console.log(role, "loginRole");

            setTimeout(() => {
              if (role === "SuperAdmin") navigate("/");
              else if (role === "MERCHANT-ACCOUNT")
                navigate("/merchant-summary");
              else if (role === "STORE-ACCOUNT") navigate("/stores-record");
              else if (role === "TERMINAL-ACCOUNT") navigate("/till-record");
              else navigate("/");
            }, 1000);
          } else {
            toast.error("Login failed: no token returned.");
          }
        } else {
          toast.error(
            response.data?.statusMessage ||
              "Login failed. Please check your credentials."
          );
        }
      } catch (error) {
        console.error("Login error:", error);
        if (error.response?.data?.statusMessage) {
          toast.error(error.response.data.statusMessage);
        } else {
          toast.error("Login failed due to a network issue. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="auth_main">
      <img src={logoBg} className="bg-image" />

      <div className="auth_login_box">
        <img src={logo} alt="Logo" className="mb-5" />
        <div className="auth-logo">
          <h2 className="auth-welcome">Login!</h2>
        </div>
        <p className="sub-text mt-3 text-align-center">
          Enter your personal data to create your account.
        </p>

        <form
          onSubmit={formik.handleSubmit}
          className="p-fluid justify-content-center align-items-left mt-5"
        >
          <div className="p-field mb-4">
            <label htmlFor="username" className="block mb-2">
              Username
            </label>
            <InputText
              id="username"
              name="username"
              placeholder="Enter username"
              maxLength={11}
              className="w-full"
              value={formik.values.username}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.username && formik.errors.username && (
              <small className="p-error">{formik.errors.username}</small>
            )}
          </div>

          <div className="p-field mb-4">
            <label htmlFor="password" className="block mb-2">
              Password
            </label>
            <Password
              id="password"
              name="password"
              placeholder="Enter password"
              feedback={false}
              toggleMask
              className="w-full"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.password && formik.errors.password && (
              <small className="p-error">{formik.errors.password}</small>
            )}
          </div>

          <Button
            type="submit"
            className="customButton"
            label="Log In"
            loading={loading}
          />
        </form>
      </div>
    </div>
  );
}

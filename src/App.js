import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import LoginScreen from "./app/features/screens/auth/loginscreen";
import DashboardLayout from "./layout/layout";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "primeflex/primeflex.css";
import "react-toastify/dist/ReactToastify.css";
import "./styles/app.scss";
import "./styles/form.scss";
import "./styles/login.scss";
import "./styles/dashboard.scss";
import "./styles/topbar.scss";
import "./styles/menu.scss";
import "./styles/file-input-custom.scss";

import NotFoundPage from "./app/features/components/not_found";
import DashboardScreen from "./app/features/screens/super_admin/dashboard/dashboard";
import UserManagementScreen from "./app/features/screens/super_admin/user_management/user_management";
import MerchantSummaryScreen from "app/features/screens/merchant_account/merchnat_summary/merchant_summary";
import StoreRecordScreen from "app/features/screens/store_account/store_record/store_record";
import TillRecordScreen from "app/features/screens/terminal_account/till_record/till_record";
import NotificationScreen from "app/features/screens/notification/notification";
import Spinner from "app/features/components/spinner";
import { useAuth } from "app/services/auth";

const App = () => {
  const { accessToken, userInfo, role } = useAuth();
  // console.log(role, "appRolee");

  if (accessToken && (!userInfo || !role)) {
    return (
      <div className="spinner-overlay">
        <Spinner />
      </div>
    );
  }

  const ProtectedRoute = ({ children }) => {
    return accessToken ? children : <Navigate to="/login" />;
  };

  const LoginRedirect = () => {
    if (!accessToken) return <LoginScreen />;

    if (!role) {
      return (
        <div className="spinner-overlay">
          <Spinner />
        </div>
      );
    }

    switch (role) {
      case "SuperAdmin":
        return <Navigate to="/" />;
      case "MERCHANT-ACCOUNT":
        return <Navigate to="/merchant-summary" />;
      case "STORE-ACCOUNT":
        return <Navigate to="/stores-record" />;
      case "TERMINAL-ACCOUNT":
        return <Navigate to="/till-record" />;
      default:
        return <Navigate to="/" />;
    }
  };

  return (
    <>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginRedirect />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {role === "SuperAdmin" && (
            <>
              <Route path="/" element={<DashboardScreen />} />
              <Route
                path="/user-management"
                element={<UserManagementScreen />}
              />
              <Route path="/notifications" element={<NotificationScreen />} />
            </>
          )}

          {role === "MERCHANT-ACCOUNT" && (
            <Route
              path="/merchant-summary"
              element={<MerchantSummaryScreen />}
            />
          )}

          {role === "STORE-ACCOUNT" && (
            <Route path="/stores-record" element={<StoreRecordScreen />} />
          )}

          {role === "TERMINAL-ACCOUNT" && (
            <Route path="/till-record" element={<TillRecordScreen />} />
          )}
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
};

export default App;

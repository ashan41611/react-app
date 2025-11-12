// src/components/ProtectedRoute.js
import React from "react";
import { Navigate } from "react-router-dom";

// Fallback component
export const NotPermitted = () => (
  <div className="not-permitted">
    <h2>Not Permitted</h2>
    <p>You do not have permission to access this page.</p>
  </div>
);

const ProtectedRoute = ({
  element: Component,
  permission,
  fallback = <NotPermitted />,
  permissions,
}) => {
  const hasPermission = permissions?.some(
    (p) => p?.moduleName === permission && p.view === true
  );
  return hasPermission ? <Component /> : fallback;
};

export default ProtectedRoute;

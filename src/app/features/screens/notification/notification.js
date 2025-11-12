import React, { useEffect, useState } from "react";
import Spinner from "../../components/spinner";
import { axiosApi } from "../../../services/axios_api";

export default function NotificationScreen({}) {
  const [loading, setLoading] = useState(false);

  return (
    <>
      {loading && (
        <div className="spinner-overlay">
          <Spinner />
        </div>
      )}
    </>
  );
}

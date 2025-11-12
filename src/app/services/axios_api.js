import axios from "axios";
import config from "../../config";

const DEFAULT_HEADERS = {
  Accept: "application/json",
  "Content-Type": "application/json",
};

const axiosApi = axios.create({
  baseURL: config.baseUrl,
  headers: { ...DEFAULT_HEADERS },
});

axiosApi.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("accessToken");
    // console.log("Sending Access Token:", accessToken);

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    if (!config.headers["Content-Type"]) {
      config.headers["Content-Type"] = DEFAULT_HEADERS["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const newAccessToken = await refreshAccessToken();
        if (newAccessToken) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosApi(originalRequest);
        }
      } catch (refreshError) {
        console.error("Token refresh failed:", refreshError);
        handleLogout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem("refreshToken");
  const accessToken = localStorage.getItem("accessToken");

  if (!refreshToken) {
    console.error("No refresh token found.");
    handleLogout();
    return "";
  }

  try {
    const { data } = await axios.post(
      `${config.baseUrl}/Authentication/refresh-token`,
      {
        token: accessToken,
      }
    );

    const newAccessToken = data?.token;
    if (newAccessToken) {
      localStorage.setItem("accessToken", newAccessToken);
      return newAccessToken;
    } else {
      throw new Error("Invalid token response");
    }
  } catch (error) {
    console.error("Error refreshing access token:", error);
    handleLogout();
    return "";
  }
};

const handleLogout = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  window.location.href = "/login";
};

export { axiosApi, refreshAccessToken };

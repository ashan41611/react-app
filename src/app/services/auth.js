import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(() => {
    const stored = localStorage.getItem("userInfo");
    return stored ? JSON.parse(stored) : null;
  });

  const [accessToken, setAccessToken] = useState(
    localStorage.getItem("accessToken") || null
  );

  const [refreshToken, setRefreshToken] = useState(
    localStorage.getItem("refreshToken") || null
  );

  const role = userInfo?.roleName || null;

  const login = (user, tokens) => {
    setUserInfo(user);
    setAccessToken(tokens.accessToken);
    setRefreshToken(tokens.refreshToken);

    localStorage.setItem("userInfo", JSON.stringify(user));
    localStorage.setItem("accessToken", tokens.accessToken);
    localStorage.setItem("refreshToken", tokens.refreshToken);
  };

  const logout = () => {
    setUserInfo(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.clear();
  };

  const value = {
    userInfo,
    accessToken,
    refreshToken,
    role,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

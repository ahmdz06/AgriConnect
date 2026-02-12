import React, { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";

const AuthContext = createContext(null);

const TOKEN_KEY = "agri_access_token";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setLoading(false);
      return;
    }

    setToken(storedToken);

    apiRequest("/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${storedToken}`,
      },
      skipAuthHeader: true,
    })
      .then((user) => {
        setCurrentUser(user);
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setCurrentUser(null);
        setLoading(false);
      });
  }, []);

  const performLogin = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();

    const tokenResponse = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: normalizedEmail, password }),
      skipAuthHeader: true,
    });

    const accessToken = tokenResponse.access_token;
    localStorage.setItem(TOKEN_KEY, accessToken);
    setToken(accessToken);

    const user = await apiRequest("/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      skipAuthHeader: true,
    });

    setCurrentUser(user);
    return user;
  };

  const registerFarmer = async (data) => {
    await apiRequest("/auth/register/farmer", {
      method: "POST",
      body: JSON.stringify(data),
      skipAuthHeader: true,
    });
    return performLogin(data.email, data.password);
  };

  const registerBuyer = async (data) => {
    await apiRequest("/auth/register/buyer", {
      method: "POST",
      body: JSON.stringify(data),
      skipAuthHeader: true,
    });
    return performLogin(data.email, data.password);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    token,
    loading,
    login: performLogin,
    registerFarmer,
    registerBuyer,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}


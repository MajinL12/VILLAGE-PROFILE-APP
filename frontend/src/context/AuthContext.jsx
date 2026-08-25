import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedAdmin = localStorage.getItem("admin_data");
    const token = localStorage.getItem("token");
    if (savedAdmin && token) {
      setAdmin(JSON.parse(savedAdmin));
    }
    setLoading(false);
  }, []);

  const loginUser = (token, adminData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("admin_data", JSON.stringify(adminData));
    setAdmin(adminData);
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin_data");
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, setAdmin, loginUser, logoutUser, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
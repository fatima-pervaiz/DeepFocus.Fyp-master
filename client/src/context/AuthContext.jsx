import { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";

// Create custom axios instance for the application to handle token interceptors cleanly
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  timeout: 15000,
});

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set up request interceptor to attach JWT token
  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("deepfocus_token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => {
      api.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  // Check if user is logged in on mount
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("deepfocus_token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get("/api/auth/me");
        setUser(res.data);
      } catch (err) {
        console.error("[AuthContext] Failed to load user profile:", err.message);
        localStorage.removeItem("deepfocus_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (emailOrUsername, password) => {
    try {
      const res = await api.post("/api/auth/login", { emailOrUsername, password });
      localStorage.setItem("deepfocus_token", res.data.token);
      setUser({
        _id: res.data._id,
        username: res.data.username,
        email: res.data.email,
      });
      return res.data;
    } catch (err) {
      const errorObj = new Error(err.response?.data?.message || "Invalid login credentials");
      errorObj.requiresVerification = err.response?.data?.requiresVerification;
      errorObj.email = err.response?.data?.email;
      throw errorObj;
    }
  };

  const register = async (username, email, password) => {
    try {
      const res = await api.post("/api/auth/register", { username, email, password });
      if (res.data?.requiresVerification) {
        return res.data;
      }
      localStorage.setItem("deepfocus_token", res.data.token);
      setUser({
        _id: res.data._id,
        username: res.data.username,
        email: res.data.email,
      });
      return res.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || "Signup failed");
    }
  };

  const verifyEmail = async (email, otp) => {
    try {
      const res = await api.post("/api/auth/verify-email", { email, otp });
      if (res.data?.token) {
        localStorage.setItem("deepfocus_token", res.data.token);
        setUser({
          _id: res.data._id,
          username: res.data.username,
          email: res.data.email,
        });
      }
      return res.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || "Verification failed");
    }
  };

  const resendOtp = async (email) => {
    try {
      const res = await api.post("/api/auth/resend-otp", { email });
      return res.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || "Failed to resend OTP");
    }
  };

  const forgotPassword = async (email) => {
    try {
      const res = await api.post("/api/auth/forgot-password", { email });
      return res.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || "Forgot password request failed");
    }
  };

  const resetPassword = async (email, otp, newPassword) => {
    try {
      const res = await api.post("/api/auth/reset-password", { email, otp, newPassword });
      return res.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || "Reset password failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("deepfocus_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, resendOtp, forgotPassword, resetPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

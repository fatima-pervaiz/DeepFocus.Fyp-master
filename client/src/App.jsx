import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import SearchPage from "./pages/SearchPage";
import WatchPage from "./pages/WatchPage";
import ArticlePage from "./pages/ArticlePage";
import CoursePage from "./pages/CoursePage";
import ProductivityPage from "./pages/ProductivityPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import WelcomePage from "./pages/WelcomePage";
import VerifyPage from "./pages/VerifyPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* ── Public: Welcome / Landing ── */}
      <Route path="/welcome" element={<WelcomePage />} />

      {/* ── Public: Auth ── */}
      <Route
        path="/login"
        element={
          <>
            <Navbar />
            <LoginPage />
          </>
        }
      />
      <Route
        path="/register"
        element={
          <>
            <Navbar />
            <RegisterPage />
          </>
        }
      />
      <Route
        path="/verify"
        element={
          <>
            <Navbar />
            <VerifyPage />
          </>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <>
            <Navbar />
            <ForgotPasswordPage />
          </>
        }
      />

      {/* ── Protected Student Routes (with Navbar) ── */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Navbar />
            <SearchPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/watch/:videoId"
        element={
          <ProtectedRoute>
            <Navbar />
            <WatchPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/article/:articleId"
        element={
          <ProtectedRoute>
            <Navbar />
            <ArticlePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/course/:courseId"
        element={
          <ProtectedRoute>
            <Navbar />
            <CoursePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/productivity"
        element={
          <ProtectedRoute>
            <Navbar />
            <ProductivityPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;

import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Route, Routes, useNavigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Home/Dashboard";
import UserProvider from "./context/userContext";

const InterviewPrep = lazy(() => import("./pages/interviewPrep/interviewPrep"));

function AuthPage({ page }) {
  const navigate = useNavigate();
  const Form = page === "login" ? Login : SignUp;
  return <main className="auth-page"><Form setCurrentPage={(next) => navigate(`/${next}`)} /></main>;
}

const App = () => {
  return (
    <UserProvider>
      <div>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage page="login" />} />
            <Route path="/signup" element={<AuthPage page="signup" />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/interview-prep/:sessionId"
              element={<Suspense fallback={<p className="site-shell workspace-state" role="status">Loading practice…</p>}><InterviewPrep /></Suspense>}
            />
          </Routes>
        </Router>
        <Toaster
          toastOptions={{
            className: "",
            style: {
              fontSize: "13px",
            },
          }}
        />
      </div>
    </UserProvider>
  );
};

export default App;

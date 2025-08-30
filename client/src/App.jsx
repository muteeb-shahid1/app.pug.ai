// src/App.jsx
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
// import BootstrapAuth from "./BootstrapAuth"; // runs once in main.jsx

import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import InviteCode from "./pages/InviteCode";
import ForgotPassword from "./pages/ForgotPassword";
import HomePage from "./pages/Home";
import CreateProfile from "./pages/CreateProfile";
import ResetPassword from "./pages/ResetPasswordRequest";
import Preferences from "./pages/Preferences";
import ProfileStatus from "./pages/ProfileStatus";
import AdminDashboard from "./pages/AdminDashboard";
import EventsPage from "./pages/EventsPage";
import PublicProfile from "./pages/PublicProfile";
import IncomingRequests from "./pages/IncomingRequests";
import ChatPage from "./pages/ChatPage";
import WaitingPage from "./pages/WaitingPage";
import EmailVerification from "./pages/EmailVerification";
import ResetPasswordConfirm from "./pages/ResetPasswordConfirm";
import Landing from "./pages/Landing";
import SignUpPhone from "./pages/SignUpPhone";
import SignUpPassword from "./pages/SignUpPassword";
import AuthAction from "./pages/AuthAction";
import Welcome from "./pages/Welcome";
import ApproachHomePage from "./pages/ApproachHomePage";

import ThemeToggle from "./components/ThemeToggle";
import PortfolioAgentPreview from "./pages/PortfolioAgentPreview";
import PortfolioAgent from "./pages/PortfolioAgent";
import PortfolioPublic from "./pages/PortfolioPublic";
import CareerPortfolio from "./pages/CareerPortfolio";
import AdminRoute from "./routes/AdminRoute";
// import AdminDashboard from "./pages/AdminDashboard";
import OpenJobs from "./pages/OpenJobs";
// import PortfolioV2 from "../components/PortfolioV2";


const pageVariants = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
  exit: { opacity: 0, y: -60, transition: { duration: 0.35, ease: "easeIn" } },
};

function Page({ children }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    // Keep the page background & theming from your index.css body/html,
    // but no header. Just the floating theme toggle:
    <>
      <ThemeToggle />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/signup" element={<Page><SignUp /></Page>} />
          <Route path="/login" element={<Page><Login /></Page>} />
          <Route path="/invite" element={<Page><InviteCode /></Page>} />
          <Route path="/forgot-password" element={<Page><ForgotPassword /></Page>} />
          <Route path="/home" element={<Page><HomePage /></Page>} />
          <Route path="/create-profile" element={<Page><CreateProfile /></Page>} />
          <Route path="/reset" element={<Page><ResetPassword /></Page>} />
          <Route path="/reset/confirm" element={<Page><ResetPasswordConfirm /></Page>} />
          <Route path="/preferences" element={<Page><Preferences /></Page>} />
          <Route path="/profile-status" element={<Page><ProfileStatus /></Page>} />
          <Route path="/admin-dashboard" element={<Page><AdminDashboard /></Page>} />
          <Route path="/events" element={<Page><EventsPage /></Page>} />
          <Route path="/profile/:id" element={<Page><PublicProfile /></Page>} />
          <Route path="/requests" element={<Page><IncomingRequests /></Page>} />
          <Route path="/chat/:chatId" element={<Page><ChatPage /></Page>} />
          <Route path="/waiting" element={<Page><WaitingPage /></Page>} />
          <Route path="/verify-email" element={<Page><EmailVerification /></Page>} />
          <Route path="/welcome" element={<Page><Welcome /></Page>} />
          <Route path="/signup/phone" element={<Page><SignUpPhone /></Page>} />
          <Route path="/signup/password" element={<SignUpPassword />} />
          <Route path="/auth-action" element={<AuthAction />} />
          <Route path="/" element={<Page><Landing /></Page>} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/approach" element={<Page><ApproachHomePage /></Page>} />
          <Route path="/portfolio-agent-preview" element={<Page><PortfolioAgentPreview /></Page>} />
          <Route path="/portfolio-agent" element={<Page><PortfolioAgent /></Page>} />
          <Route path="/p/:slug" element={<Page><PortfolioPublic /></Page>} />
          <Route path="/career/portfolio/:slug" element={<Page><CareerPortfolio /></Page>} />
          <Route path="/admin" element={<Page>
            <AdminRoute>  <AdminDashboard /></AdminRoute>
          </Page>} />
          <Route path="/career/jobs" element={<Page><OpenJobs /></Page>} />
          {/* <Route path="portfolio-v2" element={<Page><PortfolioV2 /></Page>} /> */}
         


        </Routes>
      </AnimatePresence>
    </>
  );
}

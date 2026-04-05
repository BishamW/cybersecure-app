import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PhoneFrame from './components/layout/PhoneFrame';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import VerifyOTPPage from './pages/VerifyOTPPage';
import PinSetupPage from './pages/PinSetupPage';
import PinVerifyPage from './pages/PinVerifyPage';
import HomePage from './pages/HomePage';
import QuizPage from './pages/QuizPage';
import LessonsPage from './pages/LessonsPage';
import SettingsPage from './pages/SettingsPage';
import ChangePasswordPage from './pages/ChangePasswordPage';

const ProtectedRoute = ({ children }) => {
  const { token, pinVerified, user } = useAuth();
  if (!token) return <Navigate to="/login" />;
  if (!pinVerified) return <Navigate to="/pin-verify" />;
  return children;
};

export default function App() {
  return (
    <PhoneFrame>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verify-otp" element={<VerifyOTPPage />} />
        <Route path="/pin-setup" element={<PinSetupPage />} />
        <Route path="/pin-verify" element={<PinVerifyPage />} />
        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/quiz" element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />
        <Route path="/lessons" element={<ProtectedRoute><LessonsPage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/change-password" element={<ProtectedRoute><ChangePasswordPage /></ProtectedRoute>} />
      </Routes>
    </PhoneFrame>
  );
}
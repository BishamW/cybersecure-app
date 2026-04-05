import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';

export default function VerifyOTPPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const verifyEmail = async () => {
    setError(''); setLoading(true);
    try {
      await api.post('/auth/verify-email-otp', { userId: state?.userId, otp: emailOtp });
      setEmailVerified(true);
      setSuccess('Email verified!');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const verifyPhone = async () => {
    setError(''); setLoading(true);
    try {
      await api.post('/auth/verify-phone-otp', { userId: state?.userId, otp: phoneOtp });
      setPhoneVerified(true);
      setSuccess('Both verified!');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const resendOtp = async (type) => {
    setResending(true);
    try {
      await api.post('/auth/resend-otp', { userId: state?.userId, type });
      setSuccess(`New ${type} OTP sent!`);
    } catch (err) {
      setError('Failed to resend OTP');
    } finally { setResending(false); }
  };

  return (
    <div className="auth-screen">
      <div className="auth-logo">
        <span className="shield">✉️</span>
        <h2>Verify your account</h2>
        <p>We sent codes to your email and phone</p>
      </div>

      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      {!emailVerified ? (
        <>
          <div className="input-group">
            <label>📧 Email OTP (sent to {state?.email})</label>
            <input
              placeholder="Enter 6-digit code"
              value={emailOtp}
              onChange={e => setEmailOtp(e.target.value)}
              maxLength={6}
              style={{ letterSpacing: 8, fontSize: 22, textAlign: 'center' }}
            />
          </div>
          <button className="btn-primary" onClick={verifyEmail}
            disabled={loading || emailOtp.length !== 6}>
            {loading ? 'Verifying...' : 'Verify Email OTP'}
          </button>
          <button className="btn-secondary" onClick={() => resendOtp('email')} disabled={resending}>
            {resending ? 'Sending...' : 'Resend Email OTP'}
          </button>
        </>
      ) : !phoneVerified ? (
        <>
          <div className="success-msg">✅ Email verified successfully</div>
          <div className="input-group">
            <label>📱 Phone OTP (sent to your phone)</label>
            <input
              placeholder="Enter 6-digit code"
              value={phoneOtp}
              onChange={e => setPhoneOtp(e.target.value)}
              maxLength={6}
              style={{ letterSpacing: 8, fontSize: 22, textAlign: 'center' }}
            />
          </div>
          <button className="btn-primary" onClick={verifyPhone}
            disabled={loading || phoneOtp.length !== 6}>
            {loading ? 'Verifying...' : 'Verify Phone OTP'}
          </button>
          <button className="btn-secondary" onClick={() => resendOtp('phone')} disabled={resending}>
            Resend Phone OTP
          </button>
        </>
      ) : (
        <>
          <div className="success-msg">✅ Email verified</div>
          <div className="success-msg">✅ Phone verified</div>
          <button className="btn-primary" onClick={() => navigate('/login')}>
            Continue to Login →
          </button>
        </>
      )}
    </div>
  );
}
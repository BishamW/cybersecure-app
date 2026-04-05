import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Footer from '../components/layout/Footer';


const getStrengthColor = (score) => {
  if (score <= 1) return '#ff3b30';
  if (score <= 2) return '#ff9500';
  if (score <= 3) return '#ffcc00';
  return '#34c759';
};

const getStrengthLabel = (score) => {
  if (score <= 1) return 'Very Weak';
  if (score <= 2) return 'Weak';
  if (score <= 3) return 'Fair';
  if (score <= 4) return 'Strong';
  return 'Very Strong';
};

const ALLOWED_DOMAINS = [
  'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com',
  'icloud.com', 'me.com', 'mac.com', 'protonmail.com', 'proton.me',
  'tutanota.com', 'zoho.com', 'aol.com', 'ymail.com', 'msn.com',
  'googlemail.com', 'mail.com', 'gmx.com', 'gmx.net', 'yandex.com',
  'rediffmail.com', 'inbox.com', 'fastmail.com', 'hey.com',
  'edu.np', 'ac.np', 'edu', 'ac.uk', 'edu.au'
];

export default function SignupPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', phone: '', password: '', confirm: '' });
  const [strength, setStrength] = useState(0);
  const [feedback, setFeedback] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const checkStrength = (pass) => {
    let score = 0;
    const fb = [];
    if (pass.length >= 8) score++; else fb.push('At least 8 characters');
    if (/[A-Z]/.test(pass)) score++; else fb.push('Add uppercase letter');
    if (/[a-z]/.test(pass)) score++; else fb.push('Add lowercase letter');
    if (/[0-9]/.test(pass)) score++; else fb.push('Add a number');
    if (/[^A-Za-z0-9]/.test(pass)) score++; else fb.push('Add special character (!@#$...)');
    setStrength(score);
    setFeedback(fb);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (e.target.name === 'password') checkStrength(e.target.value);
  };

  const handleSubmit = async () => {
    setError('');

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      return setError('Invalid email format');
    }

    // Email domain check
    const emailDomain = form.email.split('@')[1]?.toLowerCase();
    if (!emailDomain || !ALLOWED_DOMAINS.includes(emailDomain)) {
      return setError(`"${emailDomain}" is not a valid email provider. Please use Gmail, Yahoo, Outlook, or similar.`);
    }

    if (form.password !== form.confirm) {
      return setError('Passwords do not match');
    }
    if (strength < 3) {
      return setError('Please choose a stronger password');
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/signup', {
        username: form.username,
        email: form.email,
        phone: form.phone,
        password: form.password
      });
      navigate('/verify-otp', {
        state: {
          userId: res.data.userId,
          email: form.email,
          devEmailOtp: res.data.devEmailOtp,
          devPhoneOtp: res.data.devPhoneOtp
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
      if (err.response?.data?.feedback) {
        setFeedback(err.response.data.feedback);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-logo">
        <span className="shield">🛡️</span>
        <h2>CyberSecure</h2>
        <p>Create your secure account</p>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="input-group">
        <label>Username</label>
        <input name="username" placeholder="Choose a username" value={form.username} onChange={handleChange} />
      </div>

      <div className="input-group">
        <label>Email address</label>
        <input name="email" type="email" placeholder="your@gmail.com" value={form.email} onChange={handleChange} />
      </div>

      <div className="input-group">
        <label>Phone number</label>
        <input name="phone" placeholder="+9779800000000" value={form.phone} onChange={handleChange} />
      </div>

      <div className="input-group">
        <label>Password</label>
        <input name="password" type="password" placeholder="Create strong password" value={form.password} onChange={handleChange} />
        {form.password.length > 0 && (
          <>
            <div className="strength-bar">
              <div className="strength-fill" style={{ width: `${(strength / 5) * 100}%`, background: getStrengthColor(strength) }} />
            </div>
            <span className="strength-text" style={{ color: getStrengthColor(strength) }}>
              {getStrengthLabel(strength)}
            </span>
            {feedback.map((f, i) => (
              <span key={i} style={{ fontSize: 12, color: '#888' }}>• {f}</span>
            ))}
          </>
        )}
      </div>

      <div className="input-group">
        <label>Confirm password</label>
        <input name="confirm" type="password" placeholder="Repeat password" value={form.confirm} onChange={handleChange} />
      </div>

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? 'Creating account...' : 'Create Account'}
      </button>

      <div className="divider">or</div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              const res = await api.post('/auth/google', {
                token: credentialResponse.credential
              });
              login({ userId: res.data.userId, username: res.data.username }, res.data.token);
              navigate('/pin-setup');
            } catch (err) {
              setError('Google sign-in failed');
            }
          }}
          onError={() => setError('Google sign-in failed')}
          text="signup_with"
          shape="rectangular"
          width="320"
        />
      </div>

      <p style={{ textAlign: 'center', fontSize: 14, color: '#666', marginTop: 16 }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: '#667eea', fontWeight: 600 }}>Sign in</Link>
      </p>

      <Footer />
    </div>
  );
}
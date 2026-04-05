import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Footer from '../components/layout/Footer';

const generateCaptchaCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [captchaCode, setCaptchaCode] = useState(generateCaptchaCode());
  const [captchaPassed, setCaptchaPassed] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [showBackup, setShowBackup] = useState(false);
  const [backupCode, setBackupCode] = useState('');
  const [captchaStatus, setCaptchaStatus] = useState('');

  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const heard = event.results[0][0].transcript
          .toUpperCase()
          .replace(/\s/g, '')
          .replace(/[^A-Z0-9]/g, '');
        setTranscript(heard);
        setListening(false);
        if (heard === captchaCode) {
          setCaptchaPassed(true);
          setCaptchaStatus('✅ Voice CAPTCHA passed!');
          setCaptchaError('');
        } else {
          setCaptchaError(`Heard "${heard}" — expected "${captchaCode}". Try again.`);
          setCaptchaCode(generateCaptchaCode());
          setTranscript('');
        }
      };

      recognition.onerror = (e) => {
        setListening(false);
        setCaptchaError('Microphone error: ' + e.error + '. Use backup code instead.');
      };

      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
    }
  }, [captchaCode]);

  const startListening = () => {
    if (!recognitionRef.current) {
      setCaptchaError('Speech recognition not supported in this browser. Use backup code.');
      return;
    }
    setCaptchaError('');
    setTranscript('');
    setListening(true);
    recognitionRef.current.start();
  };

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode());
    setTranscript('');
    setCaptchaError('');
    setCaptchaPassed(false);
    setCaptchaStatus('');
  };

  const handleSubmit = async () => {
    setError('');
    if (!captchaPassed && !showBackup) {
      return setError('Please complete the voice CAPTCHA first');
    }
    if (showBackup && !backupCode.trim()) {
      return setError('Please enter your backup code');
    }
    setLoading(true);
    try {
      const payload = { ...form };
      if (showBackup) payload.backupCode = backupCode;
      const res = await api.post('/auth/login', payload);
      const data = res.data;
      login({ userId: data.userId, username: data.username }, data.token);

      if (data.passwordExpired) return navigate('/change-password', { state: { expired: true } });
      if (!data.pinSet) return navigate('/pin-setup');
      if (data.pinRequired) return navigate('/pin-verify');
      navigate('/home');
    } catch (err) {
      const data = err.response?.data;
      if (data?.requiresEmailVerification) {
        return navigate('/verify-otp', { state: { userId: data.userId, email: form.email } });
      }
      setError(data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-logo">
        <span className="shield">🛡️</span>
        <h2>Welcome back</h2>
        <p>Sign in to CyberSecure</p>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="input-group">
        <label>Email address</label>
        <input type="email" placeholder="your@email.com" value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })} />
      </div>

      <div className="input-group">
        <label>Password</label>
        <input type="password" placeholder="Your password" value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })} />
      </div>

      {!showBackup ? (
        <div className="captcha-box">
          <p style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>
            🎤 Voice CAPTCHA — read the code aloud
          </p>
          <div className="captcha-code">{captchaCode}</div>

          {captchaStatus && <div className="success-msg" style={{ marginBottom: 8 }}>{captchaStatus}</div>}
          {captchaError && <div className="error-msg" style={{ marginBottom: 8 }}>{captchaError}</div>}
          {transcript && !captchaPassed && (
            <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>Heard: "{transcript}"</div>
          )}

          {!captchaPassed && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
              <button
                className={`mic-btn ${listening ? 'listening' : ''}`}
                onClick={startListening}
                disabled={listening}
                title="Click and read the code aloud"
              >
                {listening ? '🔴' : '🎤'}
              </button>
              <button onClick={refreshCaptcha}
                style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}
                title="Get new code">
                🔄
              </button>
            </div>
          )}

          {listening && (
            <p style={{ fontSize: 12, color: '#ff3b30', textAlign: 'center', marginTop: 8 }}>
              Listening... speak now
            </p>
          )}

          <button
            onClick={() => setShowBackup(true)}
            style={{ background: 'none', border: 'none', color: '#667eea', fontSize: 12,
              cursor: 'pointer', marginTop: 8, textDecoration: 'underline' }}>
            Can't use voice? Use backup code
          </button>
        </div>
      ) : (
        <div className="captcha-box">
          <p style={{ fontSize: 13, fontWeight: 600 }}>🔑 Enter backup code from your email</p>
          <input
            placeholder="e.g. A3F9B2C1"
            value={backupCode}
            onChange={e => setBackupCode(e.target.value.toUpperCase())}
            style={{ width: '100%', padding: '10px', marginTop: 8, borderRadius: 10,
              border: '1.5px solid #667eea', fontSize: 16, textAlign: 'center',
              letterSpacing: 4, fontFamily: 'monospace' }}
          />
          <button
            onClick={() => { setShowBackup(false); setCaptchaPassed(false); }}
            style={{ background: 'none', border: 'none', color: '#667eea', fontSize: 12,
              cursor: 'pointer', marginTop: 8, textDecoration: 'underline' }}>
            Try voice CAPTCHA instead
          </button>
        </div>
      )}

      <button className="btn-primary" onClick={handleSubmit}
        disabled={loading || (!captchaPassed && !showBackup)}>
        {loading ? 'Signing in...' : 'Sign In'}
      </button>

      <p style={{ textAlign: 'center', fontSize: 14, color: '#666' }}>
        New here?{' '}
        <Link to="/signup" style={{ color: '#667eea', fontWeight: 600 }}>Create account</Link>
      </p>
    </div>
  );
}
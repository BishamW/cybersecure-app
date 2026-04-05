import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function PinVerifyPage() {
  const navigate = useNavigate();
  const { confirmPin, logout } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleKey = (val) => {
    if (val === 'del') { setPin(p => p.slice(0, -1)); return; }
    if (pin.length < 6) {
      const newPin = pin + val;
      setPin(newPin);
      if (newPin.length === 6) setTimeout(() => submitPin(newPin), 300);
    }
  };

  const submitPin = async (enteredPin) => {
    setError('');
    try {
      await api.post('/pin/verify', { pin: enteredPin });
      confirmPin();
      navigate('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Incorrect PIN');
      setPin('');
    }
  };

  return (
    <div className="auth-screen" style={{ alignItems: 'center' }}>
      <div className="auth-logo">
        <span className="shield">🔒</span>
        <h2>Enter PIN</h2>
        <p>Enter your 6-digit PIN to unlock</p>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="pin-dots">
        {[0,1,2,3,4,5].map(i => (
          <div key={i} className={`pin-dot ${i < pin.length ? 'filled' : ''}`} />
        ))}
      </div>

      <div className="pin-keypad">
        {['1','2','3','4','5','6','7','8','9','','0','del'].map((key, i) => (
          <button
            key={i}
            className={`pin-key ${key === 'del' ? 'delete' : ''}`}
            onClick={() => key !== '' && handleKey(key)}
            style={{ visibility: key === '' ? 'hidden' : 'visible' }}
          >
            {key === 'del' ? '⌫' : key}
          </button>
        ))}
      </div>

      <button className="btn-secondary" style={{ marginTop: 16 }} onClick={logout}>
        Sign out
      </button>
    </div>
  );
}
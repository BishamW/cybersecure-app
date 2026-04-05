import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function PinSetupPage() {
  const navigate = useNavigate();
  const { confirmPin } = useAuth();
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');

  const handleKey = (val) => {
    if (step === 1) {
      if (val === 'del') { setPin(p => p.slice(0, -1)); return; }
      if (pin.length < 6) {
        const newPin = pin + val;
        setPin(newPin);
        if (newPin.length === 6) setTimeout(() => setStep(2), 300);
      }
    } else {
      if (val === 'del') { setConfirm(p => p.slice(0, -1)); return; }
      if (confirm.length < 6) {
        const newConfirm = confirm + val;
        setConfirm(newConfirm);
        if (newConfirm.length === 6) setTimeout(() => submitPin(newConfirm), 300);
      }
    }
  };

  // ↓ renamed parameter from 'confirmPin' to 'confirmedPin' to avoid clash
  const submitPin = async (confirmedPin) => {
    setError('');
    if (pin !== confirmedPin) {
      setError('PINs do not match. Try again.');
      setPin(''); setConfirm(''); setStep(1);
      return;
    }
    try {
      await api.post('/pin/set', { pin });
      confirmPin(); // ← now correctly calls the useAuth function
      navigate('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set PIN');
    }
  };

  const currentPin = step === 1 ? pin : confirm;

  return (
    <div className="auth-screen" style={{ alignItems: 'center' }}>
      <div className="auth-logo">
        <span className="shield">🔐</span>
        <h2>{step === 1 ? 'Set your PIN' : 'Confirm PIN'}</h2>
        <p>{step === 1 ? 'Choose a 6-digit PIN to secure the app' : 'Enter your PIN again to confirm'}</p>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="pin-dots">
        {[0,1,2,3,4,5].map(i => (
          <div key={i} className={`pin-dot ${i < currentPin.length ? 'filled' : ''}`} />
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
    </div>
  );
}
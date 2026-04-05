import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';

const getStrengthColor = (score) => {
  if (score <= 1) return '#ff3b30';
  if (score <= 2) return '#ff9500';
  if (score <= 3) return '#ffcc00';
  return '#34c759';
};

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ current: '', newPass: '', confirm: '' });
  const [strength, setStrength] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const checkStrength = (pass) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    setStrength(score);
  };

  const handleSubmit = async () => {
    setError('');
    if (form.newPass !== form.confirm) return setError('Passwords do not match');
    if (strength < 3) return setError('Please choose a stronger password');
    setLoading(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: form.current,
        newPassword: form.newPass
      });
      setSuccess('Password changed successfully!');
      setTimeout(() => navigate('/home'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-logo">
        <span className="shield">🔑</span>
        <h2>Change Password</h2>
        <p>{state?.expired ? '⚠️ Your password has expired' : 'Keep your account secure'}</p>
      </div>

      {state?.expired && (
        <div className="warning-msg">Your password has expired. You must change it to continue using the app.</div>
      )}

      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      <div className="input-group">
        <label>Current password</label>
        <input type="password" placeholder="Enter current password" value={form.current}
          onChange={e => setForm({ ...form, current: e.target.value })} />
      </div>

      <div className="input-group">
        <label>New password</label>
        <input type="password" placeholder="Enter new password" value={form.newPass}
          onChange={e => { setForm({ ...form, newPass: e.target.value }); checkStrength(e.target.value); }} />
        {form.newPass.length > 0 && (
          <div className="strength-bar">
            <div className="strength-fill" style={{ width: `${(strength / 5) * 100}%`, background: getStrengthColor(strength) }} />
          </div>
        )}
      </div>

      <div className="input-group">
        <label>Confirm new password</label>
        <input type="password" placeholder="Repeat new password" value={form.confirm}
          onChange={e => setForm({ ...form, confirm: e.target.value })} />
      </div>

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? 'Changing...' : 'Change Password'}
      </button>

      {!state?.expired && (
        <button className="btn-secondary" onClick={() => navigate('/home')}>Cancel</button>
      )}
    </div>
  );
}
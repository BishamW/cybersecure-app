import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100%' }}>
      <div className="app-header">
        <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', color: 'white', fontSize: 20, cursor: 'pointer' }}>←</button>
        <h1>⚙️ Settings</h1>
        <div style={{ width: 30 }} />
      </div>

      <div className="scroll-pad">
        <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0' }}>
            <div style={{ fontSize: 13, color: '#888' }}>Logged in as</div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{user?.username}</div>
          </div>
          <button className="settings-item" onClick={() => navigate('/change-password')}>
            🔑 Change Password
          </button>
          <button className="settings-item" onClick={() => navigate('/pin-setup')}>
            🔐 Change PIN
          </button>
        </div>

        <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: '#888', borderBottom: '1px solid #f0f0f0' }}>
            SECURITY INFO
          </div>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: 14 }}>
            🔒 PIN required every 24 hours
          </div>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: 14 }}>
            🔄 Password expires every 15 days
          </div>
          <div style={{ padding: '14px 16px', fontSize: 14 }}>
            📧 Backup codes sent to your email on signup
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: '#888', borderBottom: '1px solid #f0f0f0' }}>
            ABOUT
          </div>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: 14 }}>
            📱 CyberSecure v1.0
          </div>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: 14 }}>
            🎓 CET324 Advanced CyberSecurity
          </div>
          <div style={{ padding: '14px 16px', fontSize: 14 }}>
            🏫 University of Sunderland
          </div>
        </div>

        <button className="btn-danger" onClick={() => { logout(); navigate('/login'); }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}
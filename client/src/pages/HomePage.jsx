import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="home-screen">
      <div className="app-header">
        <div>
          <h1>🛡️ CyberSecure</h1>
          <p style={{ fontSize: 12, opacity: 0.8 }}>Welcome, {user?.username}</p>
        </div>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ background: 'none', border: 'none', color: 'white', fontSize: 24, cursor: 'pointer' }}
        >
          ⋮
        </button>
      </div>

      {menuOpen && (
        <div className="settings-overlay">
          <button className="settings-item" onClick={() => { setMenuOpen(false); navigate('/settings'); }}>
            ⚙️ Settings
          </button>
          <button className="settings-item" onClick={() => { setMenuOpen(false); navigate('/change-password'); }}>
            🔑 Change Password
          </button>
          <button className="settings-item" onClick={() => { setMenuOpen(false); navigate('/lessons'); }}>
            📚 All Lessons
          </button>
          <button className="settings-item" onClick={() => { setMenuOpen(false); alert('CyberSecure v1.0\nBuilt for CET324\nUniversity of Sunderland'); }}>
            ℹ️ About
          </button>
          <button className="settings-item danger" onClick={() => { setMenuOpen(false); logout(); navigate('/login'); }}>
            🚪 Sign Out
          </button>
        </div>
      )}

      <div style={{ padding: '12px 16px' }}>
        <div className="warning-msg">
          🔐 Password expires in 15 days — stay secure!
        </div>
      </div>

      <div className="home-cards">
        <button className="home-card" onClick={() => navigate('/quiz', { state: { difficulty: 'easy' } })}>
          <span className="card-icon">🟢</span>
          <div className="card-title">Easy Quiz</div>
          <div className="card-sub">Basic security</div>
        </button>

        <button className="home-card" onClick={() => navigate('/quiz', { state: { difficulty: 'medium' } })}>
          <span className="card-icon">🟡</span>
          <div className="card-title">Medium Quiz</div>
          <div className="card-sub">Network & privacy</div>
        </button>

        <button className="home-card" onClick={() => navigate('/quiz', { state: { difficulty: 'hard' } })}>
          <span className="card-icon">🔴</span>
          <div className="card-title">Hard Quiz</div>
          <div className="card-sub">Crypto & exploits</div>
        </button>

        <button className="home-card" onClick={() => navigate('/lessons')}>
          <span className="card-icon">📚</span>
          <div className="card-title">Lessons</div>
          <div className="card-sub">Learn security</div>
        </button>

        <button className="home-card home-card-full" onClick={() => navigate('/quiz', { state: { difficulty: '' } })}>
          <span className="card-icon">🎯</span>
          <div className="card-title">Mixed Quiz — All Difficulties</div>
          <div className="card-sub">Random questions from all levels</div>
        </button>
      </div>

      <div className="bottom-nav">
        <button className="nav-item active">
          <span className="nav-icon">🏠</span>
          <span>Home</span>
        </button>
        <button className="nav-item" onClick={() => navigate('/quiz', { state: { difficulty: '' } })}>
          <span className="nav-icon">🎯</span>
          <span>Quiz</span>
        </button>
        <button className="nav-item" onClick={() => navigate('/lessons')}>
          <span className="nav-icon">📚</span>
          <span>Learn</span>
        </button>
        <button className="nav-item" onClick={() => navigate('/settings')}>
          <span className="nav-icon">⚙️</span>
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}
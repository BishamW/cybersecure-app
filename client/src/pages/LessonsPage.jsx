import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const lessons = [
  { id: 1, icon: '🎣', title: 'What is Phishing?', category: 'Social Engineering', content: 'Phishing is a cyberattack where attackers disguise themselves as trustworthy entities to steal sensitive information like passwords and credit card numbers. They typically use email, SMS, or fake websites.\n\n🔴 Red flags:\n• Urgent or threatening language\n• Suspicious sender email address\n• Links that don\'t match the real website\n• Requests for personal information\n\n✅ How to stay safe:\n• Always verify the sender\'s email address\n• Hover over links before clicking\n• Enable 2FA on all accounts\n• Report suspicious emails' },
  { id: 2, icon: '🔑', title: 'Password Security', category: 'Authentication', content: 'A strong password is your first line of defence. Weak passwords are the #1 cause of account breaches.\n\n✅ Strong password rules:\n• At least 12 characters long\n• Mix of uppercase, lowercase, numbers, symbols\n• No dictionary words\n• Unique for every account\n• Not based on personal info\n\n🛡️ Best practices:\n• Use a password manager\n• Enable 2FA everywhere\n• Change passwords every 90 days\n• Never share passwords\n• Use passphrases: "Coffee!Sunrise#42"' },
  { id: 3, icon: '🌐', title: 'Safe Browsing', category: 'Web Security', content: 'The internet can be dangerous without proper precautions. Understanding how to browse safely protects your personal data.\n\n✅ Safe browsing tips:\n• Always check for HTTPS (padlock icon)\n• Don\'t click pop-up ads\n• Keep your browser updated\n• Use a reputable ad blocker\n• Be cautious on public WiFi\n\n🔴 Warning signs of dangerous sites:\n• No HTTPS\n• Lots of pop-ups\n• Asks for unnecessary permissions\n• URL looks suspicious (g00gle.com)\n• Offers that seem too good to be true' },
  { id: 4, icon: '📱', title: 'Mobile Security', category: 'Device Security', content: 'Smartphones contain enormous amounts of personal data. Securing them is critical.\n\n✅ Mobile security checklist:\n• Use a strong PIN or biometric lock\n• Keep OS and apps updated\n• Only install apps from official stores\n• Review app permissions carefully\n• Enable remote wipe capability\n• Use encrypted messaging apps\n• Connect only to trusted WiFi networks\n• Enable Find My Device\n\n🔴 Watch out for:\n• Apps asking for unusual permissions\n• Battery draining unusually fast\n• Unknown apps appearing' },
  { id: 5, icon: '🔒', title: 'Encryption Basics', category: 'Cryptography', content: 'Encryption converts readable data into unreadable code that can only be decoded with the right key.\n\n📚 Key concepts:\n• Symmetric encryption: same key to encrypt and decrypt (AES)\n• Asymmetric encryption: public key encrypts, private key decrypts (RSA)\n• End-to-end encryption: only sender and recipient can read\n• HTTPS: encrypts web traffic using TLS\n\n✅ Why it matters:\n• Protects data in transit\n• Secures stored passwords (hashing)\n• Enables secure online shopping\n• Protects private communications' },
  { id: 6, icon: '🛡️', title: 'Two-Factor Authentication', category: 'Authentication', content: '2FA adds a second layer of security beyond your password. Even if your password is stolen, the attacker cannot access your account.\n\n📱 Types of 2FA:\n• SMS OTP — code sent to your phone\n• Authenticator app — Google/Microsoft Authenticator\n• Hardware key — physical USB key (most secure)\n• Biometric — fingerprint/face\n\n✅ Best practices:\n• Enable 2FA on every important account\n• Prefer authenticator apps over SMS\n• Store backup codes safely\n• Never share your OTP with anyone' },
];

export default function LessonsPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);

  if (selected) {
    return (
      <div style={{ background: '#f8f9fa', minHeight: '100%' }}>
        <div className="app-header">
          <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'white', fontSize: 20, cursor: 'pointer' }}>←</button>
          <h1 style={{ fontSize: 16 }}>{selected.title}</h1>
          <div style={{ width: 30 }} />
        </div>
        <div className="scroll-pad">
          <div style={{ fontSize: 48, textAlign: 'center', marginBottom: 12 }}>{selected.icon}</div>
          <span className="badge badge-easy" style={{ marginBottom: 12, display: 'inline-block' }}>{selected.category}</span>
          <div style={{ background: 'white', borderRadius: 16, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', whiteSpace: 'pre-line', fontSize: 14, lineHeight: 1.8, color: '#333' }}>
            {selected.content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100%' }}>
      <div className="app-header">
        <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', color: 'white', fontSize: 20, cursor: 'pointer' }}>←</button>
        <h1>📚 Lessons</h1>
        <div style={{ width: 30 }} />
      </div>
      <div className="scroll-pad">
        {lessons.map(lesson => (
          <div key={lesson.id} className="lesson-card" onClick={() => setSelected(lesson)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 28 }}>{lesson.icon}</span>
              <div>
                <h4>{lesson.title}</h4>
                <span className="badge badge-easy">{lesson.category}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
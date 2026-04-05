import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';

export default function QuizPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const params = state?.difficulty ? `?difficulty=${state.difficulty}` : '';
        const res = await api.get(`/quiz/questions${params}`);
        setQuestions(res.data.questions.slice(0, 10));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const handleAnswer = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === questions[current].correctIndex) setScore(s => s + 1);
  };

  const handleNext = () => {
    if (current + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
    }
  };

  if (loading) return (
    <div className="quiz-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p>Loading questions...</p>
    </div>
  );

  if (finished) return (
    <div className="quiz-screen" style={{ textAlign: 'center', paddingTop: 40 }}>
      <div style={{ fontSize: 64 }}>🏆</div>
      <h2 style={{ fontSize: 24, marginTop: 16 }}>Quiz Complete!</h2>
      <p style={{ color: '#666', marginTop: 8 }}>You scored</p>
      <div style={{ fontSize: 48, fontWeight: 800, color: '#667eea', margin: '16px 0' }}>
        {score}/{questions.length}
      </div>
      <p style={{ color: '#888', marginBottom: 24 }}>
        {score === questions.length ? '🎉 Perfect score!' : score >= questions.length * 0.7 ? '👍 Great job!' : '📚 Keep learning!'}
      </p>
      <button className="btn-primary" onClick={() => navigate('/home')}>Back to Home</button>
      <button className="btn-secondary" style={{ marginTop: 12 }}
        onClick={() => { setCurrent(0); setSelected(null); setScore(0); setFinished(false); }}>
        Try Again
      </button>
    </div>
  );

  const q = questions[current];

  return (
    <div className="quiz-screen">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>←</button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>
            Question {current + 1} of {questions.length} • Score: {score}
          </div>
          <div className="quiz-progress">
            <div className="quiz-progress-fill" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
          </div>
        </div>
        <span className={`badge badge-${q?.difficulty}`}>{q?.difficulty}</span>
      </div>

      <div className="quiz-question">
        <h3>{q?.question}</h3>
        <p style={{ fontSize: 12, color: '#888', marginTop: 6 }}>📂 {q?.category}</p>
      </div>

      <div className="quiz-options">
        {q?.options.map((opt, idx) => {
          let cls = 'quiz-option';
          if (selected !== null) {
            if (idx === q.correctIndex) cls += ' correct';
            else if (idx === selected) cls += ' wrong';
          }
          return (
            <button key={idx} className={cls} onClick={() => handleAnswer(idx)}>
              {opt}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div style={{ marginTop: 12 }}>
          <div className={selected === q.correctIndex ? 'success-msg' : 'error-msg'}>
            {selected === q.correctIndex ? '✅ Correct!' : '❌ Wrong!'} {q.explanation}
          </div>
          <button className="btn-primary" style={{ marginTop: 12 }} onClick={handleNext}>
            {current + 1 >= questions.length ? 'See Results' : 'Next Question →'}
          </button>
        </div>
      )}
    </div>
  );
}
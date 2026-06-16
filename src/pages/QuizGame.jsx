import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { mockApi } from '../services/api';

const QuizGame = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(10);
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  useEffect(() => {
    mockApi.getQuestions().then(setQuestions);
  }, []);

  useEffect(() => {
    if (questions.length === 0) return;
    if (timer === 0) {
      handleNextQuestion();
      return;
    }
    const interval = setInterval(() => {
      setTimer(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer, questions]);

  const handleAnswer = (ans) => {
    if (selectedAnswer) return;
    setSelectedAnswer(ans);
    if (ans === questions[currentIdx].correct) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    const isLastQuestion = currentIdx + 1 === questions.length;

    if (!isLastQuestion) {
      setCurrentIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setTimer(10);
    } else {
      mockApi.saveScore(user.username, score).then(() => {
        navigate('/leaderboard');
      });
    }
  };

  if (questions.length === 0) return <div>Загрузка...</div>;
  const currentQ = questions[currentIdx];

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '40px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
        <span>Вопрос {currentIdx + 1} из {questions.length}</span>
        <span style={{ color: timer <= 3 ? 'red' : '#333' }}>Осталось: {timer} сек.</span>
      </div>
      <div style={{ width: '100%', height: '8px', background: '#eee', borderRadius: '4px', marginTop: '10px', overflow: 'hidden' }}>
        <div style={{ width: `${(timer / 10) * 100}%`, height: '100%', background: timer <= 3 ? '#dc3545' : '#007bff', transition: 'width 1s linear' }}></div>
      </div>
      <h3 style={{ margin: '25px 0' }}>{currentQ.text}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
        {currentQ.answers.map((ans, idx) => {
          let btnColor = '';
          if (selectedAnswer) {
            if (ans === currentQ.correct) btnColor = '#28a745';
            else if (ans === selectedAnswer) btnColor = '#dc3545';
          }
          return (
            <button
              key={idx}
              className="btn"
              style={{ backgroundColor: btnColor || '#007bff' }}
              disabled={!!selectedAnswer}
              onClick={() => handleAnswer(ans)}
            >
              {ans}
            </button>
          );
        })}
      </div>
      {selectedAnswer && (
        <button className="btn" style={{ marginTop: '20px', width: '100%' }} onClick={handleNextQuestion}>
          {currentIdx + 1 === questions.length ? 'Посмотреть результаты' : 'Следующий вопрос'}
        </button>
      )}
    </div>
  );
};

export default QuizGame;
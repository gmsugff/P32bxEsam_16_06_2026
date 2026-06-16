import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockApi } from '../services/api.js';

const AdminPanel = () => {
  const [questions, setQuestions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    mockApi.getQuestions().then(setQuestions);
  }, []);

  const handleDelete = (id) => {
    if (window.confirm("Удалить этот вопрос?")) {
      mockApi.deleteQuestion(id).then(() => {
        setQuestions(prev => prev.filter(q => q.id !== id));
      });
    }
  };

  return (
    <div>
      <div className="header-row">
        <h2>Управление вопросами</h2>
        <button className="btn btn-success" onClick={() => navigate('/admin/create-question')}>+ Добавить вопрос</button>
      </div>

      <table className="table-responsive">
        <thead>
          <tr>
            <th>Категория</th>
            <th className="table-text-left">Текст вопроса</th>
            <th>Правильный ответ</th>
            <th>Действие</th>
          </tr>
        </thead>
        <tbody>
          {questions.map(q => (
            <tr key={q.id} className="table-text-center">
              <td><b>{q.category}</b></td>
              <td className="table-text-left">{q.text}</td>
              <td className="text-success-bold">{q.correct}</td>
              <td>
                <button className="btn btn-danger btn-admin-action" onClick={() => handleDelete(q.id)}>Удалить</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminPanel;
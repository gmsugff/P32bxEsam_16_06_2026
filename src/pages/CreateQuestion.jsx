import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockApi } from '../services/api.js';

const CreateQuestion = () => {
  const [text, setText] = useState('');
  const [category, setCategory] = useState('React');
  const [ans1, setAns1] = useState('');
  const [ans2, setAns2] = useState('');
  const [ans3, setAns3] = useState('');
  const [ans4, setAns4] = useState('');
  const [correct, setCorrect] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text || !ans1 || !ans2 || !ans3 || !ans4 || !correct) {
      return alert("Заполните все поля!");
    }

    const answers = [ans1, ans2, ans3, ans4];
    if (!answers.includes(correct.trim())) {
      return alert("Правильный ответ должен совпадать с одним из вариантов!");
    }

    mockApi.addQuestion({ text, category, answers, correct: correct.trim() }).then(() => {
      navigate('/admin');
    });
  };

  return (
    <div className="card card-center">
      <h2>Добавление нового вопроса</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Текст вопроса:</label>
          <input type="text" className="input-field" value={text} onChange={e => setText(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Категория:</label>
          <select className="select-field" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="React">React</option>
            <option value="JavaScript">JavaScript</option>
            <option value="CSS">CSS</option>
          </select>
        </div>
        <div className="form-group">
          <label>Варианты ответов:</label>
          <input type="text" className="input-field input-spacing" value={ans1} onChange={e => setAns1(e.target.value)} placeholder="Вариант 1" />
          <input type="text" className="input-field input-spacing" value={ans2} onChange={e => setAns2(e.target.value)} placeholder="Вариант 2" />
          <input type="text" className="input-field input-spacing" value={ans3} onChange={e => setAns3(e.target.value)} placeholder="Вариант 3" />
          <input type="text" className="input-field" value={ans4} onChange={e => setAns4(e.target.value)} placeholder="Вариант 4" />
        </div>
        <div className="form-group-large">
          <label>Правильный ответ:</label>
          <input type="text" className="input-field" value={correct} onChange={e => setCorrect(e.target.value)} />
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-cancel" onClick={() => navigate('/admin')}>Отмена</button>
          <button type="submit" className="btn btn-success">Сохранить</button>
        </div>
      </form>
    </div>
  );
};

export default CreateQuestion;
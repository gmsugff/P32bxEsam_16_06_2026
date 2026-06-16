import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

const LoginRegister = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return alert("Заполните все поля!");
    
    const role = login(username, password);
    if (role === 'admin') navigate('/admin');
    else navigate('/lobby');
  };

  return (
    <div className="card auth-container">
      <h2>{isLogin ? "Авторизация" : "Регистрация"}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Имя пользователя:</label>
          <input type="text" className="input-field" value={username} onChange={e => setUsername(e.target.value)} placeholder="Введи admin для панели" />
        </div>
        <div className="form-group">
          <label>Пароль:</label>
          <input type="password" className="input-field" value={password} onChange={e => setPassword(e.target.value)} placeholder="Для админа: admin123" />
        </div>
        <button type="submit" className="btn btn-block">{isLogin ? "Войти" : "Создать аккаунт"}</button>
      </form>
      <button onClick={() => setIsLogin(!isLogin)} className="auth-toggle-btn">
        {isLogin ? "Еще нет аккаунта? Зарегистрироваться" : "Уже есть аккаунт? Войти"}
      </button>
    </div>
  );
};

export default LoginRegister;
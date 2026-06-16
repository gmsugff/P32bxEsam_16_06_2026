import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LoginRegister from './pages/LoginRegister';
import Lobby from './pages/Lobby';
import GameRoom from './pages/GameRoom';
import QuizGame from './pages/QuizGame';
import Leaderboard from './pages/Leaderboard';
import AdminPanel from './pages/AdminPanel';
import CreateQuestion from './pages/CreateQuestion';

import './styles/index.css';
import './styles/main.css';

const Navigation = () => {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="nav-links">
        <Link to="/lobby" className="nav-link">Лобби комнат</Link>
        <Link to="/leaderboard" className="nav-link">Лидерборд</Link>
        {user.role === 'admin' && (
          <Link to="/admin" className="nav-link-admin">Панель Администратора</Link>
        )}
      </div>
      <button onClick={logout} className="btn-logout">
        Выйти ({user.username})
      </button>
    </nav>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navigation />
        <div className="container">
          <Routes>
            <Route path="/login" element={<LoginRegister />} />
            <Route path="/lobby" element={<ProtectedRoute><Lobby /></ProtectedRoute>} />
            <Route path="/game-room/:id" element={<ProtectedRoute><GameRoom /></ProtectedRoute>} />
            <Route path="/quiz/:id" element={<ProtectedRoute><QuizGame /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminPanel /></ProtectedRoute>} />
            <Route path="/admin/create-question" element={<ProtectedRoute allowedRoles={['admin']}><CreateQuestion /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
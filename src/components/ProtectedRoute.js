import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="card card-forbidden">
        <h2>Доступ ограничен (403)</h2>
        <p>У вашей учетной записи нет прав для просмотра этого раздела.</p>
        <button className="btn btn-cancel" onClick={() => window.history.back()}>
          Вернуться назад
        </button>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
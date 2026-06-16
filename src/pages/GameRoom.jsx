import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockApi, mockSocket } from '../services/api.js';

const GameRoom = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);

  useEffect(() => {
    const updateRoom = () => {
      mockApi.getRooms().then(rooms => {
        const found = rooms.find(r => r.id === id);
        if (found) {
          setRoom(found);
          if (found.status === 'playing') navigate(`/quiz/${id}`);
        } else {
          navigate('/lobby');
        }
      });
    };

    updateRoom();
    mockSocket.subscribe(`room_changed_${id}`, updateRoom);
    mockSocket.subscribe(`game_started_${id}`, () => navigate(`/quiz/${id}`));

    return () => {
      mockSocket.unsubscribe(`room_changed_${id}`, updateRoom);
    };
  }, [id, navigate]);

  const handleStart = () => {
    mockApi.startGame(id);
  };

  const handleLeave = () => {
    mockApi.leaveRoom(id, user.username).then(() => navigate('/lobby'));
  };

  if (!room) return <div>Загрузка комнаты...</div>;

  return (
    <div className="card card-center">
      <h2>Комната: {room.name}</h2>
      <p>Организатор: {room.creator}</p>
      
      <div className="players-box">
        <h4>Игроки в комнате ({room.players.length}/2):</h4>
        <ul className="players-list">
          {room.players.map(p => <li key={p} className="player-item">👤 {p}</li>)}
        </ul>
      </div>

      <div className="form-actions">
        <button className="btn btn-cancel" onClick={handleLeave}>Выйти в лобби</button>
        {room.creator === user.username && (
          <button className="btn btn-success" disabled={room.players.length < 2} onClick={handleStart}>Запустить матч</button>
        )}
      </div>
    </div>
  );
};

export default GameRoom;
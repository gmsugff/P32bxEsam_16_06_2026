import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockApi, mockSocket } from '../services/api.js';

const Lobby = () => {
  const [rooms, setRooms] = useState([]);
  const [newRoomName, setNewRoomName] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    mockApi.getRooms().then(setRooms);

    const handleRoomsUpdate = (updatedRooms) => setRooms(updatedRooms);
    mockSocket.subscribe('rooms_updated', handleRoomsUpdate);

    const interval = setInterval(() => {
      mockApi.getRooms().then(setRooms);
    }, 1500);

    return () => {
      mockSocket.unsubscribe('rooms_updated', handleRoomsUpdate);
      clearInterval(interval);
    };
  }, []);

  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    
    mockApi.createRoom(newRoomName, user.username).then(room => {
      navigate(`/game-room/${room.id}`);
    });
  };

  const handleJoin = (id) => {
    mockApi.joinRoom(id, user.username).then(() => {
      navigate(`/game-room/${id}`);
    });
  };

  return (
    <div>
      <div className="header-row">
        <h2>Игровое лобби</h2>
        <div className="user-badge">Вы: {user.username}</div>
      </div>

      <form onSubmit={handleCreateRoom} className="card form-row">
        <input type="text" className="input-field input-flex" value={newRoomName} onChange={e => setNewRoomName(e.target.value)} placeholder="Название комнаты для дуэли..." />
        <button type="submit" className="btn">Создать игру</button>
      </form>

      <h3>Список комнат:</h3>
      {rooms.length === 0 ? (
        <p>Активных комнат нет.</p>
      ) : (
        <div className="rooms-grid">
          {rooms.map(room => (
            <div key={room.id} className={`card ${room.status === 'playing' ? 'room-card-playing' : 'room-card-waiting'}`}>
              <h4>{room.name}</h4>
              <p>Организатор: {room.creator}</p>
              <p>Игроки: {room.players.length} / {room.maxPlayers}</p>
              <button className="btn" disabled={room.status === 'playing' || room.players.includes(user.username) || room.players.length >= room.maxPlayers} onClick={() => handleJoin(room.id)}>
                {room.status === 'playing' ? 'В игре' : room.players.includes(user.username) ? 'Вы внутри' : 'Войти'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Lobby;
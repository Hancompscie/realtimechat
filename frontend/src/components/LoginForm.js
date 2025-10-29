import React, { useState } from 'react';

const LoginForm = ({ onLogin, connectionStatus }) => {
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('general');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim(), room);
    } else {
      alert('Username tidak boleh kosong');
    }
  };

  const getRoomDescription = (room) => {
    const descriptions = {
      general: 'Obrolan umum untuk semua topik',
      programming: 'Diskusi tentang pemrograman dan teknologi',
      gaming: 'Bahas game dan esports', 
      random: 'Obrolan random tentang apapun'
    };
    return descriptions[room] || 'Room chat';
  };

  return (
    <div className="app-container">
      <div className="login-container">
        <div className="login-header">
          <h1 className="login-title">💬 Chat Application</h1>
          <p className="login-subtitle">Aplikasi chat real-time dengan React & Socket.io</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              NAMA PENGGUNA
            </label>
            <input
              type="text"
              id="username"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan nama Anda..."
              required
              minLength={2}
              maxLength={20}
            />
          </div>

          <div className="form-group">
            <label htmlFor="room" className="form-label">
              PILIH ROOM CHAT
            </label>
            <select
              id="room"
              className="form-select"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
            >
              <option value="general">💬 General Chat</option>
              <option value="programming">💻 Programming</option>
              <option value="gaming">🎮 Gaming</option>
              <option value="random">🎉 Random</option>
            </select>
            <div className="room-description">
              {getRoomDescription(room)}
            </div>
          </div>

          <button 
            type="submit" 
            className="login-button"
            disabled={!connectionStatus.isConnected}
          >
            🎯 MASUK CHAT
          </button>
        </form>

        <div className={`connection-status ${connectionStatus.isConnected ? 'status-connected' : 'status-disconnected'}`}>
          <div className="status-indicator">
            <div className={`indicator ${connectionStatus.isConnected ? 'connected' : 'disconnected'}`}></div>
            <span>
              {connectionStatus.isConnected ? 'Terhubung ke Server' : 'Terputus dari Server'}
            </span>
          </div>
          <div className="status-message">
            {connectionStatus.message}
          </div>
        </div>

        <div className="footer">
          <small>Versi 1.0.0 • Built with React & Socket.io</small>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
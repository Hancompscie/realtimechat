import React, { useState, useEffect } from 'react';
import socketService from './utils/socket';
import LoginForm from './components/LoginForm';
import ChatRoom from './components/ChatRoom';
import './styles/App.css';

function App() {
  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState({
    isConnected: false,
    message: 'Menghubungkan ke server...'
  });

  useEffect(() => {
    // Test koneksi ke backend
    fetch('http://localhost:3001/api/health')
      .then(response => response.json())
      .then(data => {
        setConnectionStatus({
          isConnected: true,
          message: 'Terhubung ke server chat'
        });
      })
      .catch(error => {
        setConnectionStatus({
          isConnected: false,
          message: 'Terputus dari server'
        });
      });
  }, []);

  const handleLogin = (username, selectedRoom) => {
    setUser(username);
    setRoom(selectedRoom);
    
    // Connect socket
    const socket = socketService.connect();
    
    // Join room
    socket.emit('user_join', { username, room: selectedRoom });
  };

  const handleLogout = () => {
    socketService.disconnect();
    setUser(null);
    setRoom(null);
  };

  return (
    <div className="App">
      {!user ? (
        <LoginForm 
          onLogin={handleLogin} 
          connectionStatus={connectionStatus}
        />
      ) : (
        <ChatRoom 
          user={user}
          room={room}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
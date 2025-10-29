import React, { useState, useEffect, useRef } from 'react';

const ChatRoom = ({ user, room, onLogout }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      const message = {
        username: user,
        message: newMessage.trim(),
        room: room,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, message]);
      setNewMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(e);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="chat-container">
      {/* Header */}
      <div className="chat-header">
        <div className="room-info">
          <h1>#{room.toUpperCase()} CHAT</h1>
          <div className="room-description">
            {user} - {onlineUsers.length} users online
          </div>
        </div>
        
        <button className="logout-button" onClick={onLogout}>
          Keluar
        </button>
      </div>

      {/* Main Chat Area */}
      <div className="chat-main">
        {/* Online Users Sidebar */}
        <div className="users-sidebar">
          <div className="sidebar-header">
            <h3>👥 User Online ({onlineUsers.length})</h3>
          </div>
          <div className="online-users">
            <div className="user-item current-user">
              <div className="user-avatar">
                {user.substring(0, 2).toUpperCase()}
              </div>
              <div className="user-details">
                <div className="user-name">{user} (Anda)</div>
                <div className="user-status">Online</div>
              </div>
            </div>
            {onlineUsers.filter(u => u !== user).map((username, index) => (
              <div key={index} className="user-item">
                <div className="user-avatar">
                  {username.substring(0, 2).toUpperCase()}
                </div>
                <div className="user-details">
                  <div className="user-name">{username}</div>
                  <div className="user-status">Online</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Messages Area */}
        <div className="chat-area">
          <div className="messages-container">
            {messages.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">💬</div>
                <h3>Belum ada pesan</h3>
                <p>Mulai percakapan dengan mengirim pesan pertama!</p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div 
                  key={index} 
                  className={`message ${message.username === user ? 'own' : 'other'}`}
                >
                  <div className="message-bubble">
                    <div className="message-header">
                      <span className="message-sender">
                        {message.username === user ? 'Anda' : message.username}
                      </span>
                      <span className="message-time">
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                    <div className="message-content">
                      {message.message}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Form */}
          <div className="message-form-container">
            <form className="message-form" onSubmit={sendMessage}>
              <div className="message-input-container">
                <input
                  type="text"
                  className="message-input"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={`Ketik pesan untuk #${room}... (Enter untuk kirim)`}
                  maxLength={500}
                />
                <div className="char-counter">
                  {newMessage.length}/500
                </div>
              </div>
              
              <button 
                type="submit" 
                className="send-button"
                disabled={!newMessage.trim()}
              >
                Kirim
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
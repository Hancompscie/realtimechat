import React from 'react';

const Message = ({ message, currentUser }) => {
  const isOwnMessage = message.username === currentUser;
  const isSystemMessage = message.type === 'system';

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const getInitials = (username) => {
    return username
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  };

  if (isSystemMessage) {
    return (
      <div className="message system">
        <div className="message-bubble">
          <div className="message-content">
            {message.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`message ${isOwnMessage ? 'own' : 'other'}`}>
      <div className="message-bubble">
        <div className="message-header">
          <span className="message-sender">
            {isOwnMessage ? 'Anda' : message.username}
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
  );
};

export default Message;
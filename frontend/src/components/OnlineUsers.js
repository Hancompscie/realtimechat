import React from 'react';

const OnlineUsers = ({ users, currentUser }) => {
  const getInitials = (username) => {
    return username
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  };

  const getRandomColor = (username) => {
    const colors = [
      '#667eea', '#764ba2', '#f093fb', '#f5576c', 
      '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
      '#fa709a', '#fee140', '#a8edea', '#fed6e3'
    ];
    const index = username.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  if (users.length === 0) {
    return (
      <div className="online-users-list">
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <h3>Tidak ada user online</h3>
          <p>Orang lain akan muncul di sini ketika mereka bergabung</p>
        </div>
      </div>
    );
  }

  return (
    <div className="online-users-list">
      {users.map((username, index) => (
        <div 
          key={index} 
          className={`user-item ${username === currentUser ? 'current-user' : ''}`}
        >
          <div 
            className="user-avatar"
            style={{ 
              background: username === currentUser 
                ? 'linear-gradient(135deg, #667eea, #764ba2)'
                : getRandomColor(username)
            }}
          >
            {getInitials(username)}
          </div>
          <div className="user-details">
            <div className="user-name">
              {username}
              {username === currentUser && ' (Anda)'}
            </div>
            <div className="user-status">
              {username === currentUser ? 'Online • Anda' : 'Online'}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OnlineUsers;
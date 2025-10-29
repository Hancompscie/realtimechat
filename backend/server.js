const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

// Import koneksi database dan models
const connectDatabase = require('./config/database');
const Message = require('./models/Message');
const messageRoutes = require('./routes/messages');

// Inisialisasi app
const app = express();
const server = http.createServer(app);

// Koneksi database
connectDatabase();

// Middleware security
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));

// Middleware CORS
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));

// Middleware parsing JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes API
app.use('/api/messages', messageRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Real-Time Chat API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      messages: '/api/messages',
      documentation: 'Coming soon...'
    }
  });
});

// Setup Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

// Store untuk user online
const onlineUsers = new Map();
const userRooms = new Map();

// Utility functions
const getRoomUsers = (room) => {
  return Array.from(onlineUsers.entries())
    .filter(([_, userData]) => userData.room === room)
    .map(([socketId, userData]) => ({
      socketId,
      username: userData.username,
      room: userData.room,
      joinedAt: userData.joinedAt
    }));
};

const updateOnlineUsers = (room) => {
  const roomUsers = getRoomUsers(room);
  const usernames = roomUsers.map(user => user.username);
  
  io.to(room).emit('online_users_update', {
    users: usernames,
    count: usernames.length
  });
};

const createSystemMessage = (message, room) => {
  return {
    username: 'System',
    message: message,
    room: room,
    type: 'system',
    timestamp: new Date()
  };
};

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`🔗 User terhubung: ${socket.id}`);
  
  // Event: User join room
  socket.on('user_join', async (data) => {
    try {
      const { username, room } = data;
      
      if (!username || !room) {
        socket.emit('error', { message: 'Username dan room diperlukan' });
        return;
      }

      // Simpan user data
      onlineUsers.set(socket.id, {
        username,
        room,
        joinedAt: new Date()
      });
      userRooms.set(socket.id, room);

      // Join socket room
      socket.join(room);
      
      console.log(`👤 ${username} bergabung ke room: ${room}`);

      // Ambil message history
      try {
        const messages = await Message.getRoomMessages(room, 100);
        socket.emit('message_history', messages);
      } catch (error) {
        console.error('Error mengambil history pesan:', error);
        socket.emit('error', { message: 'Gagal mengambil history pesan' });
      }

      // Buat system message untuk user join
      const systemMessage = createSystemMessage(
        `🎉 ${username} bergabung ke chat`,
        room
      );

      // Broadcast ke room bahwa user baru bergabung
      socket.to(room).emit('receive_message', systemMessage);
      
      // Simpan system message ke database
      const savedSystemMessage = new Message(systemMessage);
      await savedSystemMessage.save();

      // Update online users list
      updateOnlineUsers(room);

      // Konfirmasi ke user yang join
      socket.emit('join_success', {
        username,
        room,
        message: `Berhasil bergabung ke room ${room}`
      });

    } catch (error) {
      console.error('Error pada user_join:', error);
      socket.emit('error', { message: 'Terjadi kesalahan server' });
    }
  });

  // Event: Send message
  socket.on('send_message', async (data) => {
    try {
      const user = onlineUsers.get(socket.id);
      
      if (!user) {
        socket.emit('error', { message: 'Anda belum bergabung ke room' });
        return;
      }

      const { username, room } = user;
      const messageText = data.message?.trim();

      if (!messageText) {
        socket.emit('error', { message: 'Pesan tidak boleh kosong' });
        return;
      }

      if (messageText.length > 1000) {
        socket.emit('error', { message: 'Pesan terlalu panjang (maks 1000 karakter)' });
        return;
      }

      // Buat message object
      const messageData = {
        username,
        message: messageText,
        room,
        type: 'user',
        timestamp: new Date()
      };

      // Simpan ke database
      const newMessage = new Message(messageData);
      const savedMessage = await newMessage.save();

      // Broadcast ke semua user di room
      io.to(room).emit('receive_message', savedMessage);

      console.log(`💬 ${username} di ${room}: ${messageText.substring(0, 50)}...`);

    } catch (error) {
      console.error('Error mengirim pesan:', error);
      socket.emit('error', { message: 'Gagal mengirim pesan' });
    }
  });

  // Event: User typing
  socket.on('typing_start', () => {
    const user = onlineUsers.get(socket.id);
    if (user) {
      socket.to(user.room).emit('user_typing', {
        username: user.username,
        isTyping: true
      });
    }
  });

  socket.on('typing_stop', () => {
    const user = onlineUsers.get(socket.id);
    if (user) {
      socket.to(user.room).emit('user_typing', {
        username: user.username,
        isTyping: false
      });
    }
  });

  // Event: Get online users
  socket.on('get_online_users', () => {
    const user = onlineUsers.get(socket.id);
    if (user) {
      updateOnlineUsers(user.room);
    }
  });

  // Event: Disconnect
  socket.on('disconnect', async () => {
    try {
      const user = onlineUsers.get(socket.id);
      
      if (user) {
        const { username, room } = user;
        
        // Hapus dari storage
        onlineUsers.delete(socket.id);
        userRooms.delete(socket.id);

        console.log(`👋 ${username} meninggalkan chat`);

        // Buat system message untuk user leave
        const systemMessage = createSystemMessage(
          `👋 ${username} meninggalkan chat`,
          room
        );

        // Broadcast ke room
        socket.to(room).emit('receive_message', systemMessage);
        
        // Simpan system message ke database
        const savedSystemMessage = new Message(systemMessage);
        await savedSystemMessage.save();

        // Update online users
        updateOnlineUsers(room);
      }
    } catch (error) {
      console.error('Error pada disconnect:', error);
    }
  });

  // Event: Error handling
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
});

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan internal server'
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`\n🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
  console.log(`⏰ Started at: ${new Date().toLocaleString('id-ID')}`);
  console.log(`💡 Health check: http://localhost:${PORT}/api/health\n`);
});

module.exports = server;
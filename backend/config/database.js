const mongoose = require('mongoose');

const connectDatabase = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/chat-app', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Terhubung: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
  } catch (error) {
    console.error('❌ Error Koneksi MongoDB:', error.message);
    process.exit(1);
  }
};

// Event listeners untuk koneksi database
mongoose.connection.on('connected', () => {
  console.log('🟢 Mongoose terhubung ke MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.log('🔴 Error Mongoose:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('🟡 Mongoose terputus dari MongoDB');
});

// Close connection ketika app di-terminate
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Mongoose connection closed through app termination');
  process.exit(0);
});

module.exports = connectDatabase;
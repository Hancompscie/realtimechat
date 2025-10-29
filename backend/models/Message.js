const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username harus diisi'],
    trim: true,
    maxlength: [50, 'Username maksimal 50 karakter']
  },
  message: {
    type: String,
    required: [true, 'Pesan harus diisi'],
    trim: true,
    maxlength: [1000, 'Pesan maksimal 1000 karakter']
  },
  room: {
    type: String,
    required: [true, 'Room harus diisi'],
    default: 'general',
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  type: {
    type: String,
    enum: ['user', 'system'],
    default: 'user'
  }
}, {
  timestamps: true
});

// Index untuk performa query
messageSchema.index({ room: 1, timestamp: 1 });
messageSchema.index({ timestamp: -1 });

// Static method untuk mengambil pesan berdasarkan room
messageSchema.statics.getRoomMessages = async function(room, limit = 100) {
  return await this.find({ room })
    .sort({ timestamp: 1 })
    .limit(limit)
    .lean();
};

// Static method untuk menghapus pesan lama
messageSchema.statics.cleanOldMessages = async function(days = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return await this.deleteMany({ 
    timestamp: { $lt: cutoffDate },
    type: 'user'
  });
};

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
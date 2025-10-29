const express = require('express');
const Message = require('../models/Message');
const router = express.Router();

// GET /api/messages/room/:room - Ambil pesan berdasarkan room
router.get('/room/:room', async (req, res) => {
  try {
    const { room } = req.params;
    const limit = parseInt(req.query.limit) || 100;
    
    if (!room) {
      return res.status(400).json({
        success: false,
        message: 'Parameter room diperlukan'
      });
    }

    const messages = await Message.getRoomMessages(room, limit);
    
    res.json({
      success: true,
      data: messages,
      count: messages.length
    });
  } catch (error) {
    console.error('Error mengambil pesan:', error);
    res.status(500).json({
      success: false,
      message: 'Server error saat mengambil pesan'
    });
  }
});

// GET /api/messages/stats - Statistik pesan
router.get('/stats', async (req, res) => {
  try {
    const totalMessages = await Message.countDocuments();
    const roomStats = await Message.aggregate([
      {
        $group: {
          _id: '$room',
          messageCount: { $sum: 1 },
          lastMessage: { $max: '$timestamp' }
        }
      },
      { $sort: { messageCount: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalMessages,
        roomStats
      }
    });
  } catch (error) {
    console.error('Error mengambil statistik:', error);
    res.status(500).json({
      success: false,
      message: 'Server error saat mengambil statistik'
    });
  }
});

// DELETE /api/messages/cleanup - Hapus pesan lama (admin)
router.delete('/cleanup', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const result = await Message.cleanOldMessages(days);
    
    res.json({
      success: true,
      message: `Berhasil menghapus ${result.deletedCount} pesan yang lebih lama dari ${days} hari`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error membersihkan pesan:', error);
    res.status(500).json({
      success: false,
      message: 'Server error saat membersihkan pesan'
    });
  }
});

module.exports = router;
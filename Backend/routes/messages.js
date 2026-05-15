// ============================================
// CAREERSPHERE — MESSAGES ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const Message = require('../models/message');
const authMiddleware = require('../middleware/auth');

// ---- GET ALL CONVERSATIONS ----
// GET /api/messages/conversations
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    // Get all unique conversation partners
    const messages = await Message.find({
      $or: [{ sender: req.userId }, { receiver: req.userId }],
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'name avatar headline')
      .populate('receiver', 'name avatar headline');

    // Group by conversation partner
    const conversations = {};
    messages.forEach(msg => {
      const partnerId =
        msg.sender._id.toString() === req.userId
          ? msg.receiver._id.toString()
          : msg.sender._id.toString();

      const partner =
        msg.sender._id.toString() === req.userId ? msg.receiver : msg.sender;

      if (!conversations[partnerId]) {
        conversations[partnerId] = {
          partner,
          lastMessage: msg,
          unread: 0,
        };
      }

      // Count unread
      if (msg.receiver._id.toString() === req.userId && !msg.read) {
        conversations[partnerId].unread++;
      }
    });

    res.json(Object.values(conversations));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch conversations' });
  }
});

// ---- GET MESSAGES WITH A USER ----
// GET /api/messages/:userId
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.userId, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.userId },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar');

    // Mark messages as read
    await Message.updateMany(
      { sender: req.params.userId, receiver: req.userId, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch messages' });
  }
});

// ---- SEND MESSAGE ----
// POST /api/messages
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { receiverId, text, type = 'text' } = req.body;

    if (!receiverId || !text?.trim()) {
      return res.status(400).json({ message: 'Receiver and message text are required' });
    }

    if (receiverId === req.userId) {
      return res.status(400).json({ message: 'Cannot send message to yourself' });
    }

    const message = new Message({
      sender: req.userId,
      receiver: receiverId,
      text: text.trim(),
      type,
    });

    await message.save();
    await message.populate('sender', 'name avatar');
    await message.populate('receiver', 'name avatar');

    res.status(201).json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to send message' });
  }
});

// ---- DELETE MESSAGE ----
// DELETE /api/messages/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    if (message.sender.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await message.deleteOne();
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete message' });
  }
});

// ---- UNREAD COUNT ----
// GET /api/messages/unread/count
router.get('/unread/count', authMiddleware, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.userId, read: false,
    });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: 'Failed to get unread count' });
  }
});

module.exports = router;

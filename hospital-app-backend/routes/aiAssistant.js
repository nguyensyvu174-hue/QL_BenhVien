// Thêm vào file routes (ví dụ: routes/ai.js)
const express = require('express');
const router = express.Router();
const { handleAIChat } = require('../controllers/aiAssistantController');
const { authenticate } = require('../middleware/auth');

router.post('/chat', authenticate, handleAIChat);

module.exports = router;
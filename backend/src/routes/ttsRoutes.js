/**
 * TTS Routes
 * API endpoints for text-to-speech
 */

const express = require('express');
const router = express.Router();
const { handleTTS } = require('../controllers/ttsController');

// TTS endpoint
router.post('/tts', handleTTS);

module.exports = router;

/**
 * Chat Routes
 * API endpoints for chat functionality
 */

const express = require('express');
const router = express.Router();
const { handleChat, getCustomers } = require('../controllers/chatController');

// Chat endpoint
router.post('/chat', handleChat);

// Get customer profiles
router.get('/customers', getCustomers);

module.exports = router;

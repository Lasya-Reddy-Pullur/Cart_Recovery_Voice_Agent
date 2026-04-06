/**
 * Health Routes
 * API endpoints for system health
 */

const express = require('express');
const router = express.Router();
const { healthCheck } = require('../controllers/healthController');

// Health check
router.get('/health', healthCheck);

module.exports = router;

/**
 * Routes Index
 * Aggregates all route modules
 */

const express = require('express');
const router = express.Router();

const chatRoutes = require('./chatRoutes');
const healthRoutes = require('./healthRoutes');
const ttsRoutes = require('./ttsRoutes');
const sarvamRoutes = require('./sarvamRoutes');

// Mount routes
router.use('/', chatRoutes);
router.use('/', healthRoutes);
router.use('/', ttsRoutes);
router.use('/', sarvamRoutes);

module.exports = router;

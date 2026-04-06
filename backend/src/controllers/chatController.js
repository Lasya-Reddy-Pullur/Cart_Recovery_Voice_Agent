/**
 * Chat Controller - Cart Recovery Insurance
 * Handles chat-related HTTP requests
 */

const sessionService = require('../services/sessionService');
const chatService = require('../services/chatService');
const { STATES } = require('../config/constants');

/**
 * Handle chat messages
 * POST /api/chat
 */
function handleChat(req, res) {
    const { sessionId, message, isStart, customerId } = req.body;

    if (!sessionId) {
        return res.status(400).json({ error: 'Session ID required' });
    }

    let session = sessionService.getSession(sessionId);

    // Start new call
    if (isStart || !session) {
        session = sessionService.createAndStoreSession(sessionId);

        // Get greeting with customer profile
        const greetingData = chatService.getGreetingMessage(customerId || 'SID001');
        session.customerName = greetingData.profile.name;
        session.customerId = greetingData.customerId;
        session.customerProfile = greetingData.profile;
        session.state = STATES.WAITING_IDENTITY_CONFIRM;

        return res.json({
            response: greetingData.greeting,
            customerName: session.customerName
        });
    }

    // Process based on state
    const response = chatService.processMessage(session, message);

    res.json({
        response,
        state: session.state,
        estimate: session.estimate,
        customerName: session.customerName
    });
}

/**
 * Get customer profiles for testing
 * GET /api/customers
 */
function getCustomers(req, res) {
    const { CUSTOMER_PROFILES } = require('../config/constants');

    const customers = Object.entries(CUSTOMER_PROFILES).map(([id, profile]) => ({
        id,
        name: profile.name,
        age: profile.age,
        location: profile.location
    }));

    res.json({ customers });
}

module.exports = {
    handleChat,
    getCustomers
};

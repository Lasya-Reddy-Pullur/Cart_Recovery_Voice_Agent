/**
 * Session Service
 * Manages user session storage and operations for Cart Recovery Insurance
 */

const { STATES } = require('../config/constants');

// Session storage (in-memory)
const sessions = new Map();

/**
 * Create a new session object
 * @returns {Object} New session object
 */
function createSession() {
    return {
        state: STATES.GREETING,
        customerName: null,
        customerId: null,
        customerProfile: null,
        identityConfirmed: false,
        hasWill: null,
        insuranceGoals: [],
        primaryGoal: null,
        estimate: null,
        completionMethod: null,
        pendingData: {},
        conversationHistory: []
    };
}

/**
 * Get session by ID
 * @param {string} sessionId - Session identifier
 * @returns {Object|undefined} Session object or undefined
 */
function getSession(sessionId) {
    return sessions.get(sessionId);
}

/**
 * Set/update session
 * @param {string} sessionId - Session identifier
 * @param {Object} session - Session object
 */
function setSession(sessionId, session) {
    sessions.set(sessionId, session);
}

/**
 * Create and store a new session
 * @param {string} sessionId - Session identifier
 * @returns {Object} New session object
 */
function createAndStoreSession(sessionId) {
    const session = createSession();
    sessions.set(sessionId, session);
    return session;
}

/**
 * Delete session
 * @param {string} sessionId - Session identifier
 */
function deleteSession(sessionId) {
    sessions.delete(sessionId);
}

/**
 * Check if session exists
 * @param {string} sessionId - Session identifier
 * @returns {boolean}
 */
function hasSession(sessionId) {
    return sessions.has(sessionId);
}

/**
 * Add to conversation history
 * @param {Object} session - Session object
 * @param {string} role - 'user' or 'assistant'
 * @param {string} message - Message content
 */
function addToHistory(session, role, message) {
    session.conversationHistory.push({
        role,
        message,
        timestamp: new Date().toISOString()
    });
}

module.exports = {
    createSession,
    getSession,
    setSession,
    createAndStoreSession,
    deleteSession,
    hasSession,
    addToHistory
};

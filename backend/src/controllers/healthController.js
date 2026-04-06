/**
 * Health Controller
 * System health check endpoints
 */

/**
 * Health check endpoint
 * GET /api/health
 */
function healthCheck(req, res) {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'Cart Recovery Insurance Voice AI'
    });
}

module.exports = {
    healthCheck
};

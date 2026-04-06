/**
 * Server Entry Point
 * Starts the Express server for Cart Recovery Insurance Voice AI
 */

require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`\n🏦 Brilyant Life Insurance - Cart Recovery Voice AI`);
    console.log(`   http://localhost:${PORT}`);
    console.log(`\n   Test Customers: SID001, JOHN002, SARAH003\n`);
});

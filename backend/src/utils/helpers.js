/**
 * Helper utility functions for Cart Recovery Insurance
 */

// Positive response keywords - comprehensive list for natural language variations
const POSITIVE_KEYWORDS = [
    // Standard affirmatives
    'yes', 'yeah', 'yep', 'yup', 'yea', 'ya', 'sure', 'okay', 'ok', 'alright', 'please',
    // Confirmations
    'correct', 'right', 'exactly', 'accurate', 'true', 'indeed', 'affirmative', 'absolutely',
    'definitely', 'certainly', 'of course', 'for sure', 'totally', 'perfect',
    // Agreements
    'that\'s right', 'that\'s correct', 'that is correct', 'that\'s accurate', 'sounds right',
    'sounds good', 'sounds great', 'sounds fine', 'fine with me', 'works for me', 'that works',
    // Continuation
    'go ahead', 'proceed', 'continue', 'let\'s go', 'let\'s do it', 'let\'s proceed',
    'carry on', 'keep going', 'move forward', 'go on', 'let\'s continue',
    // Availability
    'now works', 'now is fine', 'now is good', 'i can talk', 'i have time', 'i\'m free',
    'have a few minutes', 'this works', 'good time', 'convenient', 'available',
    // Acceptance
    'i agree', 'agreed', 'i accept', 'makes sense', 'that makes sense', 'reasonable',
    'understood', 'i understand', 'got it', 'i see', 'clear',
    // Positive interest
    'interested', 'want to', 'would like', 'i\'d like', 'tell me more', 'go for it',
    'sign me up', 'count me in', 'i\'m in', 'let\'s start'
];

// Negative response keywords - comprehensive list for natural language variations
const NEGATIVE_KEYWORDS = [
    // Standard negatives
    'no', 'nope', 'nah', 'nay', 'never', 'not', 'don\'t', 'dont',
    // Rejections
    'cancel', 'stop', 'end', 'quit', 'leave', 'exit', 'hang up', 'disconnect',
    'not interested', 'no thanks', 'no thank you', 'pass', 'decline', 'refuse',
    // Corrections
    'wrong', 'incorrect', 'inaccurate', 'mistake', 'error', 'not right', 'not correct',
    // Busy/unavailable
    'busy', 'can\'t', 'cannot', 'not now', 'not a good time', 'bad time', 'in a meeting',
    'call later', 'call back', 'another time', 'try again', 'not available',
    // Disinterest
    'remove me', 'take me off', 'unsubscribe', 'stop calling', 'don\'t call',
    'not for me', 'i\'m good', 'i\'m fine', 'already have', 'no need'
];

/**
 * Check if text indicates a positive response
 * Uses keyword matching for flexible natural language understanding
 * @param {string} text - User input text
 * @returns {boolean}
 */
function isPositive(text) {
    const lower = text.toLowerCase().trim();

    // Check if any positive keyword is found in the text
    for (const keyword of POSITIVE_KEYWORDS) {
        if (lower.includes(keyword)) {
            // Make sure we're not matching a negative context
            // e.g., "not okay" should not be positive
            const negativeCheck = ['not ', 'don\'t ', 'doesn\'t ', 'isn\'t ', 'no '];
            const keywordIndex = lower.indexOf(keyword);
            const beforeKeyword = lower.substring(Math.max(0, keywordIndex - 10), keywordIndex);

            const hasNegativePrefix = negativeCheck.some(neg => beforeKeyword.includes(neg));
            if (!hasNegativePrefix) {
                return true;
            }
        }
    }

    return false;
}

/**
 * Check if text indicates a negative response
 * Uses keyword matching for flexible natural language understanding
 * @param {string} text - User input text
 * @returns {boolean}
 */
function isNegative(text) {
    const lower = text.toLowerCase().trim();

    // Check if any negative keyword is found in the text
    for (const keyword of NEGATIVE_KEYWORDS) {
        if (lower.includes(keyword)) {
            return true;
        }
    }

    return false;
}

/**
 * Extract name from message using various patterns
 * @param {string} message - User message
 * @returns {string|null}
 */
function extractName(message) {
    const cleaned = message.trim();
    let name = null;

    // Pattern 1: "This is Sid", "I am Sid", "My name is Sid"
    const prefixMatch = cleaned.match(/(?:this is|i am|i'm|my name is|it's|call me|hi i'm|hey i'm|yes this is|speaking)\\s+([A-Za-z]+)/i);
    if (prefixMatch) {
        name = prefixMatch[1];
    }

    // Pattern 2: "Sid here" or "Sid speaking"
    if (!name) {
        const suffixMatch = cleaned.match(/^([A-Za-z]+)\\s+(?:here|speaking|this side)/i);
        if (suffixMatch) {
            name = suffixMatch[1];
        }
    }

    // Pattern 3: Just a single word (the name itself)
    if (!name) {
        const singleWord = cleaned.match(/^([A-Za-z]{2,})$/i);
        if (singleWord) {
            name = singleWord[1];
        }
    }

    // Pattern 4: First capitalized word
    if (!name) {
        const firstWord = cleaned.match(/^([A-Z][a-z]+)/);
        if (firstWord) {
            name = firstWord[1];
        }
    }

    if (name) {
        return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    }

    return null;
}

/**
 * Generate random 4-digit number
 * @returns {string}
 */
function generateLast4Digits() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

/**
 * Format phone number for display
 * @param {string} digits - Phone digits
 * @returns {string}
 */
function displayPhone(digits) {
    return "******" + digits;
}

/**
 * Format phone number for speech (spaced out digits)
 * @param {string} digits - Phone digits
 * @returns {string}
 */
function speakPhone(digits) {
    if (!digits) return "";
    return digits.split('').join(' ');
}

/**
 * Format currency for display
 * @param {number} amount - Amount to format
 * @returns {string}
 */
function formatCurrency(amount) {
    return '$' + amount.toLocaleString();
}

/**
 * Format currency for speech
 * @param {number} amount - Amount to format
 * @returns {string}
 */
function speakCurrency(amount) {
    if (amount >= 1000000) {
        const millions = amount / 1000000;
        return `${millions} million dollars`;
    } else if (amount >= 1000) {
        const thousands = amount / 1000;
        return `${thousands} thousand dollars`;
    }
    return `${amount} dollars`;
}

/**
 * Calculate estimated coverage and premium
 * @param {Object} profile - Customer profile
 * @param {string} primaryGoal - Primary insurance goal
 * @returns {Object} - Coverage and premium estimate
 */
function calculateEstimate(profile, primaryGoal) {
    const { PRICING } = require('../config/constants');

    let coverage;
    const assumedIncome = 100000; // Assumed income for calculation

    // Calculate coverage based on goal
    switch (primaryGoal) {
        case 'protect_family':
            coverage = assumedIncome * 10; // 10x income
            break;
        case 'cover_mortgage':
            coverage = Math.ceil(profile.mortgageRemaining * 1.5 / 100000) * 100000;
            break;
        case 'inheritance':
            coverage = assumedIncome * 5;
            break;
        case 'final_expenses':
            coverage = 50000;
            break;
        default:
            // Combined goals - mortgage + family protection
            coverage = profile.mortgageRemaining + (assumedIncome * 8);
    }

    // Round to nearest 100k
    coverage = Math.ceil(coverage / 100000) * 100000;

    // Calculate premium range based on age
    let premiumRange;
    if (profile.age <= 40) {
        premiumRange = PRICING.ageRanges['30-40'];
    } else if (profile.age <= 50) {
        premiumRange = PRICING.ageRanges['41-50'];
    } else if (profile.age <= 60) {
        premiumRange = PRICING.ageRanges['51-60'];
    } else {
        premiumRange = PRICING.ageRanges['61-70'];
    }

    const coverageUnits = coverage / 100000;
    const minPremium = Math.round(premiumRange.min * coverageUnits);
    const maxPremium = Math.round(premiumRange.max * coverageUnits);

    return {
        coverage,
        minPremium,
        maxPremium,
        termYears: 20
    };
}

/**
 * Detect insurance goal from message
 * @param {string} message - User message
 * @returns {string[]} - Array of detected goals
 */
function detectGoals(message) {
    const { GOAL_KEYWORDS } = require('../config/constants');
    const lower = message.toLowerCase();
    const goals = [];

    for (const [goal, keywords] of Object.entries(GOAL_KEYWORDS)) {
        if (keywords.some(kw => lower.includes(kw))) {
            goals.push(goal);
        }
    }

    return goals;
}

/**
 * Check if user has a will
 * @param {string} message - User message
 * @returns {boolean|null} - true if has will, false if not, null if unclear
 */
function hasWill(message) {
    const { WILL_KEYWORDS } = require('../config/constants');
    const lower = message.toLowerCase();

    // Check for positive indicators first
    if (WILL_KEYWORDS.hasWill.some(kw => lower.includes(kw))) {
        return true;
    }

    // Check for negative indicators
    if (WILL_KEYWORDS.noWill.some(kw => lower.includes(kw))) {
        return false;
    }

    return null;
}

/**
 * Detect completion preference
 * @param {string} message - User message
 * @returns {string|null} - 'online' or 'agent' or null
 */
function detectCompletionMethod(message) {
    const { COMPLETION_KEYWORDS } = require('../config/constants');
    const lower = message.toLowerCase();

    if (COMPLETION_KEYWORDS.agent.some(kw => lower.includes(kw))) {
        return 'agent';
    }

    if (COMPLETION_KEYWORDS.online.some(kw => lower.includes(kw))) {
        return 'online';
    }

    return null;
}

module.exports = {
    isPositive,
    isNegative,
    extractName,
    generateLast4Digits,
    displayPhone,
    speakPhone,
    formatCurrency,
    speakCurrency,
    calculateEstimate,
    detectGoals,
    hasWill,
    detectCompletionMethod
};

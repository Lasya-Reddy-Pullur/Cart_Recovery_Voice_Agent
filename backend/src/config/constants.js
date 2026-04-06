/**
 * Application Constants
 * Centralized configuration for conversation states and services
 */

// Conversation states for Cart Recovery Insurance flow
const STATES = {
    GREETING: 'greeting',
    WAITING_IDENTITY_CONFIRM: 'waiting_identity_confirm',
    WAITING_INTRO_CONSENT: 'waiting_intro_consent',
    CONFIRMING_DETAILS: 'confirming_details',
    ASKING_WILL: 'asking_will',
    ASKING_GOAL: 'asking_goal',
    PRESENTING_ESTIMATE: 'presenting_estimate',
    ASKING_COMPLETION_METHOD: 'asking_completion_method',
    TRANSFER: 'transfer',
    CONNECTING: 'connecting',
    AWAITING_GOODBYE: 'awaiting_goodbye',  // Waiting for user to say thank you before ending
    COMPLETED: 'completed',
    DECLINED: 'declined'
};

// Life insurance goals
const INSURANCE_GOALS = {
    PROTECT_FAMILY: 'protect_family',
    COVER_MORTGAGE: 'cover_mortgage',
    INHERITANCE: 'inheritance',
    FINAL_EXPENSES: 'final_expenses'
};

// Goal keywords for detection - expanded for natural language variations
const GOAL_KEYWORDS = {
    protect_family: [
        'protect', 'family', 'wife', 'husband', 'children', 'kids', 'spouse', 'dependents', 'loved ones',
        'protect my family', 'take care of', 'look after', 'secure', 'financially secure', 'security for',
        'provide for', 'support my', 'if something happens', 'support for my', 'my parents', 'relatives',
        'safety net', 'financial protection', 'peace of mind', 'be protected', 'keep them safe'
    ],
    cover_mortgage: [
        'mortgage', 'house', 'home', 'loan', 'property', 'pay off', 'debt', 'cover the mortgage',
        'home loan', 'housing loan', 'clear the loan', 'settle the mortgage', 'pay the house',
        'home payment', 'house payment', 'real estate', 'property loan', 'outstanding loan',
        'pay off the house', 'clear the debt', 'eliminate debt', 'housing debt'
    ],
    inheritance: [
        'inheritance', 'leave', 'legacy', 'estate', 'heir', 'wealth', 'future', 'pass on',
        'leave behind', 'pass down', 'next generation', 'leave something', 'leave money',
        'for the kids', 'for my children', 'something for my kids', 'financial legacy',
        'wealth transfer', 'generational', 'bequest', 'endowment'
    ],
    final_expenses: [
        'final expense', 'funeral', 'burial', 'cremation', 'end of life', 'death expense',
        'funeral cost', 'burial cost', 'last rites', 'memorial', 'service costs',
        'funeral arrangements', 'death costs', 'final costs', 'passing expenses'
    ]
};

// Will/Estate plan keywords - expanded for natural language variations
const WILL_KEYWORDS = {
    hasWill: [
        'yes', 'have', 'basic', 'simple', 'yes i do', 'i have one', 'have a will', 'basic will',
        'have a basic', 'yes i have', 'got one', 'already have', 'set up', 'prepared',
        'in place', 'drafted', 'completed', 'done', 'written', 'established', 'created',
        'yes we do', 'my lawyer', 'attorney set', 'have an estate', 'trust in place',
        'took care of', 'sorted out', 'arranged', 'figured out', 'affirmative', 'indeed'
    ],
    noWill: [
        'no', 'don\'t', 'dont', 'not yet', 'planning', 'working on', 'no i don\'t', 'i don\'t have',
        'no will', 'haven\'t', 'havent', 'not really', 'need to', 'should probably', 'been meaning to',
        'plan to', 'going to', 'intend to', 'on my list', 'haven\'t gotten around', 'not done',
        'still need to', 'not set up', 'negative', 'nope', 'nah', 'unfortunately no'
    ]
};

// Completion method keywords - expanded for natural language variations
const COMPLETION_KEYWORDS = {
    online: [
        'online', 'myself', 'website', 'internet', 'self', 'by myself', 'complete online', 'do it myself',
        'on my own', 'web', 'digital', 'electronically', 'portal', 'app', 'application online',
        'fill it out', 'fill out myself', 'self service', 'independently', 'without help',
        'i can do it', 'do it later', 'send me the link', 'email me', 'text me', 'send link',
        'i\'ll handle it', 'i\'ll do it', 'prefer online', 'web form', 'digitally'
    ],
    agent: [
        'agent', 'speak', 'talk', 'call', 'person', 'someone', 'help', 'assisted', 'speak with',
        'talk to', 'with an agent', 'licensed agent', 'representative', 'rep', 'advisor',
        'consultant', 'human', 'real person', 'live person', 'assistance', 'guide me',
        'walk me through', 'connect me', 'transfer me', 'transfer', 'phone call', 'on the phone',
        'expert', 'professional', 'get help', 'need help', 'prefer speaking', 'prefer talking',
        'want to speak', 'want to talk', 'speak to someone', 'talk to someone'
    ]
};

// Sample customer profiles for recovery
const CUSTOMER_PROFILES = {
    'SID001': {
        name: 'Sai',
        age: 45,
        location: 'New York',
        maritalStatus: 'married',
        children: 2,
        mortgageRemaining: 400000,
        phone: '9876543210'
    },
    'JOHN002': {
        name: 'John',
        age: 38,
        location: 'California',
        maritalStatus: 'married',
        children: 1,
        mortgageRemaining: 350000,
        phone: '9123456780'
    },
    'SARAH003': {
        name: 'Sarah',
        age: 52,
        location: 'Texas',
        maritalStatus: 'single',
        children: 3,
        mortgageRemaining: 250000,
        phone: '8765432109'
    }
};

// Pricing tiers based on age and coverage
const PRICING = {
    // Monthly premium ranges per $100k coverage for 20-year term
    ageRanges: {
        '30-40': { min: 8, max: 15 },
        '41-50': { min: 12, max: 25 },
        '51-60': { min: 20, max: 40 },
        '61-70': { min: 35, max: 60 }
    },
    // Coverage multipliers based on needs
    coverageMultipliers: {
        protect_family: 10,      // 10x income
        cover_mortgage: 1.5,     // 1.5x mortgage
        inheritance: 5,          // 5x for legacy
        final_expenses: 0.5      // Minimal coverage
    }
};

module.exports = {
    STATES,
    INSURANCE_GOALS,
    GOAL_KEYWORDS,
    WILL_KEYWORDS,
    COMPLETION_KEYWORDS,
    CUSTOMER_PROFILES,
    PRICING
};

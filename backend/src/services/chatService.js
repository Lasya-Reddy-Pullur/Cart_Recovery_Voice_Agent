/**
 * Chat Service - Cart Recovery Insurance
 * Main business logic for conversation handling
 * 
 * This service handles the cart abandonment recovery flow for life insurance applications.
 * The conversation flow follows this pattern:
 * 1. Identify caller (confirm identity)
 * 2. Introduction and consent to proceed
 * 3. Confirm profile details
 * 4. Ask about will/estate plan
 * 5. Ask about insurance goals
 * 6. Present coverage estimate
 * 7. Ask completion preference (online or agent)
 * 8. Transfer or provide completion link
 */

const { STATES, CUSTOMER_PROFILES } = require('../config/constants');
const {
    isPositive,
    isNegative,
    extractName,
    formatCurrency,
    speakCurrency,
    calculateEstimate,
    detectGoals,
    hasWill,
    detectCompletionMethod
} = require('../utils/helpers');

/**
 * Normalize every response to { text, speech }.
 * When speech differs from display text (e.g. currency), pass both.
 */
function reply(text, speech) {
    return { text, speech: speech || text };
}

/**
 * Process incoming message based on session state
 * @param {Object} session - User session
 * @param {string} message - User message
 * @returns {{ text: string, speech: string }} Response message
 */
function processMessage(session, message) {
    const lower = message.toLowerCase().trim();

    switch (session.state) {
        case STATES.WAITING_IDENTITY_CONFIRM:
            return handleIdentityConfirm(session, message);

        case STATES.WAITING_INTRO_CONSENT:
            return handleIntroConsent(session, lower);

        case STATES.CONFIRMING_DETAILS:
            return handleDetailsConfirmation(session, lower);

        case STATES.ASKING_WILL:
            return handleWillQuestion(session, message);

        case STATES.ASKING_GOAL:
            return handleGoalQuestion(session, message);

        case STATES.PRESENTING_ESTIMATE:
            return handleEstimateResponse(session, lower);

        case STATES.ASKING_COMPLETION_METHOD:
            return handleCompletionMethod(session, message);

        case STATES.TRANSFER:
            return handleTransfer(session, message);

        case STATES.DECLINED:
            return handleDeclined(session, lower);

        case STATES.AWAITING_GOODBYE:
            return handleAwaitingGoodbye(session, lower);

        case STATES.COMPLETED:
            return reply("Thank you for choosing Brilyant Life Insurance. Have a wonderful day!");

        case STATES.CONNECTING:
            return reply("Please hold while I connect you to a licensed agent...");

        default:
            return reply("I'm sorry, I didn't understand. How may I assist you?");
    }
}

/**
 * Handle identity confirmation
 * Supports various natural phrasings for identity confirmation
 */
function handleIdentityConfirm(session, message) {
    const lower = message.toLowerCase();

    // Keywords that indicate identity confirmation (natural variations)
    const identityConfirmKeywords = [
        'this is', 'speaking', 'yes', 'that\'s me', 'thats me', 'it\'s me', 'its me',
        'you got it', 'you got the right', 'right person', 'correct person',
        'i am', 'i\'m', 'my name', 'call me', 'here', 'present', 'you reached'
    ];

    // Keywords that indicate wrong person
    const wrongPersonKeywords = [
        'wrong number', 'wrong person', 'not me', 'not him', 'not her', 'not them',
        'different person', 'someone else', 'who is this', 'don\'t know', 'never heard',
        'not that person', 'mistaken'
    ];

    // Check if user confirms identity
    const isIdentityConfirmed = isPositive(lower) || identityConfirmKeywords.some(kw => lower.includes(kw));

    if (isIdentityConfirmed && !wrongPersonKeywords.some(kw => lower.includes(kw))) {
        const name = extractName(message);
        if (name) {
            session.customerName = name;
        }

        session.identityConfirmed = true;
        session.state = STATES.WAITING_INTRO_CONSENT;

        return reply(`Hi Sai, this is Zara calling from Brilyant Life Insurance. You recently started a life insurance application with us but didn't get a chance to finish it. Is now a good time to quickly review your options?`);
    }

    if (isNegative(lower) || wrongPersonKeywords.some(kw => lower.includes(kw))) {
        session.state = STATES.DECLINED;
        return reply("I apologize for the confusion. I must have the wrong number. Have a great day!");
    }

    const name = extractName(message);
    if (name) {
        session.customerName = name;
        session.identityConfirmed = true;
        session.state = STATES.WAITING_INTRO_CONSENT;

        return reply(`Hi ${session.customerName}, this is Zara calling from Brilyant Life Insurance. You recently started a life insurance application with us but didn't get a chance to finish it. Is now a good time to quickly review your options?`);
    }

    return reply("I'm sorry, I didn't catch that. Am I speaking with the right person?");
}

/**
 * Handle introduction consent
 * Supports various natural phrasings for availability confirmation
 */
function handleIntroConsent(session, lower) {
    // Keywords indicating user is available/willing to talk
    const availableKeywords = [
        'works', 'fine', 'sure', 'go ahead', 'let\'s talk', 'let\'s do it', 'proceed',
        'available', 'free', 'have time', 'can talk', 'listening', 'tell me',
        'i\'m ready', 'ready', 'shoot', 'fire away', 'go on', 'continue',
        'what is it', 'what\'s this about', 'why are you calling', 'moment'
    ];

    // Keywords indicating user is busy/unavailable
    const unavailableKeywords = [
        'busy', 'later', 'call back', 'callback', 'meeting', 'driving', 'working',
        'can\'t talk', 'cannot talk', 'at work', 'in class', 'not now', 'bad time',
        'another time', 'reschedule', 'tomorrow', 'next week', 'this evening',
        'tonight', 'this weekend', 'after work'
    ];

    const isAvailable = isPositive(lower) || availableKeywords.some(kw => lower.includes(kw));
    const isUnavailable = isNegative(lower) || unavailableKeywords.some(kw => lower.includes(kw));

    if (isUnavailable) {
        session.state = STATES.DECLINED;
        return reply("No problem at all. When would be a better time to reach you? I can schedule a callback at your convenience.");
    }

    if (isAvailable) {
        session.state = STATES.CONFIRMING_DETAILS;
        const profile = session.customerProfile;

        const childrenText = profile.children === 1 ? 'one child' : `${profile.children} children`;
        const mortgageText = formatCurrency(profile.mortgageRemaining);

        return reply(
            `Great, thanks. I'll keep it brief. Let me quickly confirm a few details. You're ${profile.age} years old, located in ${profile.location}, ${profile.maritalStatus} with ${childrenText}, and you have about ${mortgageText} remaining on your mortgage. Does that sound right?`,
            `Great, thanks. I'll keep it brief. Let me quickly confirm a few details. You're ${profile.age} years old, located in ${profile.location}, ${profile.maritalStatus} with ${childrenText}, and you have about ${speakCurrency(profile.mortgageRemaining)} remaining on your mortgage. Does that sound right?`
        );
    }

    if (lower.includes('minute') || lower.includes('quick') || lower.includes('how long') || lower.includes('take')) {
        return reply("It will only take about 2-3 minutes. I just need to confirm a few details and give you a quick estimate. Is that okay?");
    }

    return reply("Is now a good time to quickly go over your life insurance options? It will only take a few minutes.");
}

/**
 * Handle details confirmation
 */
function handleDetailsConfirmation(session, lower) {
    if (isPositive(lower)) {
        session.state = STATES.ASKING_WILL;
        return reply("Perfect. I just have a couple of quick questions to complete your profile. Do you currently have a will or estate plan in place?");
    }

    if (isNegative(lower) || lower.includes('wrong') || lower.includes('incorrect')) {
        return reply("I apologize for the incorrect information. Could you please tell me which details need to be updated?");
    }

    if (lower.includes('age') || lower.includes('old') || lower.includes('years')) {
        return reply("I understand. What is your correct age?");
    }

    if (lower.includes('mortgage') || lower.includes('house') || lower.includes('home')) {
        return reply("Got it. What is the current balance remaining on your mortgage?");
    }

    if (lower.includes('location') || lower.includes('state') || lower.includes('city')) {
        return reply("I see. What is your current location?");
    }

    if (lower.includes('married') || lower.includes('single') || lower.includes('divorced')) {
        return reply("Understood. What is your current marital status?");
    }

    if (lower.includes('child') || lower.includes('kid')) {
        return reply("Noted. How many children do you have?");
    }

    return reply("Is the information I mentioned correct—your age, location, marital status, and mortgage balance?");
}

/**
 * Handle will question
 * Returns exact dialogue based on whether user has a will or not
 */
function handleWillQuestion(session, message) {
    const willStatus = hasWill(message);
    const lower = message.toLowerCase();

    if (lower.includes('trust') || lower.includes('attorney') || lower.includes('lawyer')) {
        session.hasWill = true;
        session.state = STATES.ASKING_GOAL;
        return reply("That's great that you've worked with professionals on your estate planning. And what's your main goal with life insurance—protecting your family, covering the mortgage, leaving an inheritance, or handling final expenses?");
    }

    if (willStatus === true) {
        session.hasWill = true;
        session.state = STATES.ASKING_GOAL;
        return reply("Got it. And what's your main goal with life insurance—protecting your family, covering the mortgage, leaving an inheritance, or handling final expenses?");
    }

    if (willStatus === false || lower.includes('meaning to') || lower.includes('planning') ||
        lower.includes('working on') || lower.includes('thinking') || lower.includes('not yet') ||
        lower.includes('no') || lower.includes('don\'t') || lower.includes('haven\'t')) {
        session.hasWill = false;
        session.state = STATES.ASKING_GOAL;
        return reply("That's completely fine—many people are in the same situation. Life insurance can actually work hand in hand with estate planning. What's your main goal with getting life insurance—protecting your family, covering the mortgage, leaving an inheritance, or handling final expenses?");
    }

    return reply("Just to clarify, do you currently have a will or any estate plan in place? A simple yes or no works.");
}

/**
 * Handle goal question
 */
function handleGoalQuestion(session, message) {
    const goals = detectGoals(message);

    if (goals.length > 0) {
        session.insuranceGoals = goals;
        session.primaryGoal = goals[0];

        if (goals.includes('protect_family') && goals.includes('cover_mortgage')) {
            session.primaryGoal = 'combined';
        }

        const estimate = calculateEstimate(session.customerProfile, session.primaryGoal);
        session.estimate = estimate;
        session.state = STATES.PRESENTING_ESTIMATE;

        const coverageFormatted = formatCurrency(estimate.coverage);
        const coverageSpeech = speakCurrency(estimate.coverage);

        return reply(
            `That makes sense. Based on the information you shared, the estimate comes out to about ${coverageFormatted} in coverage for a ${estimate.termYears}-year term, with monthly payments between $${estimate.minPremium} and $${estimate.maxPremium}. How does that sound?`,
            `That makes sense. Based on the information you shared, the estimate comes out to about ${coverageSpeech} in coverage for a ${estimate.termYears}-year term, with monthly payments between ${estimate.minPremium} and ${estimate.maxPremium} dollars. How does that sound?`
        );
    }

    const lower = message.toLowerCase();

    if (lower.includes('all') || lower.includes('everything') || lower.includes('both')) {
        session.insuranceGoals = ['protect_family', 'cover_mortgage'];
        session.primaryGoal = 'combined';

        const estimate = calculateEstimate(session.customerProfile, session.primaryGoal);
        session.estimate = estimate;
        session.state = STATES.PRESENTING_ESTIMATE;

        const coverageFormatted = formatCurrency(estimate.coverage);
        const coverageSpeech = speakCurrency(estimate.coverage);

        return reply(
            `Great, comprehensive coverage is always a smart choice. Based on the information you shared, the estimate comes out to about ${coverageFormatted} in coverage for a ${estimate.termYears}-year term, with monthly payments between $${estimate.minPremium} and $${estimate.maxPremium}. How does that sound?`,
            `Great, comprehensive coverage is always a smart choice. Based on the information you shared, the estimate comes out to about ${coverageSpeech} in coverage for a ${estimate.termYears}-year term, with monthly payments between ${estimate.minPremium} and ${estimate.maxPremium} dollars. How does that sound?`
        );
    }

    if (lower.includes('not sure') || lower.includes('don\'t know') || lower.includes('help me')) {
        return reply("No problem. Most people in your situation with a family and mortgage typically look for coverage that would protect their loved ones and help pay off the home if something happened. Does that resonate with you?");
    }

    return reply("I want to make sure I recommend the right coverage. Would you say your main priority is protecting your family financially, paying off your mortgage, leaving something for your children, or covering final expenses?");
}

/**
 * Handle estimate response
 */
function handleEstimateResponse(session, lower) {
    if (isPositive(lower) || lower.includes('good') || lower.includes('great') || lower.includes('fine') || lower.includes('reasonable') || lower.includes('affordable')) {
        session.state = STATES.ASKING_COMPLETION_METHOD;
        return reply("Great-That's a very popular opinion. From here, you can either complete the application online in about five minutes, or speak directly with a licensed Brilyant agent who can walk you through everything. Which would you prefer?");
    }
    if (isNegative(lower) || lower.includes('expensive') || lower.includes('too much') || lower.includes('high')) {
        const lowerCoverage = Math.round(session.estimate.coverage * 0.7 / 100000) * 100000;
        const lowerMin = Math.round(session.estimate.minPremium * 0.7);
        const lowerMax = Math.round(session.estimate.maxPremium * 0.7);

        return reply(
            `I understand budget is important. We could also look at ${formatCurrency(lowerCoverage)} in coverage, which would bring the monthly payment down to around $${lowerMin} to $${lowerMax}. Would that work better for you?`,
            `I understand budget is important. We could also look at ${speakCurrency(lowerCoverage)} in coverage, which would bring the monthly payment down to around ${lowerMin} to ${lowerMax} dollars. Would that work better for you?`
        );
    }

    if (lower.includes('how') || lower.includes('why') || lower.includes('explain')) {
        return reply("The estimate is based on your age, health profile assumptions, and the coverage amount needed to protect your family and mortgage. The final rate will be determined after you complete the full application. Would you like to proceed?");
    }

    if (lower.includes('think') || lower.includes('consider') || lower.includes('later')) {
        return reply("Of course, take your time. I can send you a summary via email or text so you have all the details. Would you like that?");
    }

    return reply("Would you like to move forward with this coverage option?");
}

/**
 * Handle completion method selection
 */
function handleCompletionMethod(session, message) {
    const method = detectCompletionMethod(message);

    if (method === 'agent') {
        session.completionMethod = 'agent';
        session.state = STATES.TRANSFER;
        return reply("Absolutely. Since you're available now, I'll go ahead and connect you to a licensed Brilyant agent. Please stay on the line—this will just take a moment.");
    }

    if (method === 'online') {
        session.completionMethod = 'online';
        session.state = STATES.AWAITING_GOODBYE;
        return reply("Perfect! I'll send you a secure link to complete your application online. It takes about 5 minutes. You'll receive it via email shortly. Your information is protected under HIPAA guidelines, and your coverage could begin as early as today once approved. Thank you for choosing Brilyant Life Insurance!");
    }

    const lower = message.toLowerCase();

    if (lower.includes('question') || lower.includes('ask')) {
        return reply("Of course, I'd be happy to help. What questions do you have about the coverage or application process?");
    }

    if (lower.includes('both') || lower.includes('either')) {
        return reply("Both options lead to the same great coverage. Speaking with an agent is helpful if you have questions, while online is faster if you prefer self-service. Which sounds better for your needs?");
    }

    return reply("Would you prefer to complete the application online by yourself, or would you like to speak with a licensed agent who can guide you through it?");
}

/**
 * Handle transfer to agent
 */
function handleTransfer(session, message) {
    session.state = STATES.CONNECTING;
    return reply("I'm transferring your call now. Thanks for your time today, " + session.customerName + ". Your information is protected under HIPAA guidelines, and your coverage could begin as soon as today. One moment while I connect you...");
}

/**
 * Handle declined or callback requests
 */
function handleDeclined(session, lower) {
    // Keywords for scheduling callbacks
    const callbackKeywords = ['callback', 'call back', 'later', 'tomorrow', 'week', 'schedule', 'another time'];

    // Keywords for email/text preference
    const emailKeywords = ['email', 'text', 'send', 'message', 'mail'];

    if (callbackKeywords.some(kw => lower.includes(kw))) {
        session.state = STATES.AWAITING_GOODBYE;
        return reply("Absolutely, I'll make a note to call you back. What day and time works best for you?");
    }

    if (emailKeywords.some(kw => lower.includes(kw))) {
        session.state = STATES.AWAITING_GOODBYE;
        return reply("Sure, I can send you the information by email or text instead. Which would you prefer?");
    }

    if (isNegative(lower) || lower.includes('not interested') || lower.includes('remove')) {
        session.state = STATES.AWAITING_GOODBYE;
        return reply("I understand completely. I'll make a note of that in your file. Your information is protected under HIPAA guidelines. Thank you for your time today. Have a great day!");
    }

    return reply("Would you like me to schedule a callback for a more convenient time, or would you prefer to receive the information by email?");
}

/**
 * Handle awaiting goodbye - wait for user to say thank you before ending
 */
function handleAwaitingGoodbye(session, lower) {
    // Keywords indicating gratitude or goodbye
    const goodbyeKeywords = [
        'thank', 'thanks', 'thank you', 'thankyou', 'appreciated', 'appreciate',
        'bye', 'goodbye', 'good bye', 'take care', 'have a good', 'have a nice',
        'that\'s all', 'thats all', 'nothing else', 'all good', 'all set',
        'perfect', 'great', 'awesome', 'wonderful', 'okay', 'ok', 'alright',
        'sounds good', 'will do', 'got it', 'noted', 'understood'
    ];

    if (goodbyeKeywords.some(kw => lower.includes(kw))) {
        session.state = STATES.COMPLETED;
        return reply(`You're welcome, ${session.customerName}! It was my pleasure assisting you today. Have a wonderful day!`);
    }

    if (lower.includes('question') || lower.includes('ask') || lower.includes('help') || lower.includes('one more')) {
        return reply("Of course! What else can I help you with?");
    }

    if (lower.includes('am') || lower.includes('pm') || lower.includes('morning') || lower.includes('afternoon') || lower.includes('evening') || lower.includes('o\'clock')) {
        session.state = STATES.COMPLETED;
        return reply(`Perfect, I've noted that down. We'll give you a call at that time. Your information is protected under HIPAA guidelines, and your coverage could begin as soon as today. Thank you for your time today, ${session.customerName}. Have a great day!`);
    }

    if (lower.includes('@') || lower.includes('dot com') || lower.includes('.com')) {
        session.state = STATES.COMPLETED;
        return reply(`Great, I'll send that information to your email shortly. Your information is protected under HIPAA guidelines, and your coverage could begin as soon as today. Thank you for your time today, ${session.customerName}. Have a wonderful day!`);
    }

    return reply("Is there anything else I can help you with today?");
}

/**
 * Get greeting message - identify caller
 */
function getGreetingMessage(customerId = 'SID001') {
    // Get customer profile
    const profile = CUSTOMER_PROFILES[customerId] || CUSTOMER_PROFILES['SID001'];

    return {
        greeting: reply(`Hi, am I speaking with ${profile.name}?`),
        profile: profile,
        customerId: customerId
    };
}

/**
 * Generate summary for the customer
 */
function generateSummary(session) {
    let summary = `📋 Brilyant Life Insurance - Application Summary\n\n`;
    summary += `Customer: ${session.customerName}\n`;

    if (session.customerProfile) {
        summary += `Age: ${session.customerProfile.age}\n`;
        summary += `Location: ${session.customerProfile.location}\n`;
        summary += `Marital Status: ${session.customerProfile.maritalStatus}\n`;
        summary += `Children: ${session.customerProfile.children}\n`;
        summary += `Mortgage: ${formatCurrency(session.customerProfile.mortgageRemaining)}\n\n`;
    }

    if (session.estimate) {
        summary += `Coverage Estimate:\n`;
        summary += `✓ Coverage Amount: ${formatCurrency(session.estimate.coverage)}\n`;
        summary += `✓ Term: ${session.estimate.termYears} years\n`;
        summary += `✓ Monthly Premium: $${session.estimate.minPremium} - $${session.estimate.maxPremium}\n\n`;
    }

    summary += `Goals: ${session.insuranceGoals.join(', ') || 'Not specified'}\n`;
    summary += `Has Will: ${session.hasWill ? 'Yes' : 'No'}\n`;
    summary += `\nComplete your application at: apply.guardianlife.com`;

    return summary;
}

module.exports = {
    processMessage,
    getGreetingMessage,
    generateSummary
};

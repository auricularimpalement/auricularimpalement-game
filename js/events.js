// GAME EVENTS
// The game only reports what happened. WordPress will decide what an event is worth,
// so never put credit amounts or API credentials in this file.

// Scores that trigger a 'score_milestone' event (once each per run)
const SCORE_MILESTONES = [1000, 5000, 10000]

// Every report goes through here, so this is the only place to change when the API is ready
function reportEvent(type, data = {}) {
    console.log('[game event]', { type, ...data })
}

// Report each milestone passed when the score goes from previousScore to newScore
function reportScoreMilestones(previousScore, newScore) {
    for (const milestone of SCORE_MILESTONES) {
        if (previousScore < milestone && newScore >= milestone) {
            reportEvent('score_milestone', { milestone })
        }
    }
}

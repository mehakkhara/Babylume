// Journal starters: the first few words of a line, so nobody faces a blank
// one. Shown on Today as a row of chips; a tap drops the words into the input
// ("Today we ") and she finishes the sentence.
//
// They are openers, not questions. A question assumes something happened
// ("What sound did she make?" on a quiet day has no answer), and an
// unanswerable prompt feels like homework. Every starter here can be finished
// truthfully on any day at any age, and she picks whichever fits, or none.
// Placeholders ({baby}, {Baby}) are filled in by personalize().

const STARTERS = [
  'Today we ',
  '{Baby} loved ',
  'I want to remember ',
  'The best part of today was ',
  '{Baby} discovered ',
  'Funniest moment: ',
  'Right now {baby} is into ',
  'Something new: ',
  'I noticed ',
  'Today felt ',
  '{Baby} and I ',
  'A small win: ',
]

// All of them, starting from a different one each day so the first chips on
// screen change. `day` is a whole-day count (dayIndex() in dailyTip.js).
export function startersForDay(day) {
  const n = STARTERS.length
  const start = ((day % n) + n) % n
  return [...STARTERS.slice(start), ...STARTERS.slice(0, start)]
}

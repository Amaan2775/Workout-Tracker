// Parse typed or spoken set entries like "10 reps at 20", "20 kg x 10", "10 x 20", "45 seconds".
// Returns { reps, weight, duration } with only the fields it found, or null.
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20 };

export function parseQuickEntry(text, tracking = 'weight') {
  let t = String(text || '').toLowerCase().replace(/,/g, '.').replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\b/g, w => WORDS[w]);
  const nums = [...t.matchAll(/\d+(?:\.\d+)?/g)].map(m => parseFloat(m[0]));
  if (nums.length === 0) return null;

  if (tracking === 'time') return { duration: nums[0] };

  // Explicit units win
  const reps = t.match(/(\d+(?:\.\d+)?)\s*(?:reps?|times|x\s*$)/);
  const weight = t.match(/(\d+(?:\.\d+)?)\s*(?:kgs?|kilos?|lbs?|pounds?)/) || t.match(/(?:at|with|@)\s*(\d+(?:\.\d+)?)/);
  if (reps && weight) return { reps: parseFloat(reps[1]), weight: parseFloat(weight[1]) };
  if (reps && nums.length === 1) return { reps: parseFloat(reps[1]) };
  if (weight && nums.length === 1) return tracking === 'reps' ? { reps: nums[0] } : { weight: parseFloat(weight[1]) };

  if (tracking === 'reps') return { reps: nums[0] };
  if (nums.length === 1) return { reps: nums[0] };

  // "10 x 20" / "10 for 20": reps first. "20 kg for 10" was handled above by the unit.
  if (reps) return { reps: parseFloat(reps[1]), weight: nums.find(n => n !== parseFloat(reps[1])) ?? nums[1] };
  if (weight) return { weight: parseFloat(weight[1]), reps: nums.find(n => n !== parseFloat(weight[1])) ?? nums[0] };
  return { reps: nums[0], weight: nums[1] };
}

// Barbell plate loading: plates per side for a target total weight.
export function platesPerSide(total, bar, available) {
  let side = (total - bar) / 2;
  if (!(side > 0)) return { plates: [], left: 0 };
  const plates = [];
  [...available].sort((a, b) => b - a).forEach(p => {
    while (side + 1e-9 >= p) { plates.push(p); side = Math.round((side - p) * 1000) / 1000; }
  });
  return { plates, left: Math.round(side * 1000) / 1000 };
}

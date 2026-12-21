import { readings, variants } from './pinyin.js'
import { entries } from './words.js'
import { additions } from './more.js'

export const LIMIT = 10
export const dimensions = ['han', 'initial', 'final', 'tone']
const parse = data => data.trim().split('\n').map(line => {
  const [word, ...sounds] = line.split(' ')
  return [word, sounds]
})
const initialBank = new Map(parse(entries))
const extra = parse(additions)
const dictionary = new Map([...initialBank, ...extra])
export const wordCount = dictionary.size

// Make a contextual reading available even when the player uses the same
// character in a guess that is not itself in the answer bank.
for (const [word, sounds] of dictionary) {
  Array.from(word).forEach((han, i) => {
    if (readings[han] === sounds[i]) return
    const choices = variants[han] ||= []
    if (!choices.includes(sounds[i])) choices.push(sounds[i])
  })
}

// Keep the order of the answer bank fixed so saved links stay reproducible.
function mix(n) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return (n ^ (n >>> 16)) >>> 0
}
function shuffle(words) {
  const deck = Array.from(words)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = mix(i + 16804) % (i + 1)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}
const original = shuffle(initialBank.keys())
const added = shuffle(extra.map(([word]) => word))
const dayMs = 86400000
const firstExpandedDay = Date.UTC(2026, 11, 22) / dayMs

// Continue the original daily sequence, inserting new words at shuffled slots.
// The last pre-expansion answer stays at the back of the old queue.
let next = firstExpandedDay
const daily = shuffle(dictionary.keys()).map(word =>
  initialBank.has(word) ? original[next++ % original.length] : word)

export function dateSeed(time = Date.now()) {
  return new Date(+time + 8 * 3600000).toISOString().slice(0, 10).replaceAll('-', '')
}

export function parseSeed(value) {
  const seed = value.trim().replace(/[０-９]/g, digit => String(digit.charCodeAt(0) - 65296))
  if (!/^\d*$/.test(seed)) throw Error('种子只能包含数字 0 到 9')
  if (seed.length > 256) throw Error('种子最长为 256 位')
  return seed
}

export function answerFor(seed, legacy = false) {
  // A date draws from a shuffled deck without repeats until all words are used.
  // Entering YYYYMMDD manually always reproduces the daily puzzle.
  if (/^[1-9]\d{7}$/.test(seed)) {
    const day = Date.UTC(+seed.slice(0, 4), +seed.slice(4, 6) - 1, +seed.slice(6))
    if (dateSeed(day) === seed) {
      const number = day / dayMs
      if (!legacy && number >= firstExpandedDay) return daily[(number - firstExpandedDay) % daily.length]
      return original[((number % original.length) + original.length) % original.length]
    }
  }
  // Hash the digits as text, keeping leading zeros and arbitrary precision.
  let n = 2166136261
  for (const digit of seed) n = Math.imul(n ^ digit.charCodeAt(0), 16777619)
  // Keep old mappings when the enlarged pool selects the original bank.
  const hash = mix(n)
  const slot = hash % dictionary.size
  if (legacy || slot < original.length) return original[hash % original.length]
  return added[slot - original.length]
}

export function optionsFor(word, index) {
  const han = Array.from(word)[index]
  const known = dictionary.get(word)?.[index]
  return [...new Set([known, readings[han], ...(variants[han] || [])].filter(Boolean))]
}

export function syllable(han, sound) {
  const letters = sound.slice(0, -1).replace('v', 'ü')
  const initial = /^[mn]g?$/.test(letters) ? '' : letters.match(/^(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcswy])/)?.[0] || ''
  return { han, sound, initial, final: letters.slice(initial.length), tone: sound.slice(-1) }
}

export function spell(word, sounds = []) {
  return Array.from(word, (han, i) => {
    const choices = optionsFor(word, i)
    const sound = choices.includes(sounds[i]) ? sounds[i] : choices[0]
    return sound ? syllable(han, sound) : { han }
  })
}

export function toneIndex(final) {
  if (final.includes('a')) return final.indexOf('a')
  if (final.includes('e')) return final.indexOf('e')
  if (final.includes('ou')) return final.indexOf('o')
  return Math.max(0, final.search(/[aiouü](?!.*[aiouü])/))
}

export function accented({ initial, final, tone }) {
  const index = toneIndex(final)
  return initial + (final.slice(0, index + 1) + ('\u0304\u0301\u030c\u0300'[tone - 1] || '') + final.slice(index + 1)).normalize('NFC')
}

// Grade each feature independently. Consume exact matches before misplaced ones,
// so duplicates on one line cannot claim the same occurrence twice.
export function grade(guess, target) {
  const marks = guess.map(() => ({}))
  for (const key of dimensions) {
    const pool = new Map()
    target.forEach((unit, i) => {
      const value = unit[key]
      if (value && value === guess[i][key]) marks[i][key] = 'hit'
      else if (value) pool.set(value, (pool.get(value) || 0) + 1)
    })
    guess.forEach((unit, i) => {
      if (marks[i][key]) return
      const count = pool.get(unit[key]) || 0
      marks[i][key] = count > 0 ? 'near' : 'miss'
      if (count) pool.set(unit[key], count - 1)
    })
  }
  return marks
}

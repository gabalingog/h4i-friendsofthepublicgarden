// Stand-in for AI tag suggestions (no model or API call). Suggestions come from two signals:
//   1. Keywords in the photo's title/filename (e.g. "PG" → Public Garden, "fall" → Autumn).
//   2. Tag co-occurrence across the other photos: tags that usually appear alongside
//      the tags this photo already has.
// TODO: replace with real Google Vision suggestions once the backend exists.

import { COLLECTIONS, type Photo } from './mock_data'

export type TagSuggestion = {
  tag: string
  confidence: number // 0–1
  reason: string
}

export const SUGGESTER_NAME = 'FPG Tag Matcher (keywords + co-occurrence)'

// Title patterns → tags. Location codes at the start of the filename follow the
// archive's naming convention ("PG, spring, ...").
export const KEYWORD_RULES: { pattern: RegExp; tags: string[] }[] = [
  // Location codes (PG, BC, CAM) come from the collections list.
  ...COLLECTIONS.map(c => ({ pattern: new RegExp(`^${c.code}\\b`, 'i'), tags: [c.name] })),
  { pattern: /\bspring\b/i, tags: ['Spring'] },
  { pattern: /\bsummer\b/i, tags: ['Summer'] },
  { pattern: /\b(fall|autumn)\b/i, tags: ['Autumn'] },
  { pattern: /\b(winter|snow)\b/i, tags: ['Winter'] },
  { pattern: /\bsnow/i, tags: ['Snow'] },
  { pattern: /\bswan ?boats?\b/i, tags: ['Swan Boats'] },
  { pattern: /\b(statue|sculpture|monument|memorial)s?\b/i, tags: ['Statue'] },
  { pattern: /\bfountains?\b/i, tags: ['Fountain'] },
  { pattern: /\b(trees?|foliage|shrubbery)\b/i, tags: ['Trees'] },
  { pattern: /\bfoliage\b/i, tags: ['Foliage'] },
  { pattern: /\b(blooms?|flowers?|tulips?|roses?|tropicals)\b/i, tags: ['Flowers'] },
  { pattern: /\b(lagoon|pond)\b/i, tags: ['Water'] },
  { pattern: /\bbandstand\b/i, tags: ['Parkman Bandstand'] },
  { pattern: /\bwashington\b/i, tags: ['George Washington Statue'] },
  { pattern: /\bcollins\b/i, tags: ['Patrick Collins Memorial'] },
  { pattern: /\bhamilton\b/i, tags: ['Alexander Hamilton Statue'] },
]

// A photo has at most one tag from each group, so never suggest a second one.
export const EXCLUSIVE_GROUPS = [
  ['Public Garden', 'Boston Common', 'Commonwealth Avenue Mall'],
  ['Spring', 'Summer', 'Autumn', 'Winter'],
]

const KEYWORD_CONFIDENCE = 0.92
const VOCAB_CONFIDENCE = 0.8
const COOCCURRENCE_WEIGHT = 0.75
const MIN_CONFIDENCE = 0.4
const MAX_SUGGESTIONS = 5
// Co-occurrence only suggests general tags used on at least this many photos, so one
// photo's landmark (e.g. "Parkman Bandstand") isn't pushed onto unrelated photos.
const MIN_TAG_SUPPORT = 2
// ...and only when the photo's existing tag appears on at least this many other photos,
// so one example isn't treated as a pattern.
const MIN_EVIDENCE = 2

export const norm = (s: string) => s.trim().toLowerCase()
// Crude singularization so "tree" matches "Trees".
export const stem = (w: string) => w.toLowerCase().replace(/s$/, '')
export const words = (s: string) => s.split(/[^a-z]+/i).filter(Boolean).map(stem)

// The photo's name: its title plus its filename without the extension.
export const nameText = (photo: Photo) => `${photo.title} ${photo.unsplash.replace(/\.[a-z]+$/i, '')}`

// Tags the keyword rules derive from some text (a title or file name).
const keywordTagsFromText = (text: string) =>
  [...new Set(KEYWORD_RULES.filter(r => r.pattern.test(text)).flatMap(r => r.tags))]

// Tags the keyword rules derive from a photo's name.
export const keywordTags = (photo: Photo) => keywordTagsFromText(nameText(photo))

// A file name as readable words: no extension, and _ - . treated as spaces
// ("PG_spring_swan-boats.jpg" → "PG spring swan boats").
export const fileTitle = (fileName: string) =>
  fileName.replace(/\.[a-z0-9]+$/i, '').replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim()

// Tags for a newly uploaded file, from its name alone: the keyword rules, plus any tag
// already in the archive whose words all appear in the name. Hardcoded rules, no model.
export function tagsFromFileName(fileName: string, allPhotos: Photo[]): string[] {
  const text = fileTitle(fileName)
  const tags = keywordTagsFromText(text)
  const nameWords = new Set(words(text))
  const seen = new Set(tags.map(norm))
  for (const p of allPhotos) {
    for (const tag of p.tags) {
      const tagWords = words(tag)
      if (seen.has(norm(tag)) || !tagWords.length || !tagWords.every(w => nameWords.has(w))) continue
      seen.add(norm(tag))
      tags.push(tag)
    }
  }
  return tags
}

export const groupOf = (tag: string) => EXCLUSIVE_GROUPS.find(g => g.some(x => norm(x) === norm(tag)))

export function suggestTags(photo: Photo, allPhotos: Photo[]): TagSuggestion[] {
  const has = new Set(photo.tags.map(norm))
  const best = new Map<string, TagSuggestion>()

  const groupTaken = (tag: string) => {
    const group = groupOf(tag)
    if (!group) return false
    const inGroup = (t: string) => group.some(x => norm(x) === t)
    return [...has].some(inGroup) || [...best.keys()].some(k => k !== norm(tag) && inGroup(k))
  }

  const offer = (tag: string, confidence: number, reason: string) => {
    if (has.has(norm(tag)) || confidence < MIN_CONFIDENCE || groupTaken(tag)) return
    const prev = best.get(norm(tag))
    if (!prev || confidence > prev.confidence) best.set(norm(tag), { tag, confidence, reason })
  }

  // 1a. Hand-written keyword rules.
  keywordTags(photo).forEach(t => offer(t, KEYWORD_CONFIDENCE, 'title keyword'))

  // 1b. Any tag already used in the archive whose words all appear in the title.
  const titleWords = new Set(words(nameText(photo)))
  const vocab = new Map<string, string>() // normalized → display form
  allPhotos.forEach(p => p.tags.forEach(t => vocab.has(norm(t)) || vocab.set(norm(t), t)))
  for (const tag of vocab.values()) {
    const tagWords = words(tag)
    if (tagWords.length && tagWords.every(w => titleWords.has(w))) offer(tag, VOCAB_CONFIDENCE, 'matches title')
  }

  // 2. Co-occurrence: P(candidate | existing tag), computed over the other photos.
  const others = allPhotos.filter(p => p.id !== photo.id)
  const support = new Map<string, number>()
  allPhotos.forEach(p => new Set(p.tags.map(norm)).forEach(t => support.set(t, (support.get(t) ?? 0) + 1)))
  for (const existing of has) {
    const withExisting = others.filter(p => p.tags.some(t => norm(t) === existing))
    if (withExisting.length < MIN_EVIDENCE) continue
    const counts = new Map<string, number>()
    withExisting.forEach(p => p.tags.forEach(t => counts.set(t, (counts.get(t) ?? 0) + 1)))
    for (const [tag, n] of counts) {
      // Location and season come only from the title; neighbours are no evidence for them.
      if ((support.get(norm(tag)) ?? 0) < MIN_TAG_SUPPORT || groupOf(tag)) continue
      offer(tag, (n / withExisting.length) * COOCCURRENCE_WEIGHT, `often tagged with "${vocab.get(existing) ?? existing}"`)
    }
  }

  return [...best.values()].sort((a, b) => b.confidence - a.confidence).slice(0, MAX_SUGGESTIONS)
}

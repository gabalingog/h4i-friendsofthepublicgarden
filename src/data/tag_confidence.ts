// Decides whether a photo's tags can be trusted enough to publish without staff review.
// Photo names follow the archive convention ("PG, spring, swanboats and ...") and are
// treated as accurate, so the score measures how well the tags agree with the name:
//   coverage    – share of the tags the name implies that the photo actually has
//   precision   – share of the photo's tags that the name backs up
//   structure   – the name gives a location code and a season (so there's something to check)
//   conflicts   – a tag that contradicts the name (wrong location/season) costs a lot
// No model or API call; see suggest_tags.ts for the shared name parsing.

import type { Photo } from './mock_data'
import { EXCLUSIVE_GROUPS, groupOf, keywordTags, nameText, norm, words } from './suggest_tags'

export type ConfidenceReport = {
  score: number // 0–1
  autoPublish: boolean
  reasons: string[] // why the score isn't 100%, for staff
}

// At or above this score a photo is published straight away; below it goes to the Review Queue.
export const AUTO_PUBLISH_THRESHOLD = 0.85

const WEIGHTS = { coverage: 0.45, precision: 0.35, structure: 0.2 }
const CONFLICT_PENALTY = 0.3

// Tags that are true of every photo in the archive, so they need no backing from the name.
const GENERIC_TAGS = ['parks']
const STOPWORDS = new Set(['and', 'with', 'the', 'of', 'a', 'in', 'on'])

// A tag is backed by the name if a keyword rule produces it, or at least half of its
// words appear in the name. Long words may match inside joined words ("swanboats").
function isBacked(tag: string, implied: Set<string>, nameWords: Set<string>, squashed: string) {
  if (implied.has(norm(tag)) || GENERIC_TAGS.includes(norm(tag))) return true
  const tagWords = words(tag).filter(w => !STOPWORDS.has(w))
  if (tagWords.length === 0) return false
  const hits = tagWords.filter(w => nameWords.has(w) || (w.length >= 4 && squashed.includes(w))).length
  return hits / tagWords.length >= 0.5
}

export function scoreTags(photo: Photo): ConfidenceReport {
  const reasons: string[] = []
  const implied = keywordTags(photo)
  const impliedSet = new Set(implied.map(norm))
  const tagSet = new Set(photo.tags.map(norm))
  const name = nameText(photo)
  const nameWords = new Set(words(name))
  const squashed = name.toLowerCase().replace(/[^a-z]/g, '')

  // Coverage: does the photo carry what its name says?
  const missing = implied.filter(t => !tagSet.has(norm(t)))
  const coverage = implied.length ? (implied.length - missing.length) / implied.length : 0.5
  if (missing.length) reasons.push(`Missing tags the name implies: ${missing.join(', ')}`)
  if (!implied.length) reasons.push('Name has no recognizable keywords to check tags against')

  // Precision: is every tag backed by the name?
  const backed = photo.tags.filter(t => isBacked(t, impliedSet, nameWords, squashed))
  // A general tag is also backed when it's part of a backed specific one
  // ("Statue" inside "George Washington Statue").
  const backedWords = new Set(backed.flatMap(t => (words(t).length > 1 ? words(t) : [])))
  const unbacked = photo.tags.filter(t => !backed.includes(t) && !words(t).every(w => backedWords.has(w)))
  const precision = photo.tags.length ? (photo.tags.length - unbacked.length) / photo.tags.length : 0
  if (!photo.tags.length) reasons.push('Photo has no tags')
  if (unbacked.length) reasons.push(`Tags not supported by the name: ${unbacked.join(', ')}`)

  // Structure: archive names lead with a location code and a season.
  const [locations, seasons] = EXCLUSIVE_GROUPS
  const hasLocation = implied.some(t => groupOf(t) === locations)
  const hasSeason = implied.some(t => groupOf(t) === seasons)
  const structure = (Number(hasLocation) + Number(hasSeason)) / 2
  if (!hasLocation) reasons.push('Name has no location code (PG, BC, CAM)')
  if (!hasSeason) reasons.push('Name has no season')

  // Conflicts: a location/season tag that disagrees with the one in the name.
  let conflicts = 0
  for (const tag of photo.tags) {
    const group = groupOf(tag)
    if (!group || impliedSet.has(norm(tag))) continue
    const named = implied.find(t => groupOf(t) === group)
    if (named) {
      conflicts++
      reasons.push(`Tag "${tag}" contradicts the name ("${named}")`)
    }
  }

  const raw =
    WEIGHTS.coverage * coverage + WEIGHTS.precision * precision + WEIGHTS.structure * structure - CONFLICT_PENALTY * conflicts
  const score = Math.round(Math.max(0, Math.min(1, raw)) * 100) / 100
  return { score, autoPublish: score >= AUTO_PUBLISH_THRESHOLD, reasons }
}

// Initial publish state: photos already confirmed stay confirmed; the rest are
// auto-published when their tags score high enough.
export const applyAutoPublish = (photos: Photo[]) =>
  photos.map(p => (p.confirmed || !scoreTags(p).autoPublish ? p : { ...p, confirmed: true }))

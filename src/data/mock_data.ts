// Placeholder data from the Figma mockup. Replace with real API data once the backend exists.

export type Photo = {
  id: number
  title: string
  uploader: string
  date: string
  tags: string[]
  unsplash: string
  confirmed: boolean
}

export type Collection = {
  id: number
  name: string
  description: string
  count: number
  cover: string
}

export const PHOTOS: Photo[] = [
  { id: 1, title: 'PG, spring, swanboats and spring tree blooms', uploader: 'TRIAL: Elizabeth Jordan', date: '2017-04-28', tags: ['Trees', 'Parks', 'Spring', 'Swan Boats', 'Flowers', 'Public Garden', 'Swan Boat Landing'], unsplash: 'PG, spring, swanboats and spring tree blooms.jpg', confirmed: false },
  { id: 2, title: 'BC, Boston Massacre - Crispus Attucks Monument vertical 2', uploader: 'TRIAL: Caroline Philips-Ricari', date: '2014-09-15', tags: ['Boston Common', 'Trees', 'Parks', 'Statue', 'Boston Massacre Memorial'], unsplash: 'BC, Boston Massacre - Crispus Attucks Monument vertical 2.jpg', confirmed: false },
]

export const COLLECTIONS: Collection[] = [
  { id: 1, name: 'Swan Boats', description: 'Iconic pedal-powered boats on the lagoon, from opening day to last autumn cruise.', count: 47, cover: 'photo-1500534314209-a25ddb2bd429' },
]

export function unsplashUrl(file: string, _w?: number, _h?: number) {
  return `/photos/${file}`
}

// Tags staff can filter by on the staff Browse page.
export const ALL_TAGS = ['swan-boats', 'wildlife', 'flowers', 'statues', 'people', 'seasonal', 'water', 'monuments', 'birds', 'winter', 'spring', 'autumn', 'summer', 'frog-pond', 'lagoon', 'trees', 'panorama']

// Friendly filter names on the public Browse page, and the photo tags each one covers.
export const PUBLIC_TAG_FILTERS: Record<string, string[]> = {
  People: ['people', 'families', 'skating'],
  'Animals & Wildlife': ['wildlife', 'animals', 'swans', 'hawk'],
  'Plants & Flowers': ['flowers', 'roses', 'garden', 'tulips', 'trees', 'willows'],
  'Park Scenes': ['panorama', 'overview', 'garden', 'trees', 'frog-pond'],
  'Statues & Monuments': ['statues', 'monuments', 'landmarks', 'bronze'],
  Birds: ['birds', 'hawk', 'swans'],
  'Water & Lagoon': ['water', 'lagoon', 'swan-boats'],
  Seasonal: ['seasonal', 'spring', 'summer', 'autumn', 'winter'],
}

export const PUBLIC_TAGS = Object.keys(PUBLIC_TAG_FILTERS)

// Placeholder data from the Figma mockup. Replace with real API data once the backend exists.

export type Photo = {
  id: number
  title: string
  uploader: string
  date: string
  tags: string[]
  unsplash: string // file name; served from /photos/ unless `src` is set
  confirmed: boolean
  src?: string // image URL for photos uploaded in the browser (blob: URL)
}

// A collection is one of the park locations. Photo file names start with the location's
// code ("PG, spring, swanboats …"), which decides the collection a photo belongs to.
export type Collection = {
  code: string
  name: string
  description: string
}

export const PHOTOS: Photo[] = [
  { id: 1, title: 'PG, spring, swanboats and spring tree blooms', uploader: 'TRIAL: Elizabeth Jordan', date: '2017-04-28', tags: ['Trees', 'Parks', 'Spring', 'Swan Boats', 'Flowers', 'Public Garden', 'Swan Boat Landing'], unsplash: 'PG, spring, swanboats and spring tree blooms.jpg', confirmed: false },
  { id: 2, title: 'BC, Boston Massacre - Crispus Attucks Monument vertical 2', uploader: 'TRIAL: Caroline Philips-Ricari', date: '2014-09-15', tags: ['Boston Common', 'Trees', 'Parks', 'Statue', 'Boston Massacre Memorial'], unsplash: 'BC, Boston Massacre - Crispus Attucks Monument vertical 2.jpg', confirmed: false },
  { id: 3, title: 'BC, fall, Bandstand with foliage 2', uploader: 'TRIAL: Margaret Chen', date: '2018-10-22', tags: ['Boston Common', 'Trees', 'Parks', 'Autumn', 'Foliage', 'Parkman Bandstand'], unsplash: 'BC, fall, Bandstand with foliage 2.jpg', confirmed: false },
  { id: 4, title: 'CAM, fall, Collins memorial wide view', uploader: 'TRIAL: David Okafor', date: '2019-11-03', tags: ['Commonwealth Avenue Mall', 'Trees', 'Parks', 'Autumn', 'Statue', 'Patrick Collins Memorial'], unsplash: 'CAM, fall, Collins memorial wide view.jpg', confirmed: false },
  { id: 5, title: 'PG, summer, Boy with Bird fountain and tropicals', uploader: 'TRIAL: Elizabeth Jordan', date: '2016-07-14', tags: ['Public Garden', 'Summer', 'Flowers', 'Fountain', 'Statue', 'Boy and Bird Fountain'], unsplash: 'PG, summer, Boy with Bird fountain and tropicals.jpg', confirmed: false },
  { id: 6, title: 'PG, winter, snow and George Washington and shrubbery', uploader: 'TRIAL: Caroline Philips-Ricari', date: '2015-02-09', tags: ['Public Garden', 'Winter', 'Snow', 'Statue', 'Trees', 'George Washington Statue'], unsplash: 'PG, winter, snow and George Washington and shrubbery.jpg', confirmed: false },
  { id: 7, title: 'BC, fall, Bandstand with foliage 1', uploader: 'TRIAL: Margaret Chen', date: '2018-10-22', tags: ['Boston Common', 'Trees', 'Parks', 'Autumn', 'Foliage', 'Parkman Bandstand'], unsplash: 'BC, fall, Bandstand with foliage 1.jpg', confirmed: false },
  { id: 8, title: 'BC, fall, turf work, lime', uploader: 'TRIAL: David Okafor', date: '2019-11-19', tags: ['Boston Common', 'Parks', 'Autumn', 'Trees', 'Turf Work', 'Lawn Lime', 'Maintenance'], unsplash: 'BC, fall, turf work, lime.jpg', confirmed: false },
  { id: 9, title: 'CAM, fall, Hamilton sculpture wide view', uploader: 'TRIAL: Caroline Philips-Ricari', date: '2019-10-30', tags: ['Commonwealth Avenue Mall', 'Trees', 'Parks', 'Autumn', 'Statue', 'Alexander Hamilton Statue'], unsplash: 'CAM, fall, Hamilton sculpture wide view.jpg', confirmed: false },
  { id: 10, title: 'BC, summer, athletic activities at parade ground', uploader: 'TRIAL: Margaret Chen', date: '2019-08-24', tags: ['Boston Common', 'Summer', 'Parks', 'Trees', 'People', 'Athletic Activities', 'Parade Ground'], unsplash: 'BC, summer, athletic activities at parade ground.jpg', confirmed: false },
]

export const COLLECTIONS: Collection[] = [
  { code: 'PG', name: 'Public Garden', description: "America's first public botanical garden: the Lagoon, the Swan Boats, its statues and fountains, and the seasonal plantings." },
  { code: 'BC', name: 'Boston Common', description: "The nation's oldest public park: its monuments and memorials, the Parkman Bandstand, and open lawns through every season." },
  { code: 'CAM', name: 'Commonwealth Avenue Mall', description: 'The tree-lined promenade down the middle of Commonwealth Avenue, with its memorials and statues.' },
]

// The location code at the start of a photo's file name (PG, BC, CAM), if it has one.
export const locationCode = (photo: Photo) => {
  const code = photo.unsplash.match(/^\s*([A-Za-z]+)(?=[\s,_-])/)?.[1].toUpperCase()
  return COLLECTIONS.some(c => c.code === code) ? code : undefined
}

export const collectionPhotos = (code: string, photos: Photo[]) => photos.filter(p => locationCode(p) === code)

// Where to load a photo's image from: uploaded photos carry their own URL.
export const photoSrc = (photo: Photo) => photo.src ?? unsplashUrl(photo.unsplash)

export function unsplashUrl(file: string, _w?: number, _h?: number) {
  return `/photos/${file}`
}

// Tag comparison ignores case and spaces vs. dashes ("Swan Boats" = "swan-boats").
export const normTag = (t: string) => t.trim().toLowerCase().replaceAll(' ', '-')

// How many tag filters the Browse pages show.
export const FILTER_TAG_COUNT = 10

// Every tag in use across the photos, most common first (ties alphabetical).
export function tagsInUse(photos: Photo[]): string[] {
  const counts = new Map<string, { tag: string; n: number }>()
  photos.forEach(p =>
    new Set(p.tags.map(normTag)).forEach(key => {
      const entry = counts.get(key) ?? { tag: p.tags.find(t => normTag(t) === key)!, n: 0 }
      entry.n++
      counts.set(key, entry)
    }),
  )
  return [...counts.values()].sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag)).map(e => e.tag)
}

// The filters on both Browse pages: the top tags across all photos.
export const filterTags = (photos: Photo[]) => tagsInUse(photos).slice(0, FILTER_TAG_COUNT)

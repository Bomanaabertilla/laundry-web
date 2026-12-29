// Reusable, locally-bundled high-resolution photography for Laundry Services.
// All assets live in /public/images/ so there are no broken external links.

export interface LaundryImageAsset {
  src: string
  alt: string
}

export const LAUNDRY_IMAGES = {
  heroFacility: {
    src: '/images/hero-facility.jpg',
    alt: 'Bright modern laundry facility with sleek stainless steel front-loading washing machines and dryers',
  },
  washFold: {
    src: '/images/service-wash-fold.jpg',
    alt: 'Neatly folded freshly washed white, sky-blue, and soft teal cotton towels and clothes on a clean oak counter',
  },
  ironing: {
    src: '/images/service-ironing.jpg',
    alt: 'Close-up of a steam iron pressing a crisp white cotton dress shirt with rising steam in bright daylight',
  },
  dryCleaning: {
    src: '/images/service-dry-cleaning.jpg',
    alt: 'Freshly dry-cleaned white shirts and pressed garments hanging on wooden hangers in an airy boutique studio',
  },
  delivery: {
    src: '/images/service-delivery.jpg',
    alt: 'Woven laundry basket filled with neatly folded clean bedsheets and towels ready for pickup and delivery',
  },
  aboutAttendant: {
    src: '/images/about-attendant.jpg',
    alt: 'Friendly laundry attendant in a light-teal apron carefully folding crisp white towels in a sunlit studio',
  },
} as const satisfies Record<string, LaundryImageAsset>

/**
 * Returns a relevant, consistent laundry image for a given service name.
 */
export function getServiceImage(serviceName: string): LaundryImageAsset {
  const n = serviceName.toLowerCase()
  if (n.includes('iron') || n.includes('press') || n.includes('steam')) {
    return LAUNDRY_IMAGES.ironing
  }
  if (n.includes('dry clean') || n.includes('dryclean') || n.includes('suit') || n.includes('delicate')) {
    return LAUNDRY_IMAGES.dryCleaning
  }
  if (n.includes('deliver') || n.includes('pickup') || n.includes('pick-up') || n.includes('bed') || n.includes('duvet') || n.includes('sheet')) {
    return LAUNDRY_IMAGES.delivery
  }
  if (n.includes('wash') || n.includes('fold') || n.includes('laundry')) {
    return LAUNDRY_IMAGES.washFold
  }
  return LAUNDRY_IMAGES.washFold
}

/**
 * Returns a consistent cover photo for a laundry provider card based on an index or id hash.
 */
const PROVIDER_COVERS: LaundryImageAsset[] = [
  LAUNDRY_IMAGES.heroFacility,
  LAUNDRY_IMAGES.washFold,
  LAUNDRY_IMAGES.dryCleaning,
  LAUNDRY_IMAGES.aboutAttendant,
]

export function getProviderCover(seed: string | number): LaundryImageAsset {
  if (typeof seed === 'number') {
    return PROVIDER_COVERS[Math.abs(seed) % PROVIDER_COVERS.length]
  }
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return PROVIDER_COVERS[Math.abs(hash) % PROVIDER_COVERS.length]
}

/**
 * Configurable Public Banquet Content
 * Structured for seamless replacement by REST API responses in future phases.
 */

export type PublicRoute =
  | '/'
  | '/about'
  | '/gallery'
  | '/facilities'
  | '/services'
  | '/packages'
  | '/contact'

export interface NavLinkItem {
  label: string
  path: PublicRoute
}

export const PUBLIC_NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Facilities', path: '/facilities' },
  { label: 'Services', path: '/services' },
  { label: 'Packages', path: '/packages' },
  { label: 'Contact Us', path: '/contact' },
]

export const BUSINESS_INFO = {
  brandName: 'ABCX Banquets',
  tagline: 'Private Estate & Banquet Halls',
  phoneDisplay: '+91 00000 00000',
  phoneHref: 'tel:+910000000000',
  whatsappNumber: '910000000000',
  whatsappMessage:
    'Hello, I would like to enquire about hosting an event at your banquet hall.',
  email: 'contact@abcxbanquets.com',
  addressLine1: '123 ABCX Road, ABCX Nagar',
  addressLine2: 'ABCX City, State 000000',
  visitingHours: 'Open Daily · 10:00 AM – 8:30 PM (Tours by appointment)',
  establishedYear: 2012,
  heroImage:
    'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=80',
  aboutImage:
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
} as const

export interface FacilityItem {
  id: string
  name: string
  subtitle: string
  capacity: string
  area: string
  description: string
  highlights: string[]
  image: string
}

export const FACILITIES: FacilityItem[] = [
  {
    id: 'grand-ballroom',
    name: 'The Grand ABCX Ballroom',
    subtitle: 'Signature Pillar-less Hall',
    capacity: 'Up to 650 Guests',
    area: '12,400 sq. ft.',
    description:
      'Hand-blown crystal chandeliers, acoustic walnut paneling, and soaring 22-foot ceilings crafted for royal weddings and black-tie galas.',
    highlights: ['Pillar-less layout', '22 ft ceiling', 'Dedicated bridal suite', 'Acoustic soundproofing'],
    image:
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'courtyard-pavilion',
    name: 'Ivory Courtyard Pavilion',
    subtitle: 'Indoor-Outdoor Garden',
    capacity: 'Up to 320 Guests',
    area: '6,800 sq. ft.',
    description:
      'Sunlit glass conservatory opening onto manicured limestone lawns—ideal for daytime ceremonies, sangeet evenings, and intimate receptions.',
    highlights: ['Retractable glass doors', 'Private lawn', 'Natural daylight', 'Custom mandap deck'],
    image:
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'champagne-terrace',
    name: 'Champagne Sky Terrace',
    subtitle: 'Open-Air Rooftop',
    capacity: 'Up to 180 Guests',
    area: '4,200 sq. ft.',
    description:
      'Panoramic skyline views framed by warm brass lanterns, lounge cabanas, and a dedicated live grill & mocktail promenade.',
    highlights: ['Skyline sunset view', 'Ambient lantern lighting', 'Cocktail bar counter', 'Weather canopy'],
    image:
      'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'bridal-suites',
    name: 'Private Bridal & VIP Suites',
    subtitle: 'Preparation & Lounge',
    capacity: 'Up to 25 Guests',
    area: '1,500 sq. ft.',
    description:
      'Two serene suites with full-length vanity mirrors, private restrooms, garment steamers, and direct backstage access to the main stage.',
    highlights: ['Vanity lighting', 'Private washrooms', 'Backstage corridor', 'Refreshment service'],
    image:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
  },
]

export interface ServiceItem {
  id: string
  title: string
  summary: string
  details: string[]
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'culinary',
    title: 'Bespoke Culinary & Live Counters',
    summary:
      'Multi-cuisine menus curated by our executive chefs with live chaat, tandoor, artisanal pasta, and dessert stations.',
    details: [
      'Custom tasting sessions prior to your celebration',
      'Jain, vegan, and regional heritage menus available',
      'White-glove banquet service staff',
    ],
  },
  {
    id: 'decor',
    title: 'Floral & Architectural Decor',
    summary:
      'In-house floral stylists and stage designers transforming every hall to match your theme, palette, and traditions.',
    details: [
      'Bespoke mandap, varmala stage, and reception backdrops',
      'Fresh seasonal florals & warm chandelier draping',
      'Custom table linens, brassware, and centerpieces',
    ],
  },
  {
    id: 'av-lighting',
    title: 'Audio-Visual & Mood Lighting',
    summary:
      'Concert-grade acoustics, intelligent warm-amber uplighting, and seamless LED wall integration.',
    details: [
      'Dedicated AV technician throughout the event',
      'Wireless lapel & handheld microphones',
      'Programmable DMX ceiling & stage lighting',
    ],
  },
  {
    id: 'hospitality',
    title: 'Valet, Security & Guest Concierge',
    summary:
      'Effortless arrival and departure with uniformed valet attendants, CCTV-monitored parking, and elder-friendly access.',
    details: [
      'Complimentary valet for up to 220 vehicles',
      'Wheelchair ramps and elevator access to all floors',
      'Dedicated event captain assigned per celebration',
    ],
  },
]

export interface PackageTier {
  id: string
  name: string
  subtitle: string
  guestRange: string
  idealFor: string
  featured?: boolean
  inclusions: string[]
}

export const PACKAGES: PackageTier[] = [
  {
    id: 'intimate',
    name: 'Intimate Soirée',
    subtitle: 'Curated for close-knit gatherings',
    guestRange: '80 – 180 Guests',
    idealFor: 'Engagements, Milestone Birthdays & Corporate Dinners',
    inclusions: [
      '6-hour venue access (Terrace or Pavilion)',
      '3-course plated or buffet dining',
      'Classic floral table styling & ambient lighting',
      'Dedicated event coordinator & valet parking',
    ],
  },
  {
    id: 'signature',
    name: 'Signature Celebration',
    subtitle: 'Our most requested wedding & reception tier',
    guestRange: '200 – 450 Guests',
    idealFor: 'Weddings, Sangeet Nights & Grand Receptions',
    featured: true,
    inclusions: [
      'Full-day access to Ballroom + Courtyard Pavilion',
      'Lavish 5-live-counter gourmet banquet spread',
      'Custom floral stage, entrance arch & mood lighting',
      '2 Private Bridal & VIP preparation suites',
      'Full AV suite, DJ console & valet team',
    ],
  },
  {
    id: 'royal',
    name: 'Royal Estate Buyout',
    subtitle: 'Exclusive privacy across the entire property',
    guestRange: '450 – 650+ Guests',
    idealFor: 'Multi-Function Destination-Style Weddings & Galas',
    inclusions: [
      'Exclusive full-property access across all 3 venues',
      'Bespoke chef tasting & late-night gourmet supper',
      'Architectural floral installations & custom signage',
      'VIP concierge desk, security detail & 220-car valet',
    ],
  },
]

export type GalleryCategory =
  | 'all'
  | 'wedding'
  | 'reception'
  | 'decoration'
  | 'interior'
  | 'video'

export interface GalleryMediaItem {
  id: string
  title: string
  category: Exclude<GalleryCategory, 'all'>
  type: 'image' | 'video'
  src: string
  thumbnail: string
  caption: string
  duration?: string
}

export const GALLERY_ITEMS: GalleryMediaItem[] = [
  {
    id: 'g-1',
    title: 'Crystal Ballroom Wedding Mandap',
    category: 'wedding',
    type: 'image',
    src: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85',
    thumbnail:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=75',
    caption: 'Ivory and champagne floral mandap inside The Grand ABCX Ballroom.',
  },
  {
    id: 'g-2',
    title: 'Candlelit Reception Banquet',
    category: 'reception',
    type: 'image',
    src: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=85',
    thumbnail:
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=75',
    caption: 'Evening reception seating for 500 guests under warm crystal chandeliers.',
  },
  {
    id: 'g-3',
    title: 'Botanical Arch & Table Styling',
    category: 'decoration',
    type: 'image',
    src: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1400&q=85',
    thumbnail:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=75',
    caption: 'Hand-arranged white roses, brass tapers, and custom linen runners.',
  },
  {
    id: 'g-4',
    title: 'Grand Chandelier Foyer',
    category: 'interior',
    type: 'image',
    src: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=85',
    thumbnail:
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=75',
    caption: 'Pillar-less banquet interior with walnut acoustic paneling and gold accents.',
  },
  {
    id: 'g-5',
    title: 'Courtyard Twilight Vows',
    category: 'wedding',
    type: 'image',
    src: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=85',
    thumbnail:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=75',
    caption: 'Golden-hour ceremony setup in the Ivory Courtyard Pavilion.',
  },
  {
    id: 'g-6',
    title: 'Sky Terrace Reception Toast',
    category: 'reception',
    type: 'image',
    src: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=85',
    thumbnail:
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=75',
    caption: 'Outdoor cocktail reception with curated table settings and fairy lights.',
  },
  {
    id: 'g-7',
    title: 'Royal Sangeet & Reception Film',
    category: 'video',
    type: 'video',
    duration: '02:15',
    src: 'https://assets.mixkit.co/videos/preview/mixkit-wedding-reception-tables-with-candles-and-flowers-42934-large.mp4',
    thumbnail:
      'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=800&q=75',
    caption: 'Highlight reel of an evening reception inside The Grand ABCX Ballroom.',
  },
  {
    id: 'g-8',
    title: 'ABCX Venue Walkthrough',
    category: 'video',
    type: 'video',
    duration: '01:40',
    src: 'https://assets.mixkit.co/videos/preview/mixkit-champagne-glasses-at-a-wedding-reception-42937-large.mp4',
    thumbnail:
      'https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=800&q=75',
    caption: 'Guided tour of our ballroom, courtyard lawns, and champagne terrace.',
  },
]

export interface TestimonialItem {
  id: string
  quote: string
  author: string
  event: string
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-1',
    quote:
      'Every detail—from the floral mandap to the late-night dessert counter—felt effortless. Our 500 guests still talk about the warmth of the hospitality.',
    author: 'Ananya & Siddharth Mehta',
    event: 'Wedding & Reception · Grand Ballroom',
  },
  {
    id: 't-2',
    quote:
      'The courtyard pavilion at dusk was magical. Having one dedicated captain who handled every vendor and cue gave our family complete peace of mind.',
    author: 'Dr. Kavita Rao',
    event: '25th Anniversary Gala · Ivory Pavilion',
  },
  {
    id: 't-3',
    quote:
      'Immaculate acoustics, seamless valet for over 150 cars, and a culinary team that nailed every regional dish.',
    author: 'Vikramaditya Nair',
    event: 'Annual Leadership Summit · Grand Ballroom',
  },
]

export const WHY_CHOOSE_US = [
  {
    title: '12+ Years of Heritage',
    description: 'Over 1,400 weddings, galas, and milestone celebrations hosted with zero compromises.',
  },
  {
    title: 'Pillar-less Grandeur',
    description: 'Unobstructed sightlines across 12,400 sq. ft. so every guest feels part of the moment.',
  },
  {
    title: 'Direct Concierge Planning',
    description: 'Speak directly with our senior venue managers—no automated bots or hidden middlemen.',
  },
  {
    title: '220-Car Valet & Access',
    description: 'Dedicated arrival portico, uniformed valet team, and barrier-free elder-friendly access.',
  },
]

import {
  GENERATED_PERSONAL_VIDEOS,
  GENERATED_PHOTOS,
  GENERATED_STOCK_VIDEOS,
  type GeneratedPhoto,
} from './generatedMedia';

export type PhotoChapter = 'adventures' | 'portraits' | 'festive';
export type FrameShape = 'polaroid' | 'circle' | 'heart' | 'glass';

export interface CuratedPhoto extends GeneratedPhoto {
  title: string;
  caption: string;
  dateLabel: string;
  chapter: PhotoChapter;
  frameShape: FrameShape;
  accentGradient: string;
}

const FEATURED_DETAILS: Record<
  string,
  { title: string; caption: string; dateLabel: string; chapter: PhotoChapter }
> = {
  'photo-002': {
    title: 'Floral Stage Celebration',
    caption: 'Dressed sharp in traditional mint-green ethnic wear beneath glowing blossoms.',
    dateLabel: 'Festive Night • Collection',
    chapter: 'festive',
  },
  'photo-003': {
    title: 'Bright Smiles & Lights',
    caption: 'Candid celebration portrait framed by vibrant party lights.',
    dateLabel: 'Celebration • Collection',
    chapter: 'festive',
  },
  'photo-009': {
    title: 'Rishikesh White-Water Rafting',
    caption: 'Paddle in hand by the emerald river rapids — pure adventure energy.',
    dateLabel: 'Adventure Log • River Trail',
    chapter: 'adventures',
  },
  'photo-012': {
    title: 'Mint Sherwani Glow',
    caption: 'Effortless style under marigold and rose garlands.',
    dateLabel: 'Festive Night • Collection',
    chapter: 'festive',
  },
  'photo-013': {
    title: 'Diwan-i-Khas, Red Fort',
    caption: 'Standing beside timeless Mughal marble arches in Old Delhi.',
    dateLabel: 'Heritage Tour • Delhi',
    chapter: 'adventures',
  },
  'photo-015': {
    title: 'Studio Glow Portrait',
    caption: 'Clean square-frame portrait capturing calm confidence.',
    dateLabel: 'Portrait Series',
    chapter: 'portraits',
  },
  'photo-023': {
    title: 'Cool Shades & Lounge Vibes',
    caption: 'Relaxed studio portrait with retro sunglasses and chill energy.',
    dateLabel: 'Lifestyle • Portraits',
    chapter: 'portraits',
  },
  'photo-029': {
    title: 'Cinema Premiere Night',
    caption: 'Cozy black hoodie vibes waiting for the big screen showtime.',
    dateLabel: 'Weekend Outing',
    chapter: 'festive',
  },
  'photo-032': {
    title: '1942 Heritage Museum Mural',
    caption: 'At the historic "Karo Ya Maro" exhibition hall in New Delhi.',
    dateLabel: 'Museum Trail • Delhi',
    chapter: 'adventures',
  },
  'photo-040': {
    title: 'Bikaner Heritage Platform',
    caption: 'Rail museum stopover — classic white shirt & denim under leafy shade.',
    dateLabel: 'Rail Heritage • Bikaner',
    chapter: 'adventures',
  },
  'photo-041': {
    title: 'I ♥ Delhi Zoo',
    caption: 'Lush palm avenues and weekend wanderlust across Delhi.',
    dateLabel: 'City Explorer • Delhi',
    chapter: 'adventures',
  },
  'photo-042': {
    title: 'Prayagraj Road Cruise',
    caption: 'Cruising the tree-lined avenues with a bright morning smile.',
    dateLabel: 'Street Chronicles',
    chapter: 'adventures',
  },
  'photo-050': {
    title: 'Hanging Petals Promenade',
    caption: 'Contemporary atrium walk framed by cascading crimson blooms.',
    dateLabel: 'City Lights • Portraits',
    chapter: 'portraits',
  },
  'photo-053': {
    title: 'Riverfront Stone Pavilion',
    caption: 'Deep maroon kurta beside ancient carved stone and monsoon waters.',
    dateLabel: 'Monsoon Trail',
    chapter: 'adventures',
  },
  'photo-059': {
    title: 'Garden Blossoms',
    caption: 'Surrounded by tropical frangipani and sunlit greenery.',
    dateLabel: 'Nature Walk',
    chapter: 'portraits',
  },
  'photo-066': {
    title: 'Lotus Temple, New Delhi',
    caption: 'Facing the iconic white marble petals and tranquil reflecting pool.',
    dateLabel: 'Landmark • New Delhi',
    chapter: 'adventures',
  },
  'photo-072': {
    title: 'Bougainvillea Archway',
    caption: 'Teal shirt under a canopy of pink bougainvillea blooms.',
    dateLabel: 'Botanical Trail',
    chapter: 'portraits',
  },
  'photo-086': {
    title: 'Golden Portrait Frame',
    caption: 'Warm natural light and easygoing charm.',
    dateLabel: 'Signature Series',
    chapter: 'portraits',
  },
  'photo-087': {
    title: 'Noir Fedora Portrait',
    caption: 'Timeless monochrome side-profile in a classic wide-brim hat.',
    dateLabel: 'Editorial B&W',
    chapter: 'portraits',
  },
};

const FRAME_CYCLE: FrameShape[] = ['polaroid', 'glass', 'circle', 'polaroid', 'heart', 'glass'];
const ACCENT_GRADIENTS = [
  'from-pink-500 via-rose-400 to-amber-300',
  'from-purple-500 via-fuchsia-400 to-pink-400',
  'from-sky-400 via-cyan-400 to-teal-300',
  'from-amber-400 via-orange-400 to-rose-400',
  'from-emerald-400 via-teal-400 to-sky-400',
  'from-indigo-500 via-purple-400 to-pink-400',
];

const CHAPTER_TEMPLATES: Record<
  PhotoChapter,
  { titlePrefix: string; captions: string[]; dateLabel: string }
> = {
  adventures: {
    titlePrefix: 'Journey Snapshot',
    captions: [
      'Exploring new horizons with fearless curiosity and great company.',
      'Another unforgettable stop along the road — captured in full color.',
      'Sunlit trails, scenic stops, and stories worth retelling.',
    ],
    dateLabel: 'Travel & Trails',
  },
  portraits: {
    titlePrefix: 'Signature Portrait',
    captions: [
      'Calm confidence, sharp style, and an unmistakable smile.',
      'A candid frame celebrating Swapnil’s authentic spirit.',
      'Golden light and timeless portrait poise.',
    ],
    dateLabel: 'Portrait Archive',
  },
  festive: {
    titlePrefix: 'Celebration Vibe',
    captions: [
      'Vibrant energy, laughter, and festive memories on repeat.',
      'Moments filled with warmth, lights, and good cheer.',
      'Dressed up for joy — making every gathering memorable.',
    ],
    dateLabel: 'Festive Moments',
  },
};

export const CURATED_PHOTOS: CuratedPhoto[] = GENERATED_PHOTOS.map((photo, index) => {
  const featured = FEATURED_DETAILS[photo.id];
  const fallbackChapters: PhotoChapter[] = ['adventures', 'portraits', 'festive'];
  const chapter = featured?.chapter ?? fallbackChapters[index % fallbackChapters.length];
  const tmpl = CHAPTER_TEMPLATES[chapter];

  return {
    ...photo,
    title: featured?.title ?? `${tmpl.titlePrefix} #${index + 1}`,
    caption: featured?.caption ?? tmpl.captions[index % tmpl.captions.length],
    dateLabel: featured?.dateLabel ?? tmpl.dateLabel,
    chapter,
    frameShape: FRAME_CYCLE[index % FRAME_CYCLE.length],
    accentGradient: ACCENT_GRADIENTS[index % ACCENT_GRADIENTS.length],
  };
});

export const CUBE_PHOTOS: CuratedPhoto[] = [
  'photo-066',
  'photo-009',
  'photo-012',
  'photo-013',
  'photo-087',
  'photo-040',
]
  .map((id) => CURATED_PHOTOS.find((p) => p.id === id))
  .filter((p): p is CuratedPhoto => Boolean(p));

export interface ScratchCardItem {
  id: string;
  title: string;
  foilLabel: string;
  foilGradient: [string, string, string];
  borderGlow: string;
  wishHeading: string;
  wishBody: string;
  bonusBackTitle: string;
  bonusBackNote: string;
  photoSrc: string;
  photoTitle: string;
  badgeText: string;
}

export const SCRATCH_CARDS: ScratchCardItem[] = [
  {
    id: 'scratch-1',
    title: 'Golden Joy Pass',
    foilLabel: 'Scratch Gold Foil ✨',
    foilGradient: ['#fbbf24', '#f59e0b', '#fde68a'],
    borderGlow: 'from-amber-300 via-yellow-400 to-orange-400',
    wishHeading: 'Infinite Adventures Ahead!',
    wishBody:
      'May this year bring bold road trips, fearless leaps, and milestones that make you proud.',
    bonusBackTitle: 'Secret Adventure Toast',
    bonusBackNote: 'From river rapids to mountain peaks — keep chasing what sets your soul on fire!',
    photoSrc: '/media/photos/swapnil-009.webp',
    photoTitle: 'Rishikesh River Rafting',
    badgeText: '100% Adventure Energy',
  },
  {
    id: 'scratch-2',
    title: 'Rainbow Prism Ticket',
    foilLabel: 'Scratch Rainbow Foil 🌈',
    foilGradient: ['#ec4899', '#a855f7', '#38bdf8'],
    borderGlow: 'from-pink-400 via-purple-400 to-sky-400',
    wishHeading: 'Shine Brighter Than Ever!',
    wishBody:
      'Your warmth lights up every room you walk into. Wishing you laughter that echoes all year long.',
    bonusBackTitle: 'Friends’ Celebration Note',
    bonusBackNote: 'Never stop smiling like this — you make every ordinary day feel like a festival!',
    photoSrc: '/media/photos/swapnil-012.webp',
    photoTitle: 'Festive Glow',
    badgeText: 'Pure Good Vibes',
  },
  {
    id: 'scratch-3',
    title: 'Turquoise Dream Card',
    foilLabel: 'Scratch Mint Foil 💎',
    foilGradient: ['#06b6d4', '#2dd4bf', '#38bdf8'],
    borderGlow: 'from-cyan-300 via-teal-400 to-emerald-400',
    wishHeading: 'Peace, Wonder & Big Wins!',
    wishBody:
      'Like standing before the Lotus Temple — may your mind stay serene and your dreams soar high.',
    bonusBackTitle: 'Dream Big Mantra',
    bonusBackNote: 'Every quiet effort you put in today is building tomorrow’s greatest triumph.',
    photoSrc: '/media/photos/swapnil-066.webp',
    photoTitle: 'Lotus Temple, Delhi',
    badgeText: 'Landmark Year',
  },
  {
    id: 'scratch-4',
    title: 'Rose-Gold Crown Card',
    foilLabel: 'Scratch Rose Foil 🌹',
    foilGradient: ['#fb7185', '#f472b6', '#fda4af'],
    borderGlow: 'from-rose-400 via-pink-400 to-amber-300',
    wishHeading: 'Timeless Style & Grace!',
    wishBody:
      'Classic, charismatic, and always memorable — here’s to another year of leveling up effortlessly.',
    bonusBackTitle: 'VIP Spotlight',
    bonusBackNote: 'Today belongs 100% to you, Swapnil. Celebrate loudly and soak in all the love!',
    photoSrc: '/media/photos/swapnil-087.webp',
    photoTitle: 'Editorial Fedora Portrait',
    badgeText: 'Star of the Day',
  },
  {
    id: 'scratch-5',
    title: 'Emerald Garden Card',
    foilLabel: 'Scratch Emerald Foil 🌿',
    foilGradient: ['#10b981', '#34d399', '#a3e635'],
    borderGlow: 'from-emerald-400 via-teal-300 to-lime-300',
    wishHeading: 'Fresh Blooms Every Season!',
    wishBody:
      'May every path you walk be lined with joy, loyal friends, and surprises worth celebrating.',
    bonusBackTitle: 'Gratitude Blessing',
    bonusBackNote: 'Thank you for being a genuine friend, reliable teammate, and endless source of positivity.',
    photoSrc: '/media/photos/swapnil-072.webp',
    photoTitle: 'Bougainvillea Canopy',
    badgeText: 'Joy Unlimited',
  },
  {
    id: 'scratch-6',
    title: 'Cosmic Violet Surprise',
    foilLabel: 'Scratch Cosmic Foil 🚀',
    foilGradient: ['#7c3aed', '#c084fc', '#f43f5e'],
    borderGlow: 'from-violet-400 via-fuchsia-400 to-rose-400',
    wishHeading: 'Unstoppable Momentum!',
    wishBody:
      'From Bikaner rails to late-night rides, your story just keeps getting better with every chapter.',
    bonusBackTitle: 'Birthday Power-Up',
    bonusBackNote: 'Health, success, epic travels, and happiness — unlocked for the year ahead!',
    photoSrc: '/media/photos/swapnil-040.webp',
    photoTitle: 'Bikaner Heritage Stop',
    badgeText: 'Level Up Unlocked',
  },
];

export type GiftAnimationStyle =
  | 'lid-launch'
  | 'ribbon-bloom'
  | 'spin-burst'
  | 'fireworks-chest'
  | 'jack-box'
  | 'prism-unfold';

export interface GiftBoxItem {
  id: string;
  label: string;
  subtitle: string;
  boxGradient: string;
  ribbonColor: string;
  pattern: 'dots' | 'stripes' | 'stars' | 'floral' | 'holo' | 'velvet';
  animStyle: GiftAnimationStyle;
  surpriseType: 'letter' | 'video' | 'voucher' | 'poem' | 'fireworks' | 'crown';
  surpriseTitle: string;
  surpriseMessage: string;
  extraDetail: string;
  photoSrc?: string;
  videoSrc?: string;
}

export const GIFT_BOXES: GiftBoxItem[] = [
  {
    id: 'gift-1',
    label: 'Heartfelt Memory Letter',
    subtitle: 'Polka Pink & Gold Ribbon',
    boxGradient: 'from-pink-500 via-rose-500 to-fuchsia-600',
    ribbonColor: '#fde047',
    pattern: 'dots',
    animStyle: 'lid-launch',
    surpriseType: 'letter',
    surpriseTitle: 'A Letter From the Heart',
    surpriseMessage:
      'Happy Birthday, Swapnil! Whether it is exploring Delhi’s historic forts, rafting wild rapids, or laughing on late-night rides, you bring warmth and energy everywhere you go.',
    extraDetail: 'Here’s to a brilliant year packed with unforgettable wins!',
    photoSrc: '/media/photos/swapnil-013.webp',
  },
  {
    id: 'gift-2',
    label: 'Midnight Ride Reel',
    subtitle: 'Electric Sky Stripes',
    boxGradient: 'from-sky-400 via-cyan-500 to-blue-600',
    ribbonColor: '#ff4d94',
    pattern: 'stripes',
    animStyle: 'ribbon-bloom',
    surpriseType: 'video',
    surpriseTitle: 'Unwrapped Cinema Surprise!',
    surpriseMessage:
      'Press play to relive the electric night-ride energy and celebratory glow!',
    extraDetail: 'Featured Memory Reel • Swapnil & Crew',
    videoSrc: GENERATED_PERSONAL_VIDEOS[4]?.src ?? '/media/stock/birthday-candles.mp4',
  },
  {
    id: 'gift-3',
    label: 'Golden Adventure Pass',
    subtitle: 'Starry Sunset Amber',
    boxGradient: 'from-amber-400 via-orange-500 to-rose-500',
    ribbonColor: '#ffffff',
    pattern: 'stars',
    animStyle: 'spin-burst',
    surpriseType: 'voucher',
    surpriseTitle: 'VIP Birthday Adventure Voucher',
    surpriseMessage:
      'Redeemable for one epic weekend road trip, unlimited favorite desserts, and zero worries all day!',
    extraDetail: 'HOLD-TO-CLAIM CODE: SWAPNIL-VIP-2026',
    photoSrc: '/media/photos/swapnil-041.webp',
  },
  {
    id: 'gift-4',
    label: 'Botanical Birthday Poem',
    subtitle: 'Emerald & Mint Wrap',
    boxGradient: 'from-emerald-400 via-teal-500 to-cyan-600',
    ribbonColor: '#fbbf24',
    pattern: 'floral',
    animStyle: 'jack-box',
    surpriseType: 'poem',
    surpriseTitle: 'Written in the Stars',
    surpriseMessage:
      '“May your path bloom bright with joy untold,\nWith laughter louder than cheers of old,\nMay courage guide every dream you chase,\nAnd every dawn bring a brighter place.”',
    extraDetail: '— Warmest Birthday Wishes',
    photoSrc: '/media/photos/swapnil-059.webp',
  },
  {
    id: 'gift-5',
    label: 'Skyburst Fireworks Box',
    subtitle: 'Holographic Rainbow Prism',
    boxGradient: 'from-purple-500 via-pink-500 to-amber-400',
    ribbonColor: '#38bdf8',
    pattern: 'holo',
    animStyle: 'fireworks-chest',
    surpriseType: 'fireworks',
    surpriseTitle: 'Pocket Fireworks Salvo!',
    surpriseMessage:
      'You unlocked the Grand Fireworks Chest! Tap the launch button anytime to paint the sky in rainbow sparks.',
    extraDetail: 'Includes extra confetti cannons!',
    photoSrc: '/media/photos/swapnil-053.webp',
  },
  {
    id: 'gift-6',
    label: 'Royal Birthday Crown',
    subtitle: 'Velvet Indigo & Silver',
    boxGradient: 'from-indigo-600 via-violet-600 to-purple-700',
    ribbonColor: '#f472b6',
    pattern: 'velvet',
    animStyle: 'prism-unfold',
    surpriseType: 'crown',
    surpriseTitle: 'Birthday Legend Crown Unlocked!',
    surpriseMessage:
      'Officially crowned Champion of Good Vibes, Great Friendships & Endless Memories!',
    extraDetail: 'Wear your invisible crown proudly today, Swapnil!',
    photoSrc: '/media/photos/swapnil-023.webp',
  },
];

export interface VideoShowcaseItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'personal' | 'stock';
  tag: string;
  src: string;
  posterPhoto?: string;
  licenseNote: string;
}

const PERSONAL_TITLES = [
  { title: 'Midnight Riders Crew', subtitle: 'Winter night bike ride with the squad', tag: 'Personal Clip' },
  { title: 'City Night Lights Ride', subtitle: 'Cruising brightly lit streets together', tag: 'Personal Clip' },
  { title: 'Headlights & Laughter', subtitle: 'Evening highway vibes & good company', tag: 'Personal Clip' },
  { title: 'Evening Cruise Memories', subtitle: 'Friends on the road — unforgettable night', tag: 'Personal Clip' },
  { title: 'Campus Walk Smile', subtitle: 'Golden hour stroll & candid turn-back smile', tag: 'Personal Clip' },
];

export const VIDEO_ITEMS: VideoShowcaseItem[] = [
  ...GENERATED_STOCK_VIDEOS.map((clip, i) => ({
    id: clip.id,
    title: clip.title,
    subtitle: `${clip.category} • Verified Free Stock Footage`,
    category: 'stock' as const,
    tag: clip.category,
    src: clip.src,
    posterPhoto: CURATED_PHOTOS[(i * 7 + 8) % CURATED_PHOTOS.length]?.src,
    licenseNote: clip.license,
  })),
  ...GENERATED_PERSONAL_VIDEOS.map((clip, i) => ({
    id: clip.id,
    title: PERSONAL_TITLES[i]?.title ?? `Swapnil Moment #${i + 1}`,
    subtitle: PERSONAL_TITLES[i]?.subtitle ?? 'Genuine personal video memory',
    category: 'personal' as const,
    tag: PERSONAL_TITLES[i]?.tag ?? 'Personal Clip',
    src: clip.src,
    posterPhoto: CURATED_PHOTOS[(i * 11 + 2) % CURATED_PHOTOS.length]?.src,
    licenseNote: 'User-provided personal clip',
  })),
];

export interface WishFlipCard {
  id: string;
  from: string;
  role: string;
  frontQuote: string;
  backMessage: string;
  gradient: string;
  emoji: string;
}

export const WISH_FLIP_DECK: WishFlipCard[] = [
  {
    id: 'wish-1',
    from: 'The Road-Trip Squad',
    role: 'Adventure Crew',
    frontQuote: 'Here’s to more spontaneous rides!',
    backMessage:
      'From chilly winter night rides to river rapids, every trip is 10x better when you are there, Swapnil. Happy Birthday!',
    gradient: 'from-pink-500 to-rose-500',
    emoji: '🏍️',
  },
  {
    id: 'wish-2',
    from: 'Campus & Study Fam',
    role: 'Day-One Friends',
    frontQuote: 'Always bringing the calmest smile.',
    backMessage:
      'Wishing you unstoppable growth, peaceful mornings, and huge celebrations for every milestone ahead!',
    gradient: 'from-sky-500 to-indigo-500',
    emoji: '🎓',
  },
  {
    id: 'wish-3',
    from: 'Travel Explorers',
    role: 'Delhi & Beyond',
    frontQuote: 'Next stop: everywhere on the map!',
    backMessage:
      'May your passport fill up, your camera roll overflow with joy, and your spirit stay forever bold.',
    gradient: 'from-amber-400 to-orange-500',
    emoji: '🗺️',
  },
  {
    id: 'wish-4',
    from: 'Your Celebration Crew',
    role: 'Birthday Toast',
    frontQuote: 'Make a wish & shine on!',
    backMessage:
      'Today we celebrate the amazing person you are — kind, loyal, hilarious, and truly one of a kind!',
    gradient: 'from-emerald-400 to-teal-500',
    emoji: '🥂',
  },
];

export interface PartySticker {
  id: string;
  label: string;
  emoji: string;
  color: string;
}

export const PARTY_STICKERS: PartySticker[] = [
  { id: 'crown', label: 'Birthday Crown', emoji: '👑', color: '#fbbf24' },
  { id: 'hat', label: 'Party Hat', emoji: '🥳', color: '#ec4899' },
  { id: 'balloon', label: 'Rainbow Balloon', emoji: '🎈', color: '#38bdf8' },
  { id: 'cake', label: 'Cake Slice', emoji: '🍰', color: '#fb7185' },
  { id: 'sparkler', label: 'Sparkler', emoji: '✨', color: '#fde047' },
  { id: 'shades', label: 'Cool Shades', emoji: '😎', color: '#a855f7' },
  { id: 'gift', label: 'Surprise Box', emoji: '🎁', color: '#10b981' },
  { id: 'disco', label: 'Party Popper', emoji: '🎉', color: '#60a5fa' },
];

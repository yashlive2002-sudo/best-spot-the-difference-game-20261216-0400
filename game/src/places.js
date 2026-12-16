// The eight real places the sketches are drawn at, grouped in four biomes. Each place names its
// colours, its landmark and the real species that turn up in it.

export const BIOME_LAKE = 'lake';
export const BIOME_COAST = 'coast';
export const BIOME_SAVANNA = 'savanna';
export const BIOME_GARDEN = 'garden';

export const PLACES = [
  {
    id: 'bled', name: 'LAKE BLED', country: 'SLOVENIA', biome: BIOME_LAKE, landmark: 'island-church',
    peaks: { height: 150, snow: true, far: '#8aa0b8', near: '#4f6f5a' },
    water: '#3f8a8c', ground: ['#5f8c3e', '#7aa24a', '#4b7232'],
    walls: ['#efe6d2', '#e8d2a8', '#f2efe6', '#e6c9a2'], roofs: ['#a8442e', '#7a3424', '#5a5f66'],
    swim: ['MUTE SWAN', 'MALLARD', 'GREAT CRESTED GREBE', 'EURASIAN COOT'],
    wade: ['GREY HERON', 'WHITE STORK'], perch: ['COMMON KINGFISHER', 'COMMON RAVEN'],
    fly: ['GOLDEN EAGLE', 'RED KITE'], quad: ['RED DEER', 'RED FOX', 'CHAMOIS'], fish: [],
  },
  {
    id: 'hallstatt', name: 'HALLSTATT', country: 'AUSTRIA', biome: BIOME_LAKE, landmark: 'spire-village',
    peaks: { height: 200, snow: true, far: '#7c8fa8', near: '#3f5a4a' },
    water: '#2f6f7a', ground: ['#557f38', '#6f9644', '#3f6a2c'],
    walls: ['#f1e8d6', '#e2c58e', '#d9e0e4', '#efd9c0'], roofs: ['#5a4234', '#8a3c2a', '#40464e'],
    swim: ['MUTE SWAN', 'MALLARD', 'EURASIAN COOT'],
    wade: ['GREY HERON'], perch: ['COMMON RAVEN', 'COMMON KINGFISHER'],
    fly: ['GOLDEN EAGLE', 'BLACK KITE'], quad: ['ALPINE IBEX', 'CHAMOIS', 'RED DEER', 'RED FOX'], fish: [],
  },
  {
    id: 'moraine', name: 'MORAINE LAKE', country: 'CANADA', biome: BIOME_LAKE, landmark: 'canoe-dock',
    peaks: { height: 210, snow: true, far: '#8494aa', near: '#4c5a66' },
    water: '#2fa3b0', ground: ['#4f7a3a', '#64883f', '#3a5c2c'],
    walls: ['#8a5a3a', '#6e4a30', '#a87a4e', '#7a4a32'], roofs: ['#3a3f44', '#5a3a2a', '#2f4a3a'],
    swim: ['COMMON LOON', 'MALLARD'],
    wade: ['GREAT EGRET', 'GREY HERON'], perch: ['COMMON RAVEN', 'HERRING GULL'],
    fly: ['BALD EAGLE', 'GOLDEN EAGLE'], quad: ['MOOSE', 'GRIZZLY BEAR', 'MOUNTAIN GOAT', 'ROCKY MOUNTAIN ELK'], fish: [],
  },
  {
    id: 'manarola', name: 'MANAROLA', country: 'ITALY', biome: BIOME_COAST, landmark: 'cliff-village',
    peaks: { height: 90, snow: false, far: '#9fae8e', near: '#6f8a52' },
    water: '#2e7fa0', ground: ['#8a7a62', '#a08c6c', '#6c5e4a'],
    walls: ['#e9a23b', '#d95f45', '#f0d27a', '#e88a6a', '#c9d6c0', '#f2e2c4', '#b8524a'], roofs: ['#8a4a34', '#a85a3a', '#6e3a2a'],
    swim: ['MALLARD'], wade: ['GREAT EGRET'],
    perch: ['HERRING GULL', 'EUROPEAN SHAG', 'COMMON RAVEN'],
    fly: ['HERRING GULL', 'BLACK KITE'], quad: ['RED FOX'], fish: [],
  },
  {
    id: 'reine', name: 'REINE, LOFOTEN', country: 'NORWAY', biome: BIOME_COAST, landmark: 'rorbu-quay',
    peaks: { height: 230, snow: true, far: '#7f8ea6', near: '#3c4c5a' },
    water: '#2a6f8a', ground: ['#6f7a4a', '#8a8a5a', '#545e38'],
    walls: ['#b4322a', '#a42a24', '#c43c30', '#f2efe6', '#d9b84a'], roofs: ['#3a3d42', '#2f3236', '#5a5f66'],
    swim: ['EURASIAN COOT'], wade: ['GREY HERON'],
    perch: ['ATLANTIC PUFFIN', 'HERRING GULL', 'EUROPEAN SHAG'],
    fly: ['WHITE-TAILED EAGLE', 'ARCTIC TERN'], quad: ['REINDEER', 'NORWEGIAN SHEEP', 'RED FOX'], fish: ['ATLANTIC SALMON'],
  },
  {
    id: 'serengeti', name: 'SERENGETI', country: 'TANZANIA', biome: BIOME_SAVANNA, landmark: 'kopje',
    peaks: { height: 40, snow: false, far: '#a89a8a', near: '#8a7a5a' },
    water: '#6a8a7a', ground: ['#c9a85a', '#d9b86a', '#a8884a'],
    walls: ['#c9a27a'], roofs: ['#8a6a3a'],
    swim: [], wade: ['SECRETARY BIRD', 'WHITE STORK', 'GREY CROWNED CRANE'],
    perch: ['LILAC-BREASTED ROLLER'], fly: ['BLACK KITE'],
    quad: ['PLAINS ZEBRA', 'MASAI GIRAFFE', 'LION', 'BLUE WILDEBEEST', "THOMSON'S GAZELLE", 'COMMON WARTHOG'], fish: [],
  },
  {
    id: 'amboseli', name: 'AMBOSELI', country: 'KENYA', biome: BIOME_SAVANNA, landmark: 'kilimanjaro',
    peaks: { height: 170, snow: true, far: '#8c95a8', near: '#7a7a6a' },
    water: '#5f8a86', ground: ['#b9a462', '#c9b472', '#94844a'],
    walls: ['#c9a27a'], roofs: ['#8a6a3a'],
    swim: [], wade: ['LESSER FLAMINGO', 'GREY CROWNED CRANE', 'GREAT EGRET'],
    perch: ['LILAC-BREASTED ROLLER'], fly: ['BLACK KITE'],
    quad: ['AFRICAN ELEPHANT', 'CAPE BUFFALO', 'PLAINS ZEBRA', "THOMSON'S GAZELLE", 'BLUE WILDEBEEST'], fish: [],
  },
  {
    id: 'kinkakuji', name: 'KINKAKU-JI, KYOTO', country: 'JAPAN', biome: BIOME_GARDEN, landmark: 'golden-pavilion',
    peaks: { height: 70, snow: false, far: '#8a9a8a', near: '#4a6a4a' },
    water: '#3f6a5a', ground: ['#5a7a3a', '#6e8a46', '#445e2c'],
    walls: ['#f2efe6'], roofs: ['#3a3430'],
    swim: ['MANDARIN DUCK', 'MALLARD'], wade: ['GREY HERON', 'GREAT EGRET'],
    perch: ['COMMON KINGFISHER'], fly: ['BLACK KITE'],
    quad: ['SIKA DEER', 'JAPANESE MACAQUE', 'RACCOON DOG'], fish: ['KOI', 'GOLDEN KOI'],
  },
];

export const BIOMES = [BIOME_LAKE, BIOME_COAST, BIOME_SAVANNA, BIOME_GARDEN];

/** The place a set is drawn at: the eight places in turn, so each comes back every eight sets. */
export function placeForSet(setIndex) {
  return PLACES[setIndex % PLACES.length];
}

/** The sun's sky over a place: its day top and horizon colours. */
export function daySky(place) {
  if (place.biome === BIOME_SAVANNA) return ['#6fa3cf', '#f2d9a8'];
  if (place.biome === BIOME_GARDEN) return ['#7fa9cc', '#efe3c4'];
  if (place.biome === BIOME_COAST) return ['#5f9ad0', '#e9e6d6'];
  return ['#6a9bd0', '#e6e8de'];
}

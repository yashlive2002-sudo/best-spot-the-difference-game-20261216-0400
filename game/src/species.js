// The real animals that live in the sketches. Each one is drawn by one of six body forms
// (sprites.js) from the shape and colour numbers here; finding one that differs logs it in the
// field journal.

export const FORM_SWIM = 'swim';
export const FORM_WADE = 'wade';
export const FORM_PERCH = 'perch';
export const FORM_FLY = 'fly';
export const FORM_QUAD = 'quad';
export const FORM_FISH = 'fish';

const swim = (color, head, bill, size = 1, neck = 0.4) => ({ form: FORM_SWIM, color, head, bill, size, neck });
const wade = (color, head, bill, size = 1, crest = null) => ({ form: FORM_WADE, color, head, bill, size, crest });
const perch = (color, belly, bill, size = 1) => ({ form: FORM_PERCH, color, belly, bill, size });
const fly = (color, tip, size = 1) => ({ form: FORM_FLY, color, tip, size });
const fish = (color, spot, size = 1) => ({ form: FORM_FISH, color, spot, size });
/** A four-legged animal: body length and height, leg and neck length, colours, coat pattern, horns. */
const quad = (len, h, leg, neck, color, belly, pattern = null, horn = null, size = 1) => ({ form: FORM_QUAD, len, h, leg, neck, color, belly, pattern, horn, size });

export const SPECIES = {
  'MUTE SWAN': swim('#f4f1ea', '#f4f1ea', '#e0782c', 1.2, 0.9),
  MALLARD: swim('#8a6a4a', '#2f6b3a', '#e2c044', 0.8),
  'GREAT CRESTED GREBE': swim('#7a6a58', '#c8643a', '#c9a07a', 0.8, 0.7),
  'COMMON LOON': swim('#24282c', '#16201c', '#2a2a2a', 1),
  'EURASIAN COOT': swim('#2b2b30', '#1b1b1f', '#f3f1ea', 0.7),
  'MANDARIN DUCK': swim('#b5683a', '#e58a3a', '#d8423a', 0.75),
  'GREY HERON': wade('#9aa3ad', '#e9ebee', '#e2b23c', 1.1, '#2a2d33'),
  'GREAT EGRET': wade('#f5f4ef', '#f5f4ef', '#e8c13d', 1.1),
  'COMMON CRANE': wade('#8f98a3', '#2a2d33', '#53585e', 1.2, '#c43a3a'),
  'WHITE STORK': wade('#f2f0ea', '#f2f0ea', '#d9442f', 1.15, '#1f1f22'),
  'LESSER FLAMINGO': wade('#ef9fb1', '#ef9fb1', '#b2324a', 1.05),
  'GREY CROWNED CRANE': wade('#7d8590', '#1f2226', '#2c2c2c', 1.05, '#e2b33f'),
  'SECRETARY BIRD': wade('#c9ccd0', '#e3e5e8', '#f08a3a', 1.1, '#1e1e22'),
  'ATLANTIC PUFFIN': perch('#1f2024', '#f3f1ea', '#f06a2a', 0.8),
  'HERRING GULL': perch('#c9d0d8', '#f6f6f3', '#e8c53a', 0.9),
  'COMMON RAVEN': perch('#18191d', '#26272c', '#18191d', 0.9),
  'EUROPEAN SHAG': perch('#23302c', '#2b3a34', '#e8c53a', 0.95),
  'COMMON KINGFISHER': perch('#2a8fc4', '#e98a3a', '#1d1d20', 0.6),
  'LILAC-BREASTED ROLLER': perch('#4aa0c8', '#c29ad8', '#1d1d20', 0.7),
  'GOLDEN EAGLE': fly('#6b4a2e', '#3a2818', 1.3),
  'BALD EAGLE': fly('#3a2c22', '#f5f3ee', 1.3),
  'WHITE-TAILED EAGLE': fly('#6a5a48', '#efe9dc', 1.3),
  'ARCTIC TERN': fly('#e9edf0', '#1d1d20', 0.8),
  'BLACK KITE': fly('#4b3a2e', '#2a2018', 1),
  'RED KITE': fly('#a2502e', '#2a2018', 1.05),
  'RED DEER': quad(46, 22, 26, 16, '#9b5a33', '#d8b48a', null, 'antlers'),
  'RED FOX': quad(36, 13, 12, 5, '#d0652a', '#f1e6d4', 'fox'),
  'ALPINE IBEX': quad(38, 20, 18, 9, '#8a7a64', '#c9b89a', null, 'curved'),
  CHAMOIS: quad(34, 17, 20, 10, '#5a4430', '#d9c9ad', null, 'hook'),
  'BROWN BEAR': quad(52, 28, 16, 6, '#5d3d26', '#4a301f', null, null, 1.1),
  MOOSE: quad(54, 28, 32, 10, '#4a3424', '#3b2a1e', null, 'palm', 1.15),
  'GRIZZLY BEAR': quad(54, 28, 16, 6, '#8a6440', '#6d4c30', null, null, 1.1),
  'MOUNTAIN GOAT': quad(38, 22, 16, 8, '#f1eee6', '#e2ddd0', null, 'hook'),
  'ROCKY MOUNTAIN ELK': quad(50, 24, 28, 16, '#a7774a', '#5a3d27', null, 'antlers'),
  REINDEER: quad(44, 22, 24, 12, '#8d7d6b', '#e9e4da', null, 'antlers'),
  'NORWEGIAN SHEEP': quad(36, 22, 14, 5, '#eae4d6', '#d9d2c2', null, null, 0.9),
  'PLAINS ZEBRA': quad(46, 24, 26, 12, '#f2efe8', '#f2efe8', 'stripes'),
  'MASAI GIRAFFE': quad(44, 26, 40, 46, '#d99a4c', '#f0d9b2', 'patches', 'ossicones', 1.1),
  'AFRICAN ELEPHANT': quad(62, 40, 30, 4, '#7d7b78', '#6c6a67', 'trunk', null, 1.25),
  LION: quad(48, 22, 22, 6, '#c99a52', '#e5c68c', 'mane'),
  'BLUE WILDEBEEST': quad(46, 24, 26, 10, '#58595f', '#3f4045', 'beard', 'cow'),
  "THOMSON'S GAZELLE": quad(32, 14, 22, 10, '#c48a4a', '#f3ecdf', 'flank', 'straight', 0.9),
  'CAPE BUFFALO': quad(54, 30, 22, 4, '#2c2a28', '#23211f', null, 'boss', 1.1),
  'COMMON WARTHOG': quad(36, 18, 13, 3, '#6b5a4c', '#5c4c40', null, 'tusk', 0.9),
  'SIKA DEER': quad(40, 19, 24, 13, '#9a6a3c', '#e9d9bd', 'dapple', 'antlers', 0.9),
  'JAPANESE MACAQUE': quad(28, 18, 12, 3, '#9a8a78', '#e0a49a', 'face', null, 0.8),
  'RACCOON DOG': quad(30, 14, 10, 3, '#7a6650', '#3a3028', 'mask', null, 0.8),
  KOI: fish('#f2f0ea', '#e2552c'),
  'GOLDEN KOI': fish('#f0b638', '#f6d77a'),
  'ATLANTIC SALMON': fish('#c6ccd2', '#5a6672', 1.2),
};

export const SPECIES_NAMES = Object.keys(SPECIES);

/** The form of a named species (or undefined for a name not in the book). */
export function speciesForm(name) {
  return SPECIES[name]?.form;
}

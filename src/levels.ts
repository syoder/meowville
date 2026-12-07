import type { LevelDefinition } from './types';

export const LEVELS: LevelDefinition[] = [
  {
    id: 'back-alley-morning',
    number: 1,
    name: 'Back Alley Morning',
    subtitle: 'Learn to leap, squeeze through tight gaps, and knock over a pot to open the gate.',
    parTimeSeconds: 40,
    timeOfDay: 'morning',
    width: 2360,
    height: 720,
    spawn: { x: 80, y: 540 },
    goal: { x: 2150, y: 548, w: 68, h: 32 },
    platforms: [
      { x: -40, y: 580, w: 2460, h: 160, kind: 'solid' },
      { x: -40, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: 2360, y: 0, w: 40, h: 720, kind: 'solid' },

      { x: 230, y: 525, w: 95, h: 55, kind: 'solid', color: '#7c5347' },
      { x: 325, y: 465, w: 105, h: 115, kind: 'solid', color: '#6b473e' },
      { x: 345, y: 385, w: 85, h: 14, kind: 'oneway' },

      // Porch patio cushion -> upper balcony
      { x: 540, y: 552, w: 115, h: 28, kind: 'cushion', bounceVelocity: -760 },
      { x: 700, y: 405, w: 230, h: 22, kind: 'oneway' },

      { x: 1030, y: 360, w: 160, h: 194, kind: 'solid', color: '#5c4b51' },

      // Stepped milk crates & alley dumpster up to the pot shelf
      { x: 1320, y: 525, w: 62, h: 55, kind: 'solid', color: '#5b6c7a' },
      { x: 1382, y: 478, w: 68, h: 102, kind: 'solid', color: '#475966' },
      { x: 1455, y: 440, w: 195, h: 22, kind: 'solid', color: '#7c5347' },

      { x: 1860, y: 200, w: 28, h: 240, kind: 'solid', color: '#4d414b' },
      { x: 1755, y: 375, w: 105, h: 16, kind: 'oneway' },
    ],
    hazards: [],
    boxes: [],
    objects: [
      { id: 'pot-1', kind: 'pot', x: 1580, y: 406, w: 30, h: 34, weight: 1 },
    ],
    plates: [
      { id: 'plate-1', x: 1745, y: 570, w: 80, h: 10, targetGateId: 'gate-1' },
    ],
    gates: [
      { id: 'gate-1', x: 1862, y: 440, w: 24, h: 140 },
    ],
    yarns: [
      { id: 'y1-1', x: 388, y: 350 },
      { id: 'y1-2', x: 815, y: 362 },
      { id: 'y1-3', x: 1805, y: 340 },
    ],
    dogs: [],
    checkpoints: [
      { x: 1255, y: 580 },
    ],
    hints: [
      { x: 120, y: 495, text: 'A / D Move · Space Jump' },
      { x: 598, y: 495, text: 'Bounce on the porch cushion!' },
      { x: 1015, y: 515, text: 'Hold S / ↓ to crouch & squeeze' },
      { x: 1550, y: 370, text: 'Tap Shift / J to swat pot onto switch' },
    ],
  },
  {
    id: 'laundry-line-rooftops',
    number: 2,
    name: 'Laundry Line Rooftops',
    subtitle: 'Wall-kick up chimneys, charge a pounce across rooftops, and balance on laundry lines.',
    parTimeSeconds: 50,
    timeOfDay: 'sunset',
    width: 2720,
    height: 720,
    spawn: { x: 75, y: 510 },
    goal: { x: 2545, y: 308, w: 68, h: 32 },
    platforms: [
      { x: -40, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: 2720, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: -40, y: 580, w: 2800, h: 160, kind: 'solid' },

      { x: 0, y: 545, w: 250, h: 35, kind: 'roof' },

      { x: 470, y: 265, w: 28, h: 240, kind: 'solid', color: '#824c45' },
      { x: 618, y: 265, w: 28, h: 315, kind: 'solid', color: '#824c45' },

      { x: 646, y: 265, w: 390, h: 36, kind: 'roof' },

      // Elevated storefront café awning below pounce gap
      { x: 1105, y: 485, w: 125, h: 20, kind: 'awning', bounceVelocity: -840 },
      { x: 1010, y: 410, w: 90, h: 16, kind: 'oneway' },

      { x: 1265, y: 300, w: 260, h: 36, kind: 'roof' },

      { x: 1575, y: 325, w: 220, h: 10, kind: 'clothesline' },
      { x: 1855, y: 295, w: 225, h: 10, kind: 'clothesline' },

      { x: 2125, y: 340, w: 595, h: 240, kind: 'roof' },
      { x: 2160, y: 245, w: 125, h: 20, kind: 'solid', color: '#5c6675' },
      { x: 2445, y: 80, w: 28, h: 130, kind: 'solid', color: '#4d414b' },
      { x: 2350, y: 195, w: 95, h: 14, kind: 'oneway' },
    ],
    hazards: [
      { x: 265, y: 566, w: 165, h: 14, kind: 'puddle' },
      { x: 1525, y: 566, w: 590, h: 14, kind: 'puddle' },
    ],
    boxes: [],
    objects: [
      { id: 'pot-2', kind: 'pot', x: 2235, y: 211, w: 30, h: 34, weight: 1 },
    ],
    plates: [
      { id: 'plate-2', x: 2335, y: 330, w: 78, h: 10, targetGateId: 'gate-2' },
    ],
    gates: [
      { id: 'gate-2', x: 2447, y: 210, w: 24, h: 130 },
    ],
    yarns: [
      { id: 'y2-1', x: 558, y: 215 },
      { id: 'y2-2', x: 1968, y: 240 },
      { id: 'y2-3', x: 2398, y: 160 },
    ],
    dogs: [],
    checkpoints: [
      { x: 700, y: 265 },
      { x: 1345, y: 300 },
    ],
    hints: [
      { x: 345, y: 515, text: 'Cats hate water — jump over!' },
      { x: 556, y: 470, text: 'Wall-kick back & forth!' },
      { x: 960, y: 210, text: 'Hold Shift / J to charge a Pounce!' },
      { x: 1685, y: 270, text: 'Walk across the laundry lines' },
    ],
  },
  {
    id: 'the-grumpy-yard',
    number: 3,
    name: 'The Grumpy Yard',
    subtitle: 'Hide in boxes, Meow to lure or Hold E to Hiss at dogs, and scale the twilight gazebo.',
    parTimeSeconds: 70,
    timeOfDay: 'twilight',
    width: 3920,
    height: 720,
    spawn: { x: 75, y: 540 },
    goal: { x: 3765, y: 308, w: 68, h: 32 },
    platforms: [
      { x: -40, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: 3920, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: -40, y: 580, w: 4000, h: 160, kind: 'solid' },

      // Yard 1 patio cushion + balcony
      { x: 995, y: 552, w: 96, h: 28, kind: 'cushion', bounceVelocity: -760 },
      { x: 560, y: 440, w: 210, h: 20, kind: 'oneway' },
      { x: 830, y: 465, w: 120, h: 16, kind: 'oneway' },

      // Porch overlooking Yard 2
      { x: 1125, y: 430, w: 230, h: 24, kind: 'solid', color: '#6b4f5b' },
      { x: 1125, y: 454, w: 28, h: 126, kind: 'solid', color: '#543d48' },

      // Low fence crawlspace after Yard 2 dog
      { x: 1675, y: 350, w: 110, h: 204, kind: 'solid', color: '#4d414b' },

      // Yard 3: Park bench + trellis step up to balcony above guard dog
      { x: 1895, y: 525, w: 72, h: 55, kind: 'solid', color: '#6b4c3b' },
      { x: 1965, y: 468, w: 68, h: 16, kind: 'oneway' },
      { x: 2030, y: 415, w: 335, h: 22, kind: 'solid', color: '#6b4f5b' },
      { x: 2405, y: 375, w: 95, h: 16, kind: 'oneway' },
      { x: 2515, y: 200, w: 28, h: 240, kind: 'solid', color: '#4d414b' },

      // Extended Section 4: Ivy trellis climb up to twilight balcony + crawlspace + gazebo
      { x: 2825, y: 420, w: 300, h: 22, kind: 'oneway' },
      { x: 3295, y: 350, w: 110, h: 204, kind: 'solid', color: '#4d414b' },

      // Gazebo wall-kick shaft
      { x: 3475, y: 340, w: 28, h: 165, kind: 'solid', color: '#6b4f5b' },
      { x: 3615, y: 340, w: 28, h: 240, kind: 'solid', color: '#6b4f5b' },
      { x: 3643, y: 340, w: 277, h: 240, kind: 'roof' },
    ],
    climbs: [
      { id: 'climb-3-ivy', x: 2780, y: 420, w: 42, h: 160, kind: 'ivy' },
    ],
    hazards: [],
    boxes: [
      { id: 'box-1', x: 430, y: 534, w: 58, h: 46 },
      { id: 'box-2', x: 750, y: 534, w: 58, h: 46 },
      { id: 'box-3', x: 1415, y: 534, w: 58, h: 46 },
      { id: 'box-4', x: 2945, y: 534, w: 58, h: 46 },
    ],
    objects: [
      { id: 'pot-3', kind: 'pot', x: 2295, y: 381, w: 30, h: 34, weight: 1 },
      { id: 'pot-3b', kind: 'pot', x: 3055, y: 386, w: 30, h: 34, weight: 1 },
    ],
    plates: [
      { id: 'plate-3', x: 2395, y: 570, w: 82, h: 10, targetGateId: 'gate-3' },
    ],
    gates: [
      { id: 'gate-3', x: 2517, y: 440, w: 24, h: 140 },
    ],
    yarns: [
      { id: 'y3-1', x: 665, y: 395 },
      { id: 'y3-2', x: 1555, y: 525 },
      { id: 'y3-3', x: 2965, y: 375 },
    ],
    dogs: [
      { id: 'dog-1', x: 640, y: 536, patrolMinX: 390, patrolMaxX: 935 },
      { id: 'dog-2', x: 1525, y: 536, patrolMinX: 1365, patrolMaxX: 1630 },
      { id: 'dog-3', x: 2260, y: 536, patrolMinX: 2095, patrolMaxX: 2465 },
      { id: 'dog-4', x: 3060, y: 536, patrolMinX: 2800, patrolMaxX: 3260 },
    ],
    checkpoints: [
      { x: 1185, y: 430 },
      { x: 1840, y: 580 },
      { x: 2610, y: 580 },
    ],
    hints: [
      { x: 455, y: 485, text: 'Hold S / ↓ inside a box to hide!' },
      { x: 1235, y: 375, text: 'Tap E to Meow (lure) · Hold E to Hiss (shoo!)' },
      { x: 2790, y: 500, text: 'Press W / ↑ to claw-climb ivy!' },
      { x: 3555, y: 465, text: 'Wall-kick up to the moonlit gazebo!' },
    ],
  },
  {
    id: 'the-cozy-kitchen',
    number: 4,
    name: 'The Cozy Kitchen',
    subtitle: 'Ferry canisters on Roombas, climb curtains, extend vacuum tracks, and smash cubby crates.',
    parTimeSeconds: 80,
    timeOfDay: 'kitchen',
    width: 3760,
    height: 720,
    spawn: { x: 50, y: 465 },
    goal: { x: 3580, y: 548, w: 68, h: 32 },
    platforms: [
      { x: -40, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: 3760, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: -40, y: 580, w: 3840, h: 160, kind: 'solid', color: '#5c463d' },

      // Section 1: Flush left counter (zero soft-lock!) -> Roomba 1 ferry -> Gate 1
      { x: 0, y: 505, w: 255, h: 75, kind: 'solid', color: '#8f654c' },
      { x: 1035, y: 180, w: 28, h: 260, kind: 'solid', color: '#6b4a3c' },

      // Section 2: Kitchen terrier + curtain climb + fish treat lure + island toaster
      { x: 1110, y: 525, w: 54, h: 55, kind: 'solid', color: '#7a5644' },
      { x: 1180, y: 485, w: 185, h: 95, kind: 'solid', color: '#8f654c' },
      { x: 1245, y: 463, w: 74, h: 22, kind: 'toaster', bounceVelocity: -760 },
      { x: 1410, y: 330, w: 325, h: 20, kind: 'oneway' },
      { x: 1795, y: 350, w: 145, h: 204, kind: 'solid', color: '#7a5644' },

      // Section 3: Curtain climb to Lamp Chain that EXTENDS Roomba 2 across the second spill!
      { x: 2005, y: 375, w: 155, h: 16, kind: 'oneway' },
      { x: 2335, y: 415, w: 150, h: 16, kind: 'oneway' },

      // Section 4: Counter toaster -> Cubby-enclosed breakable crate (no sideways bypass!)
      { x: 2810, y: 528, w: 52, h: 52, kind: 'solid', color: '#7a5644' },
      { x: 2875, y: 495, w: 120, h: 85, kind: 'solid', color: '#8f654c' },
      { x: 2900, y: 473, w: 74, h: 22, kind: 'toaster', bounceVelocity: -760 },

      // Split pantry shelves + overhead cubby walls trapping canister-4-2 above crate-4-1!
      { x: 3025, y: 350, w: 105, h: 20, kind: 'solid', color: '#8f654c' },
      { x: 3206, y: 350, w: 160, h: 20, kind: 'solid', color: '#8f654c' },
      // Cubby ceiling + side walls around canister-4-2 so you MUST smash crate-4-1 from below/side!
      { x: 3118, y: 245, w: 100, h: 18, kind: 'solid', color: '#6b4a3c' },
      { x: 3118, y: 263, w: 14, h: 43, kind: 'solid', color: '#6b4a3c' },
      { x: 3204, y: 263, w: 14, h: 43, kind: 'solid', color: '#6b4a3c' },
      { x: 3425, y: 160, w: 28, h: 280, kind: 'solid', color: '#6b4a3c' },
    ],
    climbs: [
      { id: 'climb-4-1', x: 1430, y: 330, w: 42, h: 235, kind: 'curtain' },
      { id: 'climb-4-2', x: 2015, y: 375, w: 42, h: 195, kind: 'curtain' },
    ],
    hazards: [
      { x: 315, y: 566, w: 535, h: 14, kind: 'puddle' },
      { x: 2145, y: 566, w: 505, h: 14, kind: 'puddle' },
    ],
    boxes: [
      { id: 'box-4-1', x: 1520, y: 534, w: 58, h: 46 },
    ],
    roombas: [
      { id: 'roomba-1', x: 270, y: 546, w: 84, h: 18, minX: 258, maxX: 910, speed: 115 },
      {
        id: 'roomba-2',
        x: 2075,
        y: 546,
        w: 84,
        h: 18,
        minX: 2060,
        maxX: 2295,
        extendedMinX: 2060,
        extendedMaxX: 2715,
        controlledByCordId: 'cord-4-track',
        speed: 130,
      },
    ],
    pullCords: [
      { id: 'cord-4-track', x: 2125, y: 285, length: 62 },
      { id: 'cord-4-final', x: 3315, y: 260, length: 64, targetGateIds: ['gate-4-final'] },
    ],
    objects: [
      { id: 'canister-4-1', kind: 'canister', x: 195, y: 471, w: 30, h: 34, weight: 1 },
      { id: 'crate-4-1', kind: 'crate', x: 3132, y: 306, w: 72, h: 44, weight: 1.5, breakable: true, immovable: true },
      { id: 'canister-4-2', kind: 'canister', x: 3153, y: 272, w: 30, h: 34, weight: 1 },
    ],
    carryItems: [
      { id: 'bone-4-1', kind: 'bone', x: 1580, y: 305 },
    ],
    plates: [
      { id: 'plate-4-mid', x: 930, y: 570, w: 80, h: 10, targetGateId: 'gate-4-mid' },
      { id: 'plate-4-final', x: 3128, y: 570, w: 82, h: 10, targetGateId: 'gate-4-final' },
    ],
    gates: [
      { id: 'gate-4-mid', x: 1037, y: 440, w: 24, h: 140 },
      { id: 'gate-4-final', x: 3427, y: 440, w: 24, h: 140, requireAllPlates: true },
    ],
    yarns: [
      { id: 'y4-1', x: 1660, y: 285 },
      { id: 'y4-2', x: 2410, y: 372 },
      { id: 'y4-3', x: 3168, y: 205 },
    ],
    dogs: [
      { id: 'dog-4-1', x: 1620, y: 536, patrolMinX: 1380, patrolMaxX: 1765 },
    ],
    checkpoints: [
      { x: 1975, y: 580 },
      { x: 2765, y: 580 },
    ],
    hints: [
      { x: 215, y: 435, text: 'Swat the flour canister onto the Roomba to ferry it across!' },
      { x: 1565, y: 270, text: 'Press F to grab/drop Dog Bones to distract dogs!' },
      { x: 2125, y: 255, text: 'Climb the curtain & pull the chain to extend the Roomba!' },
      { x: 3175, y: 170, text: 'Charged-Pounce to smash the cubby crate & pull the cord!' },
    ],
  },
  {
    id: 'harbor-fish-market',
    number: 5,
    name: 'Harbor Fish Market',
    subtitle: 'Balance drydock pulleys, climb cargo nets, soak watchdogs with sluices, and smash bulkheads.',
    parTimeSeconds: 90,
    timeOfDay: 'rainy',
    width: 3760,
    height: 720,
    spawn: { x: 70, y: 540 },
    goal: { x: 3560, y: 328, w: 68, h: 32 },
    platforms: [
      { x: -40, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: 3760, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: -40, y: 580, w: 3840, h: 160, kind: 'solid', color: '#344152' },

      { x: 460, y: 495, w: 90, h: 16, kind: 'oneway' },

      // Step barrel + shelf with left backstop curb (zero soft-lock!) beside un-cheesable Pulley #1
      { x: 865, y: 515, w: 70, h: 65, kind: 'solid', color: '#6e513e' },
      { x: 935, y: 445, w: 110, h: 18, kind: 'solid', color: '#7d5b44' },
      { x: 935, y: 415, w: 12, h: 30, kind: 'solid', color: '#5c4132' },
      { x: 1195, y: 435, w: 72, h: 16, kind: 'oneway' },

      // High pier roof (y=315: 150px above unweighted pulley right y=465 -> zero bunny-hop!)
      { x: 1455, y: 315, w: 330, h: 265, kind: 'roof' },

      // Rainy clotheslines + elevated wall-mounted harbor awning
      { x: 1835, y: 330, w: 215, h: 10, kind: 'clothesline' },
      { x: 2135, y: 300, w: 220, h: 10, kind: 'clothesline' },
      { x: 2410, y: 455, w: 105, h: 20, kind: 'awning', bounceVelocity: -760 },

      // Warehouse Finale: Cargo net climb + ceiling-braced SOLID bulkhead crate + sluice trap!
      { x: 2565, y: 360, w: 1195, h: 220, kind: 'roof' },
      { x: 2725, y: 225, w: 465, h: 18, kind: 'oneway' },
      // Solid bulkhead wall directly above crate-5-1 so you MUST smash crate-5-1 with Charged Pounce!
      { x: 2985, y: 40, w: 48, h: 141, kind: 'solid', color: '#394659' },
      { x: 3350, y: 80, w: 28, h: 140, kind: 'solid', color: '#394659' },
    ],
    climbs: [
      { id: 'climb-5-net', x: 2630, y: 225, w: 48, h: 135, kind: 'net' },
    ],
    hazards: [
      { x: 1055, y: 566, w: 395, h: 14, kind: 'puddle' },
      { x: 1785, y: 566, w: 780, h: 14, kind: 'puddle' },
    ],
    boxes: [
      { id: 'box-5-1', x: 2815, y: 314, w: 58, h: 46 },
    ],
    pullCords: [
      // Hoist rope unlocks Lock 1 AND activates overhead rain sluice right over plate-5-1 & dog-5-1!
      {
        id: 'cord-5-1',
        x: 2850,
        y: 135,
        length: 62,
        targetGateIds: ['gate-5'],
        invertSprinklerIds: ['sp-5-4'],
      },
    ],
    sprinklers: [
      { id: 'sp-5-1', x: 350, y: 340, w: 34, h: 240, direction: 'down', period: 3.0, activeDuration: 1.1, phaseOffset: 0 },
      { id: 'sp-5-2', x: 625, y: 340, w: 34, h: 240, direction: 'down', period: 3.0, activeDuration: 1.1, phaseOffset: 1.4 },
      { id: 'sp-5-3', x: 2075, y: 170, w: 32, h: 240, direction: 'down', period: 3.2, activeDuration: 1.0, phaseOffset: 0.6 },
      { id: 'sp-5-4', x: 2955, y: 243, w: 42, h: 117, direction: 'down', period: 2.0, activeDuration: 1.98, phaseOffset: 0 },
    ],
    pulleys: [
      {
        id: 'pulley-5-1',
        anchorY: 165,
        travel: 115,
        leftX: 1060,
        leftBaseY: 445,
        rightX: 1290,
        rightBaseY: 465,
        crateW: 110,
        crateH: 20,
      },
    ],
    objects: [
      { id: 'fish-5-1', kind: 'fishcrate', x: 1005, y: 411, w: 32, h: 34, weight: 1 },
      { id: 'crate-5-1', kind: 'crate', x: 2986, y: 181, w: 46, h: 44, weight: 1.5, breakable: true, immovable: true },
      { id: 'fish-5-2', kind: 'fishcrate', x: 3105, y: 191, w: 32, h: 34, weight: 1 },
    ],
    carryItems: [
      { id: 'bone-5-1', kind: 'bone', x: 2775, y: 195 },
    ],
    plates: [
      // Sits inside dog-5-1's patrol & well clear of gate-5 (3352) -> zero tail-cheese!
      { id: 'plate-5-1', x: 3190, y: 350, w: 80, h: 10, targetGateId: 'gate-5' },
    ],
    gates: [
      { id: 'gate-5', x: 3352, y: 220, w: 24, h: 140, requireAllPlates: true },
    ],
    yarns: [
      { id: 'y5-1', x: 505, y: 452 },
      { id: 'y5-2', x: 1347, y: 270 },
      { id: 'y5-3', x: 3145, y: 150 },
    ],
    dogs: [
      { id: 'dog-5-1', x: 2955, y: 316, patrolMinX: 2735, patrolMaxX: 3175 },
    ],
    checkpoints: [
      { x: 840, y: 580 },
      { x: 1650, y: 315 },
    ],
    hints: [
      { x: 490, y: 315, text: 'Time your dash between the water jets!' },
      { x: 1195, y: 355, text: 'Push the fish crate onto the left pulley to lift the right!' },
      { x: 2870, y: 115, text: 'Lure the dog under the sluice or smash the bulkhead crate!' },
    ],
  },
  {
    id: 'bakery-clocktower',
    number: 6,
    name: 'The Bakery Clocktower',
    subtitle: 'Carry the Brass Clock Key up velvet curtains, unlock the belfry weight, and ring the top bell.',
    parTimeSeconds: 100,
    timeOfDay: 'sunset',
    width: 1920,
    height: 1460,
    spawn: { x: 90, y: 1300 },
    goal: { x: 1715, y: 228, w: 68, h: 32 },
    platforms: [
      { x: -40, y: 0, w: 40, h: 1460, kind: 'solid' },
      { x: 1920, y: 0, w: 40, h: 1460, kind: 'solid' },
      { x: -40, y: 1340, w: 2000, h: 140, kind: 'solid' },

      // Floor 1 -> Floor 2 ascent via stacked bakery flour sacks
      { x: 360, y: 1312, w: 105, h: 28, kind: 'sacks', bounceVelocity: -780 },
      { x: 515, y: 1165, w: 460, h: 24, kind: 'solid', color: '#7c5347' },
      { x: 830, y: 860, w: 28, h: 225, kind: 'solid', color: '#824c45' },
      { x: 975, y: 860, w: 28, h: 480, kind: 'solid', color: '#824c45' },

      // Floor 2 terrace (y=860) — bread-rack alcove holds the Brass Clock Key!
      { x: 1003, y: 860, w: 730, h: 34, kind: 'roof' },
      { x: 1040, y: 765, w: 135, h: 16, kind: 'oneway' },
      { x: 1615, y: 832, w: 100, h: 28, kind: 'sacks', bounceVelocity: -820 },

      // Floor 3 heading left (y=660) — gated by Floor 2 bell rope (wall extends up to Belfry floor!)
      { x: 1375, y: 660, w: 215, h: 24, kind: 'solid', color: '#7c5347' },
      { x: 1375, y: 296, w: 26, h: 224, kind: 'solid', color: '#4d414b' },
      { x: 1095, y: 655, w: 220, h: 10, kind: 'clothesline' },
      { x: 840, y: 615, w: 200, h: 22, kind: 'oneway' },
      { x: 310, y: 555, w: 480, h: 24, kind: 'solid', color: '#7c5347' },

      // Left belfry wall-kick shaft up to y=260
      { x: 310, y: 260, w: 28, h: 295, kind: 'solid', color: '#824c45' },
      { x: 455, y: 260, w: 28, h: 220, kind: 'solid', color: '#824c45' },

      // Top Belfry (y=260) — Brass Key Cage + Un-cheesable Pulley -> High Bell Loft (y=58)!
      { x: 483, y: 260, w: 1437, h: 36, kind: 'roof' },
      // One-way wooden step so if weight drops early, you can push it straight left into the gutter to respawn!
      { x: 612, y: 210, w: 58, h: 14, kind: 'oneway' },
      { x: 673, y: 162, w: 112, h: 16, kind: 'solid', color: '#7d5b44' },
      // Small left lip keeps brass weight from accidentally sliding left off its shelf
      { x: 673, y: 144, w: 10, h: 18, kind: 'solid', color: '#5c4132' },
      { x: 915, y: 155, w: 75, h: 14, kind: 'oneway' },
      // High Bell Loft at y=58 (112px above unweighted right crate y=170 -> impossible to bunny-hop!)
      { x: 1135, y: 58, w: 215, h: 16, kind: 'oneway' },
      // Wall above Key-Locked Weight Cage & Final Gate
      { x: 695, y: 0, w: 22, h: 52, kind: 'solid', color: '#4d414b' },
      { x: 1565, y: 0, w: 28, h: 120, kind: 'solid', color: '#4d414b' },
    ],
    climbs: [
      // Curtain leads up to the Brass Key bread-rack alcove (no longer bypasses the Floor 3 gate!)
      { id: 'climb-6-curtain', x: 1010, y: 765, w: 38, h: 95, kind: 'curtain' },
    ],
    hazards: [
      { x: 1110, y: 846, w: 135, h: 14, kind: 'puddle' },
      // Rainwater gutter on far-left edge of belfry (well clear of checkpoint at x=580!)
      { x: 486, y: 246, w: 54, h: 14, kind: 'puddle' },
    ],
    boxes: [
      { id: 'box-6-1', x: 1365, y: 814, w: 58, h: 46 },
    ],
    carryItems: [
      { id: 'key-6-1', kind: 'key', x: 1095, y: 742, targetGateId: 'gate-6-key' },
    ],
    pullCords: [
      { id: 'cord-6-mid', x: 1555, y: 765, length: 62, targetGateIds: ['gate-6-mid'] },
      { id: 'cord-6-top', x: 1295, y: 0, length: 44, targetGateIds: ['gate-6'] },
    ],
    pulleys: [
      {
        id: 'pulley-6-1',
        anchorY: 14,
        travel: 88,
        leftX: 798,
        leftBaseY: 162,
        rightX: 1005,
        rightBaseY: 170,
        crateW: 105,
        crateH: 18,
      },
    ],
    objects: [
      { id: 'weight-6-1', kind: 'weight', x: 735, y: 128, w: 30, h: 34, weight: 1 },
    ],
    plates: [
      // Placed 145px left of gate-6 (1565) -> zero tail-cheese!
      { id: 'plate-6-1', x: 1360, y: 250, w: 80, h: 10, targetGateId: 'gate-6' },
    ],
    gates: [
      { id: 'gate-6-mid', x: 1377, y: 520, w: 22, h: 140 },
      { id: 'gate-6-key', x: 695, y: 52, w: 22, h: 110, requiresKey: true },
      { id: 'gate-6', x: 1567, y: 120, w: 24, h: 140, requireAllPlates: true },
    ],
    yarns: [
      { id: 'y6-1', x: 902, y: 815 },
      { id: 'y6-2', x: 690, y: 510 },
      { id: 'y6-3', x: 1210, y: 28 },
    ],
    dogs: [
      { id: 'dog-6-1', x: 1450, y: 816, patrolMinX: 1320, patrolMaxX: 1605 },
    ],
    checkpoints: [
      { x: 1045, y: 860 },
      { x: 1480, y: 660 },
      { x: 580, y: 260 },
    ],
    hints: [
      { x: 1105, y: 720, text: 'Grab the Brass Key (F) — you will need it in the Belfry!' },
      { x: 1540, y: 735, text: 'Swat the bell rope to unlock Floor 3!' },
      { x: 950, y: 74, text: 'Unlock the weight, ride the pulley to ring the bell, then reuse the weight!' },
    ],
  },
  {
    id: 'midnight-greenhouse',
    number: 7,
    name: 'Midnight Greenhouse',
    subtitle: 'Climb ivy trellises, herd dogs into motion sprinklers, ferry pots on a mower, and unlock the conservatory.',
    parTimeSeconds: 100,
    timeOfDay: 'greenhouse',
    width: 3860,
    height: 720,
    spawn: { x: 70, y: 540 },
    goal: { x: 3685, y: 548, w: 68, h: 32 },
    platforms: [
      { x: -40, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: 3860, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: -40, y: 580, w: 3940, h: 160, kind: 'solid', color: '#2b3d38' },

      // Section 1: Ivy trellis climb -> glass rafters above motion-sensor sprinklers
      { x: 388, y: 415, w: 185, h: 16, kind: 'oneway' },
      { x: 640, y: 395, w: 175, h: 16, kind: 'oneway' },

      // Section 2: Crawlspace + shutoff valve (backstop curbs on both sides -> zero soft-lock!)
      { x: 1150, y: 375, w: 110, h: 179, kind: 'solid', color: '#455c4f' },
      { x: 1335, y: 525, w: 62, h: 55, kind: 'solid', color: '#455c4f' },
      { x: 1395, y: 470, w: 52, h: 16, kind: 'oneway' },
      { x: 1410, y: 415, w: 155, h: 20, kind: 'solid', color: '#4d6658' },
      { x: 1410, y: 385, w: 12, h: 30, kind: 'solid', color: '#3b5248' },
      { x: 1677, y: 546, w: 12, h: 34, kind: 'solid', color: '#5c463d' },
      { x: 1695, y: 0, w: 28, h: 340, kind: 'solid', color: '#32473f' },
      { x: 1740, y: 455, w: 100, h: 14, kind: 'oneway' },

      // Section 3: Box + Hiss/Meow + Motion-Sprinkler trap + glasshouse Roomba mower over flooded flowerbed!
      { x: 1965, y: 515, w: 95, h: 65, kind: 'solid', color: '#455c4f' },
      { x: 2215, y: 415, w: 260, h: 16, kind: 'oneway' },

      // Section 4: Master Conservatory Finale (zero bypasses, zero tail-cheese!)
      { x: 2740, y: 525, w: 65, h: 55, kind: 'solid', color: '#455c4f' },
      { x: 2805, y: 470, w: 65, h: 16, kind: 'oneway' },
      // Upper balcony with ceiling-braced SOLID crate-7-1 guarding cord-7-valve!
      { x: 2875, y: 415, w: 300, h: 20, kind: 'solid', color: '#4d6658' },
      { x: 2945, y: 240, w: 48, h: 131, kind: 'solid', color: '#32473f' },
      // Ground crawlspace wall hiding pot-7-2
      { x: 2855, y: 435, w: 24, h: 119, kind: 'solid', color: '#3b5248' },
      // Ceiling glass partition above sp-7-finale
      { x: 3196, y: 0, w: 28, h: 350, kind: 'solid', color: '#32473f' },
      // High rafter reached via ivy trellis past disabled sprinkler
      { x: 3245, y: 345, w: 165, h: 16, kind: 'oneway' },
      // Gate wall pushed to x=3530 so plate-7-gate2 (3340..3420) has a 110px gap -> zero tail-cheese!
      { x: 3528, y: 180, w: 28, h: 260, kind: 'solid', color: '#32473f' },
    ],
    climbs: [
      { id: 'climb-7-1', x: 340, y: 415, w: 44, h: 165, kind: 'ivy' },
      { id: 'climb-7-2', x: 3245, y: 345, w: 44, h: 225, kind: 'ivy' },
    ],
    hazards: [
      { x: 2080, y: 566, w: 325, h: 14, kind: 'puddle' },
    ],
    boxes: [
      { id: 'box-7-1', x: 430, y: 534, w: 58, h: 46 },
      { id: 'box-7-2', x: 745, y: 534, w: 58, h: 46 },
      { id: 'box-7-3', x: 2565, y: 534, w: 58, h: 46 },
    ],
    roombas: [
      { id: 'roomba-7-1', x: 2110, y: 546, w: 80, h: 18, minX: 2065, maxX: 2450, speed: 115 },
    ],
    pullCords: [
      { id: 'cord-7-valve', x: 3115, y: 315, length: 64, targetSprinklerIds: ['sp-7-finale'] },
    ],
    sprinklers: [
      { id: 'sp-7-1', x: 495, y: 415, w: 34, h: 165, direction: 'down', period: 2.0, activeDuration: 1.0, motionSensor: true },
      { id: 'sp-7-2', x: 810, y: 415, w: 34, h: 165, direction: 'down', period: 2.0, activeDuration: 1.0, motionSensor: true },
      { id: 'sp-7-valve', x: 1690, y: 340, w: 42, h: 240, direction: 'down', period: 2.0, activeDuration: 1.98, disabledByPlateId: 'plate-7-valve' },
      { id: 'sp-7-3', x: 2495, y: 415, w: 34, h: 165, direction: 'down', period: 2.0, activeDuration: 1.0, motionSensor: true },
      { id: 'sp-7-finale', x: 3190, y: 350, w: 40, h: 230, direction: 'down', period: 2.0, activeDuration: 1.98 },
    ],
    objects: [
      { id: 'pot-7-1', kind: 'pot', x: 1485, y: 381, w: 30, h: 34, weight: 1 },
      { id: 'crate-7-1', kind: 'crate', x: 2946, y: 371, w: 46, h: 44, weight: 1.5, breakable: true, immovable: true },
      { id: 'pot-7-2', kind: 'pot', x: 2905, y: 546, w: 30, h: 34, weight: 1 },
      { id: 'pot-7-3', kind: 'pot', x: 3330, y: 311, w: 30, h: 34, weight: 1 },
    ],
    plates: [
      { id: 'plate-7-valve', x: 1585, y: 570, w: 90, h: 10 },
      { id: 'plate-7-gate1', x: 3252, y: 570, w: 76, h: 10, targetGateId: 'gate-7' },
      { id: 'plate-7-gate2', x: 3348, y: 570, w: 78, h: 10, targetGateId: 'gate-7' },
    ],
    gates: [
      { id: 'gate-7', x: 3530, y: 440, w: 24, h: 140, requireAllPlates: true },
    ],
    yarns: [
      { id: 'y7-1', x: 725, y: 350 },
      { id: 'y7-2', x: 1790, y: 415 },
      { id: 'y7-3', x: 3365, y: 270 },
    ],
    dogs: [
      { id: 'dog-7-1', x: 2560, y: 536, patrolMinX: 2435, patrolMaxX: 2690 },
      { id: 'dog-7-2', x: 3045, y: 536, patrolMinX: 2955, patrolMaxX: 3180 },
    ],
    checkpoints: [
      { x: 1055, y: 580 },
      { x: 1865, y: 580 },
      { x: 2705, y: 580 },
    ],
    hints: [
      { x: 455, y: 365, text: 'Climb the ivy or hide in boxes from motion sprinklers!' },
      { x: 1515, y: 365, text: 'Swat the pot onto the valve to shut off the spray!' },
      { x: 2495, y: 365, text: 'Meow / Hiss to herd the dog under the motion sprinkler!' },
      { x: 3035, y: 350, text: 'Smash the crate, pull the valve chain, and press BOTH switches!' },
    ],
  },
  {
    id: 'grand-clockwork-rooftops',
    number: 8,
    name: 'Grand Clockwork Rooftops',
    subtitle: 'Grand Finale: combine Roomba-to-Pulley handoffs, dog herding, curtains, and the Golden Key!',
    parTimeSeconds: 120,
    timeOfDay: 'twilight',
    width: 4220,
    height: 720,
    spawn: { x: 65, y: 540 },
    goal: { x: 4045, y: 308, w: 68, h: 32 },
    platforms: [
      { x: -40, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: 4220, y: 0, w: 40, h: 720, kind: 'solid' },
      { x: -40, y: 580, w: 4300, h: 160, kind: 'solid' },

      // Act 1 (0..1240): Velvet Yard — Fish Treat + Balcony Weight + Twin-Switch Gate
      { x: 355, y: 420, w: 230, h: 18, kind: 'oneway' },
      { x: 1125, y: 180, w: 28, h: 260, kind: 'solid', color: '#4d414b' },

      // Act 2 (1240..2850): The Roomba-to-Pulley Handoff!
      { x: 1325, y: 428, w: 125, h: 152, kind: 'solid', color: '#6b4f5b' },
      { x: 1325, y: 398, w: 12, h: 30, kind: 'solid', color: '#4d414b' },
      { x: 1345, y: 340, w: 120, h: 16, kind: 'oneway' },
      // Middle stepping ledge for Pulley 8
      { x: 2330, y: 425, w: 72, h: 16, kind: 'oneway' },
      // High laundry tower reached via Pulley 8!
      { x: 2565, y: 315, w: 270, h: 265, kind: 'roof' },
      { x: 2880, y: 315, w: 205, h: 10, kind: 'clothesline' },
      { x: 3130, y: 350, w: 155, h: 18, kind: 'oneway' },

      // Act 3 (3130..4220): Golden Fish Key Vault -> Wall-Kick Chimney -> Skylight Bulkhead -> Royal Bed!
      // Chimney shaft (open bottom-left, solid right)
      { x: 3440, y: 340, w: 28, h: 165, kind: 'solid', color: '#6b4f5b' },
      { x: 3585, y: 340, w: 28, h: 240, kind: 'solid', color: '#6b4f5b' },
      // Moonlit Penthouse Roof (y=340)
      { x: 3613, y: 340, w: 607, h: 240, kind: 'roof' },
      // Ceiling-braced skylight crate before Golden Key Gate
      { x: 3715, y: 120, w: 48, h: 176, kind: 'solid', color: '#4d414b' },
      { x: 3880, y: 80, w: 28, h: 120, kind: 'solid', color: '#4d414b' },
    ],
    climbs: [
      { id: 'climb-8-1', x: 315, y: 420, w: 42, h: 160, kind: 'curtain' },
      { id: 'climb-8-2', x: 1280, y: 340, w: 42, h: 240, kind: 'curtain' },
    ],
    hazards: [
      { x: 1475, y: 566, w: 715, h: 14, kind: 'puddle' },
      { x: 2200, y: 566, w: 360, h: 14, kind: 'puddle' },
    ],
    boxes: [
      { id: 'box-8-1', x: 615, y: 534, w: 58, h: 46 },
      { id: 'box-8-2', x: 3005, y: 534, w: 58, h: 46 },
      { id: 'box-8-3', x: 3255, y: 534, w: 58, h: 46 },
    ],
    roombas: [
      {
        id: 'roomba-8-1',
        x: 1465,
        y: 448,
        w: 86,
        h: 18,
        minX: 1455,
        maxX: 1760,
        extendedMinX: 1455,
        extendedMaxX: 2208,
        controlledByCordId: 'cord-8-track',
        speed: 125,
      },
    ],
    pullCords: [
      { id: 'cord-8-track', x: 1445, y: 255, length: 62 },
    ],
    pulleys: [
      {
        id: 'pulley-8-1',
        anchorY: 165,
        travel: 105,
        leftX: 2210,
        leftBaseY: 452,
        rightX: 2425,
        rightBaseY: 458,
        crateW: 110,
        crateH: 20,
      },
    ],
    sprinklers: [
      { id: 'sp-8-1', x: 1840, y: 270, w: 34, h: 210, direction: 'down', period: 3.2, activeDuration: 1.0, phaseOffset: 0.4 },
      { id: 'sp-8-2', x: 3075, y: 415, w: 34, h: 165, direction: 'down', period: 2.0, activeDuration: 1.0, motionSensor: true },
      { id: 'sp-8-3', x: 3325, y: 415, w: 34, h: 165, direction: 'down', period: 2.0, activeDuration: 1.0, motionSensor: true },
    ],
    objects: [
      { id: 'weight-8-0', kind: 'weight', x: 520, y: 386, w: 30, h: 34, weight: 1 },
      { id: 'weight-8-1', kind: 'weight', x: 1395, y: 394, w: 30, h: 34, weight: 1 },
      { id: 'crate-8-final', kind: 'crate', x: 3716, y: 296, w: 46, h: 44, weight: 1.5, breakable: true, immovable: true },
    ],
    carryItems: [
      { id: 'bone-8-1', kind: 'bone', x: 415, y: 394 },
      { id: 'key-8-final', kind: 'key', x: 3190, y: 556, targetGateId: 'gate-8-final' },
    ],
    plates: [
      { id: 'plate-8-1', x: 750, y: 570, w: 80, h: 10, targetGateId: 'gate-8-1' },
      { id: 'plate-8-2', x: 945, y: 570, w: 80, h: 10, targetGateId: 'gate-8-1' },
    ],
    gates: [
      { id: 'gate-8-1', x: 1127, y: 440, w: 24, h: 140, requireAllPlates: true },
      { id: 'gate-8-final', x: 3882, y: 200, w: 24, h: 140, requiresKey: true },
    ],
    yarns: [
      { id: 'y8-1', x: 475, y: 350 },
      { id: 'y8-2', x: 2475, y: 270 },
      { id: 'y8-3', x: 3205, y: 295 },
    ],
    dogs: [
      { id: 'dog-8-1', x: 840, y: 536, patrolMinX: 685, patrolMaxX: 1075 },
    ],
    checkpoints: [
      { x: 1245, y: 580 },
      { x: 2665, y: 315 },
      { x: 3395, y: 580 },
    ],
    hints: [
      { x: 470, y: 310, text: 'Drop the weight on Switch 1 & lure the dog onto Switch 2 with the Bone!' },
      { x: 1470, y: 275, text: 'Pull the chain, then ferry the weight on the Roomba onto the pulley!' },
      { x: 3190, y: 490, text: 'Grab the Golden Key (F), climb the chimney & smash the skylight crate!' },
    ],
  },
];

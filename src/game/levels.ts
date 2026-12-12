import { LevelDef } from './types';

export const LEVELS: LevelDef[] = [
  // =========================================================================
  // LEVEL 1 — Awakening in the Dark (Milestone 1)
  // Teaches movement, jumping, and Echo Pulse to reveal hidden platforms & spikes
  // =========================================================================
  {
    index: 0,
    name: 'Awakening in the Dark',
    subtitle: 'Emit Echo waves to reveal invisible paths and buried hazards',
    isMilestone: true,
    width: 2420,
    height: 760,
    ambientDarkness: 0.92,
    spawn: { x: 115, y: 510 },
    portal: { x: 2255, y: 426 },
    platforms: [
      { id: 'l1_ceil', x: 0, y: 0, w: 2420, h: 70, kind: 'solid', isWall: true },
      { id: 'l1_left', x: 0, y: 0, w: 48, h: 760, kind: 'solid', isWall: true },
      { id: 'l1_right', x: 2372, y: 0, w: 48, h: 760, kind: 'solid', isWall: true },
      { id: 'l1_start', x: 48, y: 560, w: 380, h: 200, kind: 'solid' },
      { id: 'l1_island1', x: 545, y: 540, w: 200, h: 220, kind: 'solid' },
      { id: 'l1_hid1', x: 845, y: 515, w: 145, h: 26, kind: 'hidden' },
      { id: 'l1_hid2', x: 1085, y: 475, w: 150, h: 26, kind: 'hidden' },
      { id: 'l1_mid', x: 1325, y: 480, w: 320, h: 280, kind: 'solid' },
      { id: 'l1_sec1', x: 1350, y: 382, w: 105, h: 22, kind: 'hidden' },
      { id: 'l1_sec2', x: 1510, y: 318, w: 150, h: 22, kind: 'hidden' },
      { id: 'l1_bridge', x: 1735, y: 505, w: 315, h: 255, kind: 'solid' },
      { id: 'l1_hid3', x: 1840, y: 398, w: 110, h: 22, kind: 'hidden' },
      { id: 'l1_end', x: 2125, y: 485, w: 247, h: 275, kind: 'solid' },
      { id: 'l1_pitfloor', x: 428, y: 710, w: 1700, h: 50, kind: 'solid' },
    ],
    spikes: [
      { id: 'l1_sp_pit1', x: 432, y: 692, w: 110, h: 18, direction: 'up', hidden: false },
      { id: 'l1_sp_pit2', x: 750, y: 692, w: 570, h: 18, direction: 'up', hidden: true },
      { id: 'l1_sp_mid', x: 1490, y: 462, w: 62, h: 18, direction: 'up', hidden: true },
      { id: 'l1_sp_br1', x: 1785, y: 487, w: 52, h: 18, direction: 'up', hidden: true },
      { id: 'l1_sp_br2', x: 1935, y: 487, w: 52, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [],
    lasers: [],
    switches: [],
    gates: [],
    shards: [
      { id: 'l1_sh1', x: 1160, y: 430, hidden: true },
      { id: 'l1_sh2', x: 1585, y: 272, hidden: true },
      { id: 'l1_sh3', x: 1895, y: 352, hidden: true },
    ],
    checkpoints: [{ id: 'l1_cp1', x: 1395, y: 480 }],
    hints: [
      { x: 220, y: 455, title: 'Awaken', subtitle: 'Move & Jump across the temple ruins' },
      { x: 645, y: 435, title: 'Echo Pulse', subtitle: 'Tap Echo to reveal hidden ledges and traps' },
    ],
  },

  // =========================================================================
  // LEVEL 2 — Whispering Stones
  // Narrow hidden stepping stones & sequential Echo pulses across dark pits
  // =========================================================================
  {
    index: 1,
    name: 'Whispering Stones',
    subtitle: 'Chain Echo pulses across narrow invisible stepping stones',
    width: 2660,
    height: 760,
    ambientDarkness: 0.94,
    spawn: { x: 110, y: 520 },
    portal: { x: 2495, y: 416 },
    platforms: [
      { id: 'l2b_ceil', x: 0, y: 0, w: 2660, h: 66, kind: 'solid', isWall: true },
      { id: 'l2b_left', x: 0, y: 0, w: 48, h: 760, kind: 'solid', isWall: true },
      { id: 'l2b_right', x: 2612, y: 0, w: 48, h: 760, kind: 'solid', isWall: true },
      { id: 'l2b_start', x: 48, y: 570, w: 280, h: 190, kind: 'solid' },

      // Narrow hidden stepping stones over pit 1
      { id: 'l2b_h1', x: 420, y: 540, w: 94, h: 22, kind: 'hidden' },
      { id: 'l2b_h2', x: 605, y: 500, w: 92, h: 22, kind: 'hidden' },
      { id: 'l2b_h3', x: 785, y: 535, w: 92, h: 22, kind: 'hidden' },

      // Small mid shrine + checkpoint
      { id: 'l2b_mid', x: 965, y: 520, w: 230, h: 240, kind: 'solid' },

      // Longer dual-Echo sequence of narrow elevated stones
      { id: 'l2b_h4', x: 1285, y: 485, w: 90, h: 22, kind: 'hidden' },
      { id: 'l2b_h5', x: 1465, y: 435, w: 92, h: 22, kind: 'hidden' },
      // High bonus hidden alcove for Shard #2
      { id: 'l2b_h_sh2', x: 1445, y: 335, w: 105, h: 20, kind: 'hidden' },
      { id: 'l2b_h6', x: 1655, y: 460, w: 94, h: 22, kind: 'hidden' },
      { id: 'l2b_rest', x: 1835, y: 495, w: 120, h: 265, kind: 'solid' },
      { id: 'l2b_h7', x: 2040, y: 465, w: 92, h: 22, kind: 'hidden' },
      { id: 'l2b_h8', x: 2220, y: 430, w: 92, h: 22, kind: 'hidden' },

      // Final sanctuary
      { id: 'l2b_end', x: 2385, y: 475, w: 227, h: 285, kind: 'solid' },
      { id: 'l2b_pit', x: 328, y: 715, w: 2057, h: 45, kind: 'solid' },
    ],
    spikes: [
      { id: 'l2b_sp1', x: 335, y: 697, w: 625, h: 18, direction: 'up', hidden: true },
      { id: 'l2b_sp2', x: 1200, y: 697, w: 630, h: 18, direction: 'up', hidden: true },
      { id: 'l2b_sp3', x: 1960, y: 697, w: 420, h: 18, direction: 'up', hidden: true },
      { id: 'l2b_sp_mid', x: 1110, y: 502, w: 48, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [],
    lasers: [],
    switches: [],
    gates: [],
    shards: [
      { id: 'l2b_sh1', x: 651, y: 452, hidden: true },
      { id: 'l2b_sh2', x: 1497, y: 288, hidden: true },
      { id: 'l2b_sh3', x: 2266, y: 382, hidden: true },
    ],
    checkpoints: [{ id: 'l2b_cp1', x: 1035, y: 520 }],
    hints: [
      { x: 195, y: 468, title: 'Whispering Stones', subtitle: 'Time a second Echo before the glow fades' },
    ],
  },

  // =========================================================================
  // LEVEL 3 — The Crumbling Path
  // Fragile crumbling floor tiles (0.8s collapse); Echo ahead to plan a sprint
  // =========================================================================
  {
    index: 2,
    name: 'The Crumbling Path',
    subtitle: 'Echo ahead and sprint across ancient stones that shatter underfoot',
    width: 2680,
    height: 760,
    ambientDarkness: 0.92,
    spawn: { x: 110, y: 520 },
    portal: { x: 2510, y: 406 },
    platforms: [
      { id: 'l3b_ceil', x: 0, y: 0, w: 2680, h: 66, kind: 'solid', isWall: true },
      { id: 'l3b_left', x: 0, y: 0, w: 48, h: 760, kind: 'solid', isWall: true },
      { id: 'l3b_right', x: 2632, y: 0, w: 48, h: 760, kind: 'solid', isWall: true },

      { id: 'l3b_start', x: 48, y: 570, w: 290, h: 190, kind: 'solid' },

      // First crumbling bridge run
      { id: 'l3b_c1', x: 405, y: 570, w: 115, h: 24, kind: 'crumbling' },
      { id: 'l3b_c2', x: 585, y: 550, w: 115, h: 24, kind: 'crumbling' },
      { id: 'l3b_c3', x: 765, y: 530, w: 115, h: 24, kind: 'crumbling' },

      // Mid sanctuary + Checkpoint
      { id: 'l3b_mid', x: 960, y: 530, w: 240, h: 230, kind: 'solid' },

      // Crumbling + Hidden stone weave
      { id: 'l3b_c4', x: 1275, y: 515, w: 110, h: 24, kind: 'crumbling' },
      { id: 'l3b_h1', x: 1465, y: 480, w: 115, h: 22, kind: 'hidden' },
      { id: 'l3b_c5', x: 1660, y: 450, w: 110, h: 24, kind: 'crumbling' },
      // High crumbling bonus path for Shard #2
      { id: 'l3b_h_sh2', x: 1475, y: 378, w: 100, h: 20, kind: 'hidden' },

      // Small solid breather pillar
      { id: 'l3b_pillar', x: 1845, y: 495, w: 135, h: 265, kind: 'solid' },

      // Final crumbling sprint
      { id: 'l3b_c6', x: 2045, y: 480, w: 105, h: 24, kind: 'crumbling' },
      { id: 'l3b_c7', x: 2215, y: 465, w: 105, h: 24, kind: 'crumbling' },

      { id: 'l3b_end', x: 2385, y: 465, w: 247, h: 295, kind: 'solid' },
      { id: 'l3b_pit', x: 338, y: 715, w: 2047, h: 45, kind: 'solid' },
    ],
    spikes: [
      { id: 'l3b_sp1', x: 345, y: 697, w: 610, h: 18, direction: 'up', hidden: false },
      { id: 'l3b_sp2', x: 1205, y: 697, w: 635, h: 18, direction: 'up', hidden: true },
      { id: 'l3b_sp3', x: 1985, y: 697, w: 395, h: 18, direction: 'up', hidden: false },
    ],
    boulders: [],
    lasers: [],
    switches: [],
    gates: [],
    shards: [
      { id: 'l3b_sh1', x: 642, y: 472, hidden: false },
      { id: 'l3b_sh2', x: 1525, y: 332, hidden: true },
      { id: 'l3b_sh3', x: 2180, y: 390, hidden: false },
    ],
    checkpoints: [{ id: 'l3b_cp1', x: 1065, y: 530 }],
    hints: [
      { x: 200, y: 465, title: 'Crumbling Path', subtitle: 'Cracked stones shatter shortly after impact — keep moving' },
    ],
  },

  // =========================================================================
  // LEVEL 4 — Suspended in Gold (Milestone 2)
  // Introduces fast-moving platforms and dragging/releasing the Amber Orb
  // =========================================================================
  {
    index: 3,
    name: 'Suspended in Gold',
    subtitle: 'Drag and release the Amber Orb to freeze moving stones in time',
    isMilestone: true,
    width: 2560,
    height: 780,
    ambientDarkness: 0.9,
    spawn: { x: 115, y: 510 },
    portal: { x: 2415, y: 332 },
    platforms: [
      { id: 'l4m_ceil', x: 0, y: 0, w: 2560, h: 64, kind: 'solid', isWall: true },
      { id: 'l4m_left', x: 0, y: 0, w: 48, h: 780, kind: 'solid', isWall: true },
      { id: 'l4m_right', x: 2512, y: 0, w: 48, h: 780, kind: 'solid', isWall: true },
      { id: 'l4m_start', x: 48, y: 560, w: 320, h: 220, kind: 'solid' },
      {
        id: 'l4m_mov1',
        x: 410,
        y: 545,
        w: 130,
        h: 24,
        kind: 'moving',
        endX: 700,
        endY: 545,
        speed: 0.62,
        phaseOffset: 0,
      },
      { id: 'l4m_mid1', x: 865, y: 545, w: 235, h: 235, kind: 'solid' },
      {
        id: 'l4m_mov2',
        x: 1175,
        y: 585,
        w: 125,
        h: 24,
        kind: 'moving',
        endX: 1175,
        endY: 320,
        speed: 0.54,
        phaseOffset: 0.2,
      },
      { id: 'l4m_overhang', x: 1140, y: 64, w: 195, h: 140, kind: 'solid', isWall: true },
      { id: 'l4m_sec_ledge', x: 1005, y: 300, w: 110, h: 22, kind: 'hidden' },
      { id: 'l4m_mid2', x: 1380, y: 425, w: 255, h: 355, kind: 'solid' },
      {
        id: 'l4m_mov3',
        x: 1680,
        y: 430,
        w: 120,
        h: 24,
        kind: 'moving',
        endX: 1875,
        endY: 430,
        speed: 0.68,
        phaseOffset: 0.4,
      },
      {
        id: 'l4m_mov4',
        x: 2045,
        y: 515,
        w: 120,
        h: 24,
        kind: 'moving',
        endX: 2045,
        endY: 325,
        speed: 0.62,
        phaseOffset: 0.1,
      },
      { id: 'l4m_end', x: 2255, y: 390, w: 257, h: 390, kind: 'solid' },
    ],
    spikes: [
      { id: 'l4m_sp_ceil', x: 1155, y: 204, w: 165, h: 20, direction: 'down', hidden: false },
      { id: 'l4m_sp_mid2', x: 1515, y: 407, w: 50, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [],
    lasers: [],
    switches: [],
    gates: [],
    shards: [
      { id: 'l4m_sh1', x: 620, y: 458, hidden: false },
      { id: 'l4m_sh2', x: 1060, y: 254, hidden: true },
      { id: 'l4m_sh3', x: 2105, y: 248, hidden: false },
    ],
    checkpoints: [
      { id: 'l4m_cp1', x: 960, y: 545 },
      { id: 'l4m_cp2', x: 1455, y: 425 },
    ],
    hints: [
      { x: 215, y: 450, title: 'Amber Stasis', subtitle: 'Drag Amber button to aim · Release to freeze' },
      { x: 980, y: 440, title: 'Recall Orb', subtitle: 'Tap Amber again to pull it back' },
    ],
  },

  // =========================================================================
  // LEVEL 5 — Twin Pendulums
  // Opposite-phase moving platforms requiring mid-crossing recalls
  // =========================================================================
  {
    index: 4,
    name: 'Twin Pendulums',
    subtitle: 'Freeze one swinging stone, recall mid-air, and catch its twin',
    width: 2660,
    height: 780,
    ambientDarkness: 0.91,
    spawn: { x: 110, y: 510 },
    portal: { x: 2495, y: 342 },
    platforms: [
      { id: 'l5b_ceil', x: 0, y: 0, w: 2660, h: 64, kind: 'solid', isWall: true },
      { id: 'l5b_left', x: 0, y: 0, w: 48, h: 780, kind: 'solid', isWall: true },
      { id: 'l5b_right', x: 2612, y: 0, w: 48, h: 780, kind: 'solid', isWall: true },
      { id: 'l5b_start', x: 48, y: 560, w: 290, h: 220, kind: 'solid' },

      // Pair 1: Horizontal opposite-phase pendulums
      {
        id: 'l5b_m1',
        x: 400,
        y: 540,
        w: 120,
        h: 24,
        kind: 'moving',
        endX: 600,
        endY: 540,
        speed: 0.56,
        phaseOffset: 0,
      },
      {
        id: 'l5b_m2',
        x: 745,
        y: 495,
        w: 120,
        h: 24,
        kind: 'moving',
        endX: 945,
        endY: 495,
        speed: 0.56,
        phaseOffset: 0.5,
      },

      // Mid sanctuary + Checkpoint
      { id: 'l5b_mid', x: 1115, y: 495, w: 230, h: 285, kind: 'solid' },

      // Pair 2: Vertical opposite-phase pendulums
      {
        id: 'l5b_m3',
        x: 1425,
        y: 565,
        w: 120,
        h: 24,
        kind: 'moving',
        endX: 1425,
        endY: 365,
        speed: 0.52,
        phaseOffset: 0,
      },
      {
        id: 'l5b_m4',
        x: 1650,
        y: 350,
        w: 120,
        h: 24,
        kind: 'moving',
        endX: 1650,
        endY: 550,
        speed: 0.52,
        phaseOffset: 0,
      },

      // Small mid perch with hidden top shard alcove
      { id: 'l5b_perch', x: 1855, y: 455, w: 125, h: 325, kind: 'solid' },

      // Pair 3: Diagonal-style horizontal + vertical leap to portal
      {
        id: 'l5b_m5',
        x: 2045,
        y: 445,
        w: 125,
        h: 24,
        kind: 'moving',
        endX: 2215,
        endY: 375,
        speed: 0.58,
        phaseOffset: 0.25,
      },

      { id: 'l5b_end', x: 2365, y: 400, w: 247, h: 380, kind: 'solid' },
    ],
    spikes: [
      { id: 'l5b_sp_mid', x: 1260, y: 477, w: 46, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [],
    lasers: [],
    switches: [],
    gates: [],
    shards: [
      { id: 'l5b_sh1', x: 705, y: 425, hidden: false },
      { id: 'l5b_sh2', x: 1598, y: 290, hidden: false },
      { id: 'l5b_sh3', x: 2190, y: 300, hidden: false },
    ],
    checkpoints: [{ id: 'l5b_cp1', x: 1185, y: 495 }],
    hints: [
      { x: 195, y: 455, title: 'Twin Pendulums', subtitle: 'Freeze the first stone, cross, then recall for the next' },
    ],
  },

  // =========================================================================
  // LEVEL 6 — Frozen Fragility
  // Combines crumbling blocks with moving platforms — freeze crumbling stones to wait safely
  // =========================================================================
  {
    index: 5,
    name: 'Frozen Fragility',
    subtitle: 'Hold crumbling stones intact inside Amber Stasis while moving lifts align',
    width: 2680,
    height: 780,
    ambientDarkness: 0.91,
    spawn: { x: 110, y: 520 },
    portal: { x: 2515, y: 342 },
    platforms: [
      { id: 'l6b_ceil', x: 0, y: 0, w: 2680, h: 64, kind: 'solid', isWall: true },
      { id: 'l6b_left', x: 0, y: 0, w: 48, h: 780, kind: 'solid', isWall: true },
      { id: 'l6b_right', x: 2632, y: 0, w: 48, h: 780, kind: 'solid', isWall: true },
      { id: 'l6b_start', x: 48, y: 570, w: 280, h: 210, kind: 'solid' },

      // Crumbling waiting pad + slow-wide moving shuttle
      { id: 'l6b_c1', x: 420, y: 550, w: 120, h: 24, kind: 'crumbling' },
      {
        id: 'l6b_m1',
        x: 615,
        y: 530,
        w: 125,
        h: 24,
        kind: 'moving',
        endX: 900,
        endY: 530,
        speed: 0.42,
        phaseOffset: 0.5,
      },

      // Mid sanctuary + Checkpoint
      { id: 'l6b_mid', x: 1085, y: 520, w: 225, h: 260, kind: 'solid' },

      // Crumbling island feeding into vertical lift
      { id: 'l6b_c2', x: 1390, y: 500, w: 120, h: 24, kind: 'crumbling' },
      {
        id: 'l6b_m2',
        x: 1595,
        y: 560,
        w: 125,
        h: 24,
        kind: 'moving',
        endX: 1595,
        endY: 340,
        speed: 0.48,
        phaseOffset: 0.3,
      },
      // Hidden bonus crumbling ledge for Shard #2
      { id: 'l6b_c_sh2', x: 1395, y: 340, w: 110, h: 22, kind: 'crumbling' },

      // Upper mid stone
      { id: 'l6b_mid2', x: 1805, y: 400, w: 170, h: 380, kind: 'solid' },

      // Final crumbling + moving bridge
      { id: 'l6b_c3', x: 2050, y: 400, w: 115, h: 24, kind: 'crumbling' },
      {
        id: 'l6b_m3',
        x: 2225,
        y: 440,
        w: 115,
        h: 24,
        kind: 'moving',
        endX: 2225,
        endY: 340,
        speed: 0.56,
        phaseOffset: 0.1,
      },

      { id: 'l6b_end', x: 2390, y: 400, w: 242, h: 380, kind: 'solid' },
    ],
    spikes: [
      { id: 'l6b_sp1', x: 1895, y: 382, w: 48, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [],
    lasers: [],
    switches: [],
    gates: [],
    shards: [
      { id: 'l6b_sh1', x: 820, y: 445, hidden: false },
      { id: 'l6b_sh2', x: 1450, y: 292, hidden: false },
      { id: 'l6b_sh3', x: 2280, y: 270, hidden: false },
    ],
    checkpoints: [
      { id: 'l6b_cp1', x: 1175, y: 520 },
      { id: 'l6b_cp2', x: 1850, y: 400 },
    ],
    hints: [
      { x: 200, y: 468, title: 'Frozen Fragility', subtitle: 'Amber Stasis keeps crumbling stones from shattering' },
    ],
  },

  // =========================================================================
  // LEVEL 7 — Falling Sky (Milestone 3)
  // Triggered falling ceiling boulders & crumbling bridges; freeze mid-air to climb
  // =========================================================================
  {
    index: 6,
    name: 'Falling Sky',
    subtitle: 'Spot ceiling triggers with Echo and freeze falling monoliths mid-air',
    isMilestone: true,
    width: 2620,
    height: 820,
    ambientDarkness: 0.92,
    spawn: { x: 110, y: 550 },
    portal: { x: 2445, y: 262 },
    platforms: [
      { id: 'l7m_ceil', x: 0, y: 0, w: 2620, h: 64, kind: 'solid', isWall: true },
      { id: 'l7m_left', x: 0, y: 0, w: 48, h: 820, kind: 'solid', isWall: true },
      { id: 'l7m_right', x: 2572, y: 0, w: 48, h: 820, kind: 'solid', isWall: true },
      { id: 'l7m_start', x: 48, y: 600, w: 295, h: 220, kind: 'solid' },
      { id: 'l7m_isl1', x: 430, y: 600, w: 145, h: 220, kind: 'solid' },
      { id: 'l7m_alc1', x: 615, y: 365, w: 115, h: 22, kind: 'hidden' },
      { id: 'l7m_mid1', x: 785, y: 500, w: 295, h: 320, kind: 'solid' },
      { id: 'l7m_crum1', x: 1140, y: 500, w: 115, h: 24, kind: 'crumbling' },
      { id: 'l7m_crum2', x: 1315, y: 480, w: 115, h: 24, kind: 'crumbling' },
      { id: 'l7m_mid2', x: 1495, y: 500, w: 265, h: 320, kind: 'solid' },
      { id: 'l7m_perch', x: 1935, y: 410, w: 100, h: 22, kind: 'hidden' },
      { id: 'l7m_end', x: 2195, y: 320, w: 377, h: 500, kind: 'solid' },
      { id: 'l7m_pit', x: 343, y: 740, w: 1852, h: 80, kind: 'solid' },
    ],
    spikes: [
      { id: 'l7m_sp1', x: 348, y: 722, w: 80, h: 18, direction: 'up', hidden: false },
      { id: 'l7m_sp2', x: 580, y: 722, w: 200, h: 18, direction: 'up', hidden: false },
      { id: 'l7m_sp3', x: 1085, y: 722, w: 405, h: 18, direction: 'up', hidden: true },
      { id: 'l7m_sp4', x: 1765, y: 722, w: 425, h: 18, direction: 'up', hidden: false },
    ],
    boulders: [
      {
        id: 'l7m_b1',
        x: 635,
        y: 170,
        w: 88,
        h: 64,
        triggerX: 465,
        triggerY: 460,
        triggerW: 190,
        triggerH: 150,
        hidden: true,
      },
      {
        id: 'l7m_b2',
        x: 1328,
        y: 165,
        w: 84,
        h: 64,
        triggerX: 1145,
        triggerY: 360,
        triggerW: 210,
        triggerH: 160,
        hidden: true,
      },
      {
        id: 'l7m_b3',
        x: 1810,
        y: 145,
        w: 90,
        h: 64,
        triggerX: 1680,
        triggerY: 360,
        triggerW: 190,
        triggerH: 160,
        hidden: true,
      },
      {
        id: 'l7m_b4',
        x: 2060,
        y: 120,
        w: 90,
        h: 64,
        triggerX: 1930,
        triggerY: 260,
        triggerW: 190,
        triggerH: 180,
        hidden: true,
      },
    ],
    lasers: [],
    switches: [],
    gates: [],
    shards: [
      { id: 'l7m_sh1', x: 672, y: 318, hidden: true },
      { id: 'l7m_sh2', x: 1280, y: 392, hidden: false },
      { id: 'l7m_sh3', x: 1985, y: 302, hidden: true },
    ],
    checkpoints: [
      { id: 'l7m_cp1', x: 925, y: 500 },
      { id: 'l7m_cp2', x: 1615, y: 500 },
    ],
    hints: [
      { x: 195, y: 495, title: 'Falling Sky', subtitle: 'Trigger boulders, then freeze them mid-fall as platforms' },
    ],
  },

  // =========================================================================
  // LEVEL 8 — Cascade Cavern
  // Staggered falling stalactites/boulders over a wide chasm; freeze, stand, recall & chain
  // =========================================================================
  {
    index: 7,
    name: 'Cascade Cavern',
    subtitle: 'Chain mid-air freezes across staggered falling stone cascades',
    width: 2640,
    height: 820,
    ambientDarkness: 0.92,
    spawn: { x: 110, y: 520 },
    portal: { x: 2475, y: 392 },
    platforms: [
      { id: 'l8b_ceil', x: 0, y: 0, w: 2640, h: 64, kind: 'solid', isWall: true },
      { id: 'l8b_left', x: 0, y: 0, w: 48, h: 820, kind: 'solid', isWall: true },
      { id: 'l8b_right', x: 2592, y: 0, w: 48, h: 820, kind: 'solid', isWall: true },
      { id: 'l8b_start', x: 48, y: 570, w: 280, h: 250, kind: 'solid' },

      // Small mid-chasm crumbling perch between Cascade 1 and Cascade 2
      { id: 'l8b_c1', x: 600, y: 550, w: 96, h: 22, kind: 'crumbling' },

      // Mid Sanctuary + Checkpoint
      { id: 'l8b_mid', x: 950, y: 530, w: 250, h: 290, kind: 'solid' },

      // Wide Chasm 2 with 3 staggered falling boulders + small hidden recall stones
      { id: 'l8b_h1', x: 1445, y: 510, w: 86, h: 20, kind: 'hidden' },
      { id: 'l8b_h2', x: 1775, y: 485, w: 86, h: 20, kind: 'hidden' },
      // High bonus hidden alcove for Shard #2
      { id: 'l8b_h_sh2', x: 1600, y: 335, w: 100, h: 20, kind: 'hidden' },

      // Final Sanctuary
      { id: 'l8b_end', x: 2325, y: 450, w: 267, h: 370, kind: 'solid' },
      { id: 'l8b_pit', x: 328, y: 745, w: 2000, h: 75, kind: 'solid' },
    ],
    spikes: [
      { id: 'l8b_sp1', x: 335, y: 727, w: 610, h: 18, direction: 'up', hidden: false },
      { id: 'l8b_sp2', x: 1205, y: 727, w: 1115, h: 18, direction: 'up', hidden: false },
    ],
    boulders: [
      // Cascade 1A
      {
        id: 'l8b_b1',
        x: 420,
        y: 170,
        w: 92,
        h: 64,
        triggerX: 260,
        triggerY: 430,
        triggerW: 200,
        triggerH: 160,
        hidden: false,
      },
      // Cascade 1B
      {
        id: 'l8b_b2',
        x: 775,
        y: 165,
        w: 92,
        h: 64,
        triggerX: 590,
        triggerY: 410,
        triggerW: 220,
        triggerH: 165,
        hidden: true,
      },
      // Cascade 2A
      {
        id: 'l8b_b3',
        x: 1280,
        y: 150,
        w: 92,
        h: 64,
        triggerX: 1115,
        triggerY: 390,
        triggerW: 220,
        triggerH: 165,
        hidden: false,
      },
      // Cascade 2B
      {
        id: 'l8b_b4',
        x: 1605,
        y: 145,
        w: 92,
        h: 64,
        triggerX: 1435,
        triggerY: 360,
        triggerW: 220,
        triggerH: 175,
        hidden: true,
      },
      // Cascade 2C
      {
        id: 'l8b_b5',
        x: 1945,
        y: 145,
        w: 92,
        h: 64,
        triggerX: 1765,
        triggerY: 340,
        triggerW: 220,
        triggerH: 175,
        hidden: false,
      },
      // Cascade 2D (final hop to sanctuary)
      {
        id: 'l8b_b6',
        x: 2150,
        y: 145,
        w: 92,
        h: 64,
        triggerX: 1935,
        triggerY: 330,
        triggerW: 260,
        triggerH: 185,
        hidden: true,
      },
    ],
    lasers: [],
    switches: [],
    gates: [],
    shards: [
      { id: 'l8b_sh1', x: 648, y: 465, hidden: false },
      { id: 'l8b_sh2', x: 1650, y: 288, hidden: true },
      { id: 'l8b_sh3', x: 2095, y: 372, hidden: false },
    ],
    checkpoints: [{ id: 'l8b_cp1', x: 1065, y: 530 }],
    hints: [
      { x: 190, y: 468, title: 'Cascade Cavern', subtitle: 'Freeze each falling monolith in sequence to cross' },
    ],
  },

  // =========================================================================
  // LEVEL 9 — Shield of Amber
  // Horizontal corridor swept by periodic wall-turret energy darts;
  // trigger & freeze falling boulders mid-air to physically shield against darts!
  // =========================================================================
  {
    index: 8,
    name: 'Shield of Amber',
    subtitle: 'Freeze falling boulders in the path of turret darts to create cover',
    width: 2640,
    height: 780,
    ambientDarkness: 0.9,
    spawn: { x: 110, y: 530 },
    portal: { x: 2475, y: 422 },
    platforms: [
      { id: 'l9b_ceil', x: 0, y: 0, w: 2640, h: 64, kind: 'solid', isWall: true },
      { id: 'l9b_left', x: 0, y: 0, w: 48, h: 780, kind: 'solid', isWall: true },
      { id: 'l9b_right', x: 2592, y: 0, w: 48, h: 780, kind: 'solid', isWall: true },

      // Corridor 1 floor (safe shelter alcove at start)
      { id: 'l9b_floor1', x: 48, y: 580, w: 1080, h: 200, kind: 'solid' },
      // Elevated wall mount for Turret 1 (player hops up onto this ledge after shielding!)
      { id: 'l9b_mount1', x: 1128, y: 500, w: 280, h: 280, kind: 'solid' },

      // Corridor 2 floor (turret + spike pit + dual boulder shield)
      { id: 'l9b_floor2', x: 1408, y: 580, w: 860, h: 200, kind: 'solid' },
      // Hidden overhead platform in Corridor 2 for Shard #2
      { id: 'l9b_h_sh2', x: 1715, y: 390, w: 120, h: 22, kind: 'hidden' },

      // Final sanctuary ledge above Turret 2
      { id: 'l9b_end', x: 2268, y: 480, w: 324, h: 300, kind: 'solid' },
    ],
    spikes: [
      { id: 'l9b_sp1', x: 525, y: 562, w: 58, h: 18, direction: 'up', hidden: true },
      { id: 'l9b_sp2', x: 1625, y: 562, w: 62, h: 18, direction: 'up', hidden: true },
      { id: 'l9b_sp3', x: 1970, y: 562, w: 58, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [
      // Corridor 1 shielding boulder: freeze mid-air around y=500..540 to block Turret 1 darts!
      {
        id: 'l9b_b1',
        x: 780,
        y: 165,
        w: 84,
        h: 74,
        triggerX: 440,
        triggerY: 430,
        triggerW: 360,
        triggerH: 160,
        hidden: false,
      },
      // Corridor 2 shielding boulder
      {
        id: 'l9b_b2',
        x: 1815,
        y: 165,
        w: 86,
        h: 76,
        triggerX: 1490,
        triggerY: 430,
        triggerW: 360,
        triggerH: 160,
        hidden: false,
      },
    ],
    lasers: [],
    turrets: [
      // Turret 1 fires periodic crimson energy darts straight left across Corridor 1
      {
        id: 'l9b_t1',
        x: 1126,
        y: 544,
        dirX: -1,
        dirY: 0,
        fireInterval: 1.45,
        projectileSpeed: 420,
        initialDelay: 0.6,
      },
      // Turret 2 fires faster darts across Corridor 2
      {
        id: 'l9b_t2',
        x: 2266,
        y: 540,
        dirX: -1,
        dirY: 0,
        fireInterval: 1.2,
        projectileSpeed: 465,
        initialDelay: 0.4,
      },
    ],
    switches: [],
    gates: [],
    shards: [
      { id: 'l9b_sh1', x: 822, y: 420, hidden: false },
      { id: 'l9b_sh2', x: 1775, y: 342, hidden: true },
      { id: 'l9b_sh3', x: 2150, y: 440, hidden: false },
    ],
    checkpoints: [{ id: 'l9b_cp1', x: 1245, y: 500 }],
    hints: [
      { x: 230, y: 475, title: 'Shield of Amber', subtitle: 'Freeze the falling monolith mid-air to block turret darts' },
    ],
  },

  // =========================================================================
  // LEVEL 10 — Blind Leap (Milestone 4)
  // Pitch-black vertical ascent with invisible platforms & sweeping lasers
  // =========================================================================
  {
    index: 9,
    name: 'Blind Leap',
    subtitle: 'Ascend through total darkness while freezing sweeping beams',
    isMilestone: true,
    width: 1460,
    height: 1540,
    ambientDarkness: 0.96,
    spawn: { x: 255, y: 1330 },
    portal: { x: 1200, y: 282 },
    platforms: [
      { id: 'l10m_ceil', x: 0, y: 0, w: 1460, h: 64, kind: 'solid', isWall: true },
      { id: 'l10m_left', x: 0, y: 0, w: 130, h: 1540, kind: 'solid', isWall: true },
      { id: 'l10m_right', x: 1330, y: 0, w: 130, h: 1540, kind: 'solid', isWall: true },
      { id: 'l10m_floor', x: 130, y: 1460, w: 1200, h: 80, kind: 'solid' },
      { id: 'l10m_start', x: 130, y: 1380, w: 390, h: 80, kind: 'solid' },
      { id: 'l10m_h1', x: 585, y: 1295, w: 165, h: 24, kind: 'hidden' },
      { id: 'l10m_h2', x: 375, y: 1205, w: 165, h: 24, kind: 'hidden' },
      { id: 'l10m_h3', x: 605, y: 1115, w: 180, h: 24, kind: 'hidden' },
      { id: 'l10m_h_sh1', x: 870, y: 1100, w: 125, h: 22, kind: 'hidden' },
      { id: 'l10m_mount1', x: 130, y: 995, w: 72, h: 52, kind: 'solid', isWall: true },
      { id: 'l10m_h4', x: 455, y: 1020, w: 165, h: 24, kind: 'hidden' },
      { id: 'l10m_mid', x: 130, y: 925, w: 295, h: 36, kind: 'solid' },
      { id: 'l10m_h5', x: 500, y: 840, w: 165, h: 24, kind: 'hidden' },
      {
        id: 'l10m_mov1',
        x: 725,
        y: 750,
        w: 130,
        h: 24,
        kind: 'moving',
        endX: 950,
        endY: 750,
        speed: 0.48,
        phaseOffset: 0,
      },
      { id: 'l10m_mount2', x: 1255, y: 660, w: 75, h: 52, kind: 'solid', isWall: true },
      { id: 'l10m_h6', x: 605, y: 655, w: 165, h: 24, kind: 'hidden' },
      { id: 'l10m_h7', x: 365, y: 565, w: 170, h: 24, kind: 'hidden' },
      { id: 'l10m_crum1', x: 605, y: 475, w: 150, h: 24, kind: 'crumbling' },
      { id: 'l10m_mount3', x: 130, y: 395, w: 72, h: 52, kind: 'solid', isWall: true },
      { id: 'l10m_h8', x: 825, y: 392, w: 155, h: 24, kind: 'hidden' },
      { id: 'l10m_h_sh3', x: 580, y: 315, w: 125, h: 22, kind: 'hidden' },
      { id: 'l10m_end', x: 1035, y: 340, w: 295, h: 46, kind: 'solid' },
    ],
    spikes: [
      { id: 'l10m_sp_bot', x: 525, y: 1442, w: 800, h: 18, direction: 'up', hidden: true },
      { id: 'l10m_sp_h7', x: 375, y: 547, w: 42, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [],
    lasers: [
      {
        id: 'l10m_las1',
        x: 202,
        y: 1020,
        minAngle: -0.26,
        maxAngle: 0.38,
        speed: 1.05,
        phaseOffset: 0,
        maxLength: 1060,
      },
      {
        id: 'l10m_las2',
        x: 1255,
        y: 686,
        minAngle: Math.PI - 0.28,
        maxAngle: Math.PI + 0.26,
        speed: 1.15,
        phaseOffset: 1.2,
        maxLength: 1080,
      },
      {
        id: 'l10m_las3',
        x: 202,
        y: 420,
        minAngle: -0.28,
        maxAngle: 0.22,
        speed: 1.25,
        phaseOffset: 0.6,
        maxLength: 1080,
      },
    ],
    switches: [],
    gates: [],
    shards: [
      { id: 'l10m_sh1', x: 932, y: 1054, hidden: true },
      { id: 'l10m_sh2', x: 472, y: 518, hidden: true },
      { id: 'l10m_sh3', x: 642, y: 268, hidden: true },
    ],
    checkpoints: [{ id: 'l10m_cp1', x: 265, y: 925 }],
    hints: [
      { x: 320, y: 1270, title: 'Blind Leap', subtitle: 'Echo reveals your climb · Amber freezes lasers' },
    ],
  },

  // =========================================================================
  // LEVEL 11 — Prism Shaft
  // Vertical climb combining alternating invisible Echo platforms, a sweeping laser,
  // and a moving vertical lift that must be frozen at the exact height for an upper alcove
  // =========================================================================
  {
    index: 10,
    name: 'Prism Shaft',
    subtitle: 'Climb invisible steps and lock the vertical lift at the precise alcove height',
    width: 1480,
    height: 1520,
    ambientDarkness: 0.95,
    spawn: { x: 240, y: 1320 },
    portal: { x: 1185, y: 262 },
    platforms: [
      { id: 'l11b_ceil', x: 0, y: 0, w: 1480, h: 64, kind: 'solid', isWall: true },
      { id: 'l11b_left', x: 0, y: 0, w: 120, h: 1520, kind: 'solid', isWall: true },
      { id: 'l11b_right', x: 1360, y: 0, w: 120, h: 1520, kind: 'solid', isWall: true },
      { id: 'l11b_floor', x: 120, y: 1445, w: 1240, h: 75, kind: 'solid' },
      { id: 'l11b_start', x: 120, y: 1370, w: 340, h: 75, kind: 'solid' },

      // Lower alternating Echo platforms
      { id: 'l11b_h1', x: 525, y: 1285, w: 140, h: 22, kind: 'hidden' },
      { id: 'l11b_h2', x: 755, y: 1195, w: 145, h: 22, kind: 'hidden' },
      { id: 'l11b_h3', x: 505, y: 1100, w: 145, h: 22, kind: 'hidden' },

      // Mid sanctuary ledge + Checkpoint
      { id: 'l11b_mid', x: 120, y: 1005, w: 310, h: 36, kind: 'solid' },

      // Vertical lift #1 rising through a sweeping laser shaft
      {
        id: 'l11b_lift1',
        x: 525,
        y: 1020,
        w: 130,
        h: 24,
        kind: 'moving',
        endX: 525,
        endY: 660,
        speed: 0.44,
        phaseOffset: 0,
      },
      // Left upper alcove reachable by freezing lift1 near y=710 (holds Shard #2!)
      { id: 'l11b_alcove1', x: 245, y: 690, w: 185, h: 24, kind: 'hidden' },
      // Right landing halfway up
      { id: 'l11b_mid2', x: 755, y: 725, w: 230, h: 32, kind: 'solid' },
      { id: 'l11b_mount1', x: 1288, y: 800, w: 72, h: 50, kind: 'solid', isWall: true },

      // Upper invisible climb + Vertical Lift #2 to the Summit Alcove
      { id: 'l11b_h4', x: 1045, y: 635, w: 140, h: 22, kind: 'hidden' },
      { id: 'l11b_h5', x: 800, y: 545, w: 145, h: 22, kind: 'hidden' },
      {
        id: 'l11b_lift2',
        x: 545,
        y: 590,
        w: 130,
        h: 24,
        kind: 'moving',
        endX: 545,
        endY: 310,
        speed: 0.54,
        phaseOffset: 0.25,
      },
      { id: 'l11b_mount2', x: 120, y: 400, w: 72, h: 50, kind: 'solid', isWall: true },
      { id: 'l11b_h6', x: 765, y: 345, w: 155, h: 22, kind: 'hidden' },

      // Summit Portal Alcove
      { id: 'l11b_end', x: 1015, y: 320, w: 345, h: 42, kind: 'solid' },
    ],
    spikes: [
      { id: 'l11b_sp_bot', x: 465, y: 1427, w: 890, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [],
    lasers: [
      {
        id: 'l11b_las1',
        x: 1288,
        y: 825,
        minAngle: Math.PI - 0.26,
        maxAngle: Math.PI + 0.28,
        speed: 1.15,
        phaseOffset: 0.4,
        maxLength: 1120,
      },
      {
        id: 'l11b_las2',
        x: 192,
        y: 425,
        minAngle: -0.25,
        maxAngle: 0.25,
        speed: 1.25,
        phaseOffset: 0.9,
        maxLength: 1120,
      },
    ],
    switches: [],
    gates: [],
    shards: [
      { id: 'l11b_sh1', x: 828, y: 1148, hidden: true },
      { id: 'l11b_sh2', x: 335, y: 642, hidden: true },
      { id: 'l11b_sh3', x: 842, y: 298, hidden: true },
    ],
    checkpoints: [
      { id: 'l11b_cp1', x: 255, y: 1005 },
      { id: 'l11b_cp2', x: 870, y: 725 },
    ],
    hints: [
      { x: 285, y: 1265, title: 'Prism Shaft', subtitle: 'Freeze vertical lifts at the exact alcove height' },
    ],
  },

  // =========================================================================
  // LEVEL 12 — Temporal Switchback
  // High wall hidden rune switch opening a timed gate (freeze gate mechanism!)
  // + floor pressure plate weighed down by a falling block (or freeze gate!)
  // =========================================================================
  {
    index: 11,
    name: 'Temporal Switchback',
    subtitle: 'Freeze timed gates open or pin floor pressure plates with falling stone',
    width: 2740,
    height: 820,
    ambientDarkness: 0.92,
    spawn: { x: 110, y: 550 },
    portal: { x: 2570, y: 462 },
    platforms: [
      { id: 'l12b_ceil', x: 0, y: 0, w: 2740, h: 64, kind: 'solid', isWall: true },
      { id: 'l12b_left', x: 0, y: 0, w: 48, h: 820, kind: 'solid', isWall: true },
      { id: 'l12b_right', x: 2692, y: 0, w: 48, h: 820, kind: 'solid', isWall: true },

      // CHAMBER 1: High wall Rune Switch + Timed Gate #1
      { id: 'l12b_f1', x: 48, y: 600, w: 1260, h: 220, kind: 'solid' },
      { id: 'l12b_arch1', x: 1145, y: 64, w: 48, h: 376, kind: 'solid', isWall: true },
      // Hidden ledges climbing up-left to reach the high wall rune switch
      { id: 'l12b_h1', x: 420, y: 505, w: 125, h: 22, kind: 'hidden' },
      { id: 'l12b_h2', x: 240, y: 412, w: 135, h: 22, kind: 'hidden' },
      { id: 'l12b_h3', x: 455, y: 325, w: 145, h: 22, kind: 'hidden' },
      // Mid ceiling divider pillar
      { id: 'l12b_h_mid', x: 745, y: 420, w: 145, h: 22, kind: 'hidden' },

      // CHAMBER 2: Floor Pressure Plate + Falling Block + Gate #2
      { id: 'l12b_f2', x: 1308, y: 600, w: 960, h: 220, kind: 'solid' },
      { id: 'l12b_arch2', x: 2150, y: 64, w: 48, h: 376, kind: 'solid', isWall: true },
      // Elevated hidden bonus ledge for Shard #3
      { id: 'l12b_h4', x: 1850, y: 405, w: 125, h: 22, kind: 'hidden' },

      // Final Sanctuary beyond Gate #2
      { id: 'l12b_end', x: 2268, y: 520, w: 424, h: 300, kind: 'solid' },
    ],
    spikes: [
      { id: 'l12b_sp1', x: 640, y: 582, w: 62, h: 18, direction: 'up', hidden: true },
      { id: 'l12b_sp2', x: 920, y: 582, w: 62, h: 18, direction: 'up', hidden: true },
      { id: 'l12b_sp3', x: 1940, y: 582, w: 60, h: 18, direction: 'up', hidden: true },
    ],
    boulders: [
      // Falling monolith above Floor Pressure Plate #1!
      // Drops right onto the plate (rests solidly on it!) OR can be frozen pressing the plate!
      {
        id: 'l12b_b1',
        x: 1645,
        y: 160,
        w: 88,
        h: 68,
        triggerX: 1525,
        triggerY: 450,
        triggerW: 245,
        triggerH: 155,
        hidden: false,
        canRestOnPlate: true,
      },
    ],
    lasers: [],
    switches: [
      // High hidden wall switch opens Timed Gate #1 for 3.8s — freeze the gate mechanism or dash fast!
      {
        id: 'l12b_sw1',
        x: 530,
        y: 268,
        radius: 22,
        gateId: 'l12b_gate1',
        hidden: true,
        timedDuration: 4.0,
      },
    ],
    pressurePlates: [
      // Floor pressure plate opens Gate #2 while weighed down by player or resting/frozen boulder
      {
        id: 'l12b_plate1',
        x: 1630,
        y: 590,
        w: 118,
        h: 12,
        gateId: 'l12b_gate2',
        hidden: false,
      },
    ],
    gates: [
      { id: 'l12b_gate1', x: 1151, y: 440, w: 36, h: 160, openOffsetY: -155, timedDuration: 4.0 },
      { id: 'l12b_gate2', x: 2156, y: 440, w: 36, h: 160, openOffsetY: -155 },
    ],
    shards: [
      { id: 'l12b_sh1', x: 295, y: 365, hidden: true },
      { id: 'l12b_sh2', x: 818, y: 372, hidden: true },
      { id: 'l12b_sh3', x: 1912, y: 358, hidden: true },
    ],
    checkpoints: [{ id: 'l12b_cp1', x: 1385, y: 600 }],
    hints: [
      { x: 225, y: 495, title: 'Temporal Switchback', subtitle: 'Echo the high rune · Freeze the timed gate to keep it open' },
      { x: 1515, y: 490, title: 'Weight of Stone', subtitle: 'Trigger the block onto the floor plate or freeze the gate' },
    ],
  },

  // =========================================================================
  // LEVEL 13 — The Temple Heart (Milestone 5)
  // Ultimate finale combining hidden rune switches, boulder laser-shielding,
  // and chained mid-air orb recalls across moving platforms
  // =========================================================================
  {
    index: 12,
    name: 'The Temple Heart',
    subtitle: 'Unlock hidden runes, shield beams with frozen stone, and chain recalls',
    isMilestone: true,
    width: 2980,
    height: 860,
    ambientDarkness: 0.93,
    spawn: { x: 115, y: 570 },
    portal: { x: 2835, y: 312 },
    platforms: [
      { id: 'l13m_ceil', x: 0, y: 0, w: 2980, h: 64, kind: 'solid', isWall: true },
      { id: 'l13m_left', x: 0, y: 0, w: 48, h: 860, kind: 'solid', isWall: true },
      { id: 'l13m_right', x: 2932, y: 0, w: 48, h: 860, kind: 'solid', isWall: true },
      { id: 'l13m_ch1_floor', x: 48, y: 620, w: 940, h: 240, kind: 'solid' },
      { id: 'l13m_arch1', x: 855, y: 64, w: 48, h: 396, kind: 'solid', isWall: true },
      { id: 'l13m_h1', x: 430, y: 515, w: 125, h: 22, kind: 'hidden' },
      { id: 'l13m_h2', x: 615, y: 422, w: 135, h: 22, kind: 'hidden' },
      { id: 'l13m_h_sh1', x: 280, y: 420, w: 110, h: 22, kind: 'hidden' },
      { id: 'l13m_ch2_floor', x: 988, y: 620, w: 720, h: 240, kind: 'solid' },
      { id: 'l13m_ch2_exit', x: 1708, y: 540, w: 285, h: 320, kind: 'solid' },
      {
        id: 'l13m_mov1',
        x: 2040,
        y: 525,
        w: 120,
        h: 24,
        kind: 'moving',
        endX: 2225,
        endY: 525,
        speed: 0.62,
        phaseOffset: 0,
      },
      { id: 'l13m_crum1', x: 2315, y: 448, w: 115, h: 24, kind: 'crumbling' },
      { id: 'l13m_h_sh3', x: 2135, y: 365, w: 115, h: 22, kind: 'hidden' },
      {
        id: 'l13m_mov2',
        x: 2495,
        y: 475,
        w: 120,
        h: 24,
        kind: 'moving',
        endX: 2495,
        endY: 310,
        speed: 0.58,
        phaseOffset: 0.3,
      },
      { id: 'l13m_end', x: 2665, y: 370, w: 267, h: 490, kind: 'solid' },
      { id: 'l13m_arch2', x: 2695, y: 64, w: 40, h: 156, kind: 'solid', isWall: true },
      { id: 'l13m_pit3', x: 1993, y: 785, w: 672, h: 75, kind: 'solid' },
    ],
    spikes: [
      { id: 'l13m_sp1', x: 565, y: 602, w: 68, h: 18, direction: 'up', hidden: true },
      { id: 'l13m_sp2', x: 740, y: 602, w: 58, h: 18, direction: 'up', hidden: true },
      { id: 'l13m_sp_pit3', x: 2000, y: 767, w: 660, h: 18, direction: 'up', hidden: false },
    ],
    boulders: [
      {
        id: 'l13m_b1',
        x: 1385,
        y: 175,
        w: 88,
        h: 76,
        triggerX: 1150,
        triggerY: 450,
        triggerW: 320,
        triggerH: 180,
        hidden: false,
      },
    ],
    lasers: [
      {
        id: 'l13m_las1',
        x: 1708,
        y: 572,
        minAngle: Math.PI - 0.08,
        maxAngle: Math.PI + 0.08,
        speed: 1.5,
        phaseOffset: 0,
        maxLength: 700,
      },
    ],
    switches: [
      { id: 'l13m_sw1', x: 775, y: 350, radius: 22, gateId: 'l13m_gate1', hidden: true },
      { id: 'l13m_sw2', x: 2410, y: 350, radius: 22, gateId: 'l13m_gate2', hidden: true },
    ],
    gates: [
      { id: 'l13m_gate1', x: 861, y: 460, w: 36, h: 160, openOffsetY: -155 },
      { id: 'l13m_gate2', x: 2697, y: 220, w: 36, h: 150, openOffsetY: -145 },
    ],
    shards: [
      { id: 'l13m_sh1', x: 335, y: 372, hidden: true },
      { id: 'l13m_sh2', x: 1429, y: 432, hidden: false },
      { id: 'l13m_sh3', x: 2192, y: 318, hidden: true },
    ],
    checkpoints: [
      { id: 'l13m_cp1', x: 1035, y: 620 },
      { id: 'l13m_cp2', x: 1830, y: 540 },
    ],
    hints: [
      { x: 235, y: 515, title: 'The Temple Heart', subtitle: 'Echo hidden runes · Throw Amber or touch to unlock' },
      { x: 1185, y: 505, title: 'Shield the Beam', subtitle: 'Freeze the falling stone mid-air to block the laser' },
    ],
  },
];

(function (global) {
  'use strict';

  var TWO_PI = Math.PI * 2;
  var MAX_YAW = 28 * Math.PI / 180;
  var MAX_PITCH = 18 * Math.PI / 180;
  var MIN_ZOOM_DIST = 4.2;
  var MAX_ZOOM_DIST = 72.0;
  var DAMP_SPEED = 4.2;
  var LAYER_DAMP_SPEED = 2.6;

  var HERO_WIDTH = 13.6;
  var HERO_HEIGHT = 19.9;
  var EXTERIOR_CAM_POS = [0.0, -0.1, 30.2];
  var EXTERIOR_CAM_TARGET = [0.0, -0.1, 0.0];
  var EXTERIOR_FOV = 42.0;

  var CUNFA_CAM_POS = [-4.6, 5.2, -1.2];
  var CUNFA_CAM_TARGET = [-1.4, 6.2, -24.5];
  var CUNFA_FOV = 42.0;

  // =========================================================================
  // 32 Individual 3D Northern Song Ink Props Assembled Across a Real 3D Valley
  // Every object is cut cleanly onto pure alpha (ZERO silk boxes / ZERO seams)
  // Profiles tune opacity / brightness / Y-offset per mode:
  //   woyou, all, gaoyuan, gaoyuanAlt, shenyuan, shenyuanAlt, pingyuan, pingyuanAlt
  // =========================================================================
  var PROP_SPECS = [
    // --- FOREGROUND CREEK ENTRANCE (z = +23 .. +16, Step 0 可行·溪岸踏春) ---
    {
      id: 'fg_boulder_L', asset: 'obj_fg_boulder',
      pos: [-4.4, -4.65, 23.0], size: [6.4, 4.45], rotY: 0.18, flipX: false, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'fg_boulder_R', asset: 'obj_fg_boulder',
      pos: [5.0, -4.7, 22.2], size: [6.8, 4.7], rotY: -0.22, flipX: true, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'fg_portal_L', asset: 'obj_portal_cliff',
      pos: [-10.2, -1.2, 21.0], size: [9.2, 13.8], rotY: 0.34, flipX: false, windAmp: 0.04,
      profiles: { woyou: 1, all: 1, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'fg_portal_R', asset: 'obj_portal_cliff',
      pos: [10.6, -1.0, 20.4], size: [9.4, 14.0], rotY: -0.34, flipX: true, windAmp: 0.04,
      profiles: { woyou: 1, all: 1, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'fg_boat', asset: 'obj_fishing_boat',
      pos: [-3.1, -5.05, 19.6], size: [4.8, 2.95], rotY: 0.08, flipX: false, windAmp: 0.0, bobAmp: 0.06,
      profiles: { woyou: 1, all: 1, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'fg_bridge', asset: 'obj_wood_bridge',
      pos: [1.5, -4.65, 16.2], size: [6.3, 3.75], rotY: -0.10, flipX: false, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },

    // --- TWIN PINE GATE (z = +12.5 .. +10.8, Shoulder-Brushing 1st-Person Parallax!) ---
    {
      id: 'pine_gate_L', asset: 'obj_twin_pines',
      pos: [-3.7, -1.75, 11.8], size: [6.6, 8.3], rotY: 0.16, flipX: false, windAmp: 0.055, nearSoft: 0.45,
      profiles: {
        woyou: 1, all: 1,
        gaoyuan: { op: 1, bright: 0.90, xOff: -1.4, yOff: -1.0, zOff: -1.5 },
        gaoyuanAlt: { op: 0.85, bright: 0.95, xOff: -1.4, yOff: -1.0, zOff: -1.5 },
        shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0
      }
    },
    {
      id: 'pine_gate_R', asset: 'obj_twin_pines',
      pos: [4.5, -1.65, 11.2], size: [6.8, 8.5], rotY: -0.18, flipX: true, windAmp: 0.055, nearSoft: 0.45,
      profiles: {
        woyou: 1, all: 1,
        gaoyuan: { op: 1, bright: 0.90, xOff: 1.5, yOff: -1.0, zOff: -1.2 },
        gaoyuanAlt: { op: 0.85, bright: 0.95, xOff: 1.5, yOff: -1.0, zOff: -1.2 },
        shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0
      }
    },
    {
      id: 'mid_boulder_L', asset: 'obj_fg_boulder',
      pos: [-7.8, -4.55, 12.2], size: [6.6, 4.6], rotY: 0.24, flipX: false, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: { op: 1, yOff: -0.4, zOff: -1.8 }, gaoyuanAlt: 0.8, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'mid_boulder_R', asset: 'obj_fg_boulder',
      pos: [8.4, -4.45, 11.5], size: [6.8, 4.7], rotY: -0.24, flipX: true, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: { op: 1, yOff: -0.4, zOff: -1.8 }, gaoyuanAlt: 0.8, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },

    // --- GAOYUAN MINIATURE HUMAN-SCALE FOOTBRIDGE (visible in 高远 for 1x vs 38x scale contrast!) ---
    {
      id: 'gaoyuan_scale_bridge', asset: 'obj_wood_bridge',
      pos: [0.1, -4.95, 5.4], size: [4.2, 2.5], rotY: 0.04, flipX: false, windAmp: 0.0,
      profiles: { woyou: 0, all: 0, gaoyuan: 1, gaoyuanAlt: 0.9, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },

    // --- LEFT RIVER VALLEY, VILLAGE COTTAGES & MISTY SPITS (Step 1 可望·穿松望岸) ---
    {
      id: 'left_bridge', asset: 'obj_wood_bridge',
      pos: [-7.2, -4.85, 4.4], size: [4.8, 2.85], rotY: 0.22, flipX: true, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.35, gaoyuanAlt: 0.35, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0.5 }
    },
    {
      id: 'left_cottages', asset: 'obj_cottages',
      pos: [-9.2, -3.55, 0.0], size: [7.8, 5.35], rotY: 0.24, flipX: false, windAmp: 0.015,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.45, gaoyuanAlt: 0.5, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0.8 }
    },
    {
      id: 'left_pines', asset: 'obj_twin_pines',
      pos: [-14.2, -1.65, 2.6], size: [6.8, 8.5], rotY: 0.32, flipX: true, windAmp: 0.05,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.6, gaoyuanAlt: 0.6, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0.85 }
    },
    {
      id: 'left_crag_wall', asset: 'obj_canyon_crag',
      pos: [-19.6, -0.4, -5.8], size: [14.0, 11.8], rotY: 0.34, flipX: false, windAmp: 0.015,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.85, gaoyuanAlt: 0.85, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 1 }
    },
    {
      id: 'left_sandbar_1', asset: 'obj_pingyuan_sandbar',
      pos: [-11.4, -4.35, -9.8], size: [16.5, 6.2], rotY: 0.16, flipX: false, windAmp: 0.0,
      profiles: { woyou: 0.95, all: 0.9, gaoyuan: 0.3, gaoyuanAlt: 0.3, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0.3 }
    },
    {
      id: 'left_sandbar_2', asset: 'obj_pingyuan_sandbar',
      pos: [-15.8, -3.7, -21.2], size: [23.0, 8.6], rotY: 0.12, flipX: true, windAmp: 0.0,
      profiles: { woyou: 0.90, all: 0.85, gaoyuan: 0.25, gaoyuanAlt: 0.25, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0.2 }
    },
    {
      id: 'left_far_peaks', asset: 'obj_layered_peaks',
      pos: [-20.5, 1.2, -24.0], size: [23.0, 13.9], rotY: 0.24, flipX: false, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.95, gaoyuanAlt: 0.95, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0.9 }
    },

    // --- CENTRAL DRAGON-RIDGE GORGE & TWIN WATERFALLS (Step 2 可游·绕崖听瀑) ---
    {
      id: 'dragon_ridge_center', asset: 'obj_canyon_crag',
      pos: [0.6, -1.55, 1.8], size: [10.4, 9.2], rotY: -0.06, flipX: false, windAmp: 0.015,
      profiles: {
        woyou: 1, all: 1,
        gaoyuan: 0, gaoyuanAlt: 0.18,
        // Tier 2 Left in 深远 (dark overlapping cliff!)
        shenyuan: { op: 1, bright: 0.72, xOff: 1.0, yOff: 0.3, zOff: 3.8 },
        shenyuanAlt: 0,
        pingyuan: 0,
        pingyuanAlt: { op: 1, bright: 0.92, xOff: -2.6, yOff: 0.4, zOff: -0.2 }
      }
    },
    {
      id: 'right_crag_frame', asset: 'obj_portal_cliff',
      pos: [16.4, 0.5, 4.0], size: [11.0, 16.4], rotY: -0.34, flipX: true, windAmp: 0.03,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.75, gaoyuanAlt: 0.75, shenyuan: 0, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0.85 }
    },
    {
      id: 'right_gorge_boulder', asset: 'obj_fg_boulder',
      pos: [8.4, -4.8, -3.4], size: [8.6, 5.2], rotY: -0.14, flipX: false, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0.75, shenyuanAlt: 0.7, pingyuan: 0, pingyuanAlt: 0.6 }
    },
    {
      id: 'waterfall_gorge', asset: 'obj_waterfall_cliff',
      pos: [8.6, -1.15, -5.8], size: [11.2, 14.8], rotY: -0.16, flipX: false, windAmp: 0.012,
      profiles: {
        woyou: 1, all: 1, gaoyuan: 0.65, gaoyuanAlt: 0.7,
        // Tier 3 Center-Left in 深远 (hidden glowing gorge waterfalls!)
        shenyuan: { op: 1, bright: 1.02, xOff: -2.2, yOff: 0.6, zOff: 0.0 },
        shenyuanAlt: { op: 1, bright: 1.04, xOff: -2.2, yOff: 0.6, zOff: 0.0 },
        pingyuan: 0,
        pingyuanAlt: { op: 1, bright: 0.95, xOff: -2.8, yOff: 0.6, zOff: 0.2 }
      }
    },
    {
      id: 'right_flank_crag', asset: 'obj_canyon_crag',
      pos: [21.0, 0.8, -10.5], size: [15.6, 13.0], rotY: -0.34, flipX: true, windAmp: 0.015,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.85, gaoyuanAlt: 0.85, shenyuan: 0.9, shenyuanAlt: 0.35, pingyuan: 0, pingyuanAlt: 0.9 }
    },

    // --- SHELTERED MOUNTAIN MONASTERY TERRACE (Step 3 可居·登阶入寺) ---
    {
      id: 'monastery_pine', asset: 'obj_twin_pines',
      pos: [8.6, -1.0, -13.2], size: [5.2, 6.5], rotY: 0.14, flipX: false, windAmp: 0.04,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.5, gaoyuanAlt: 0.5, shenyuan: 0.75, shenyuanAlt: 0.5, pingyuan: 0, pingyuanAlt: 0.5 }
    },
    {
      id: 'monastery_base_crag', asset: 'obj_canyon_crag',
      pos: [13.8, -3.2, -16.8], size: [15.4, 10.2], rotY: -0.18, flipX: true, windAmp: 0.0,
      profiles: {
        woyou: 1, all: 1, gaoyuan: 0.7, gaoyuanAlt: 0.7,
        shenyuan: { op: 1, bright: 0.94, xOff: -4.2, yOff: 0.8, zOff: 2.2 },
        shenyuanAlt: { op: 0.85, bright: 1.0, xOff: -4.2, yOff: 0.8, zOff: 2.2 },
        pingyuan: 0, pingyuanAlt: 0.7
      }
    },
    {
      id: 'monastery_hero', asset: 'obj_monastery',
      pos: [13.4, 0.85, -16.2], size: [11.8, 8.7], rotY: -0.18, flipX: false, windAmp: 0.0,
      profiles: {
        woyou: 1, all: 1, gaoyuan: 0.7, gaoyuanAlt: 0.7,
        // Tier 3 Center-Right in 深远 (Song mountain monastery clearly peeking beside waterfall!)
        shenyuan: { op: 1, bright: 1.08, xOff: -4.4, yOff: 1.2, zOff: 2.2 },
        shenyuanAlt: { op: 1, bright: 1.08, xOff: -4.4, yOff: 1.2, zOff: 2.2 },
        pingyuan: 0, pingyuanAlt: 0.65
      }
    },
    {
      id: 'right_rear_peaks', asset: 'obj_layered_peaks',
      pos: [21.5, 3.2, -22.8], size: [23.5, 14.2], rotY: -0.26, flipX: true, windAmp: 0.0,
      profiles: { woyou: 1, all: 1, gaoyuan: 0.95, gaoyuanAlt: 0.95, shenyuan: 0.9, shenyuanAlt: 0.15, pingyuan: 0, pingyuanAlt: 0.85 }
    },

    // --- MONUMENTAL 1072 GUO XI MAIN SUMMIT & DEEP FAR HORIZON (z = -24 .. -39) ---
    {
      id: 'hero_main_summit', asset: 'obj_main_summit', isSummit: true, reliefScale: 4.8,
      pos: [0.0, 6.8, -24.5], size: [24.5, 29.0], rotY: 0.0, flipX: false, windAmp: 0.008,
      profiles: {
        woyou: 1, all: 1,
        gaoyuan: { op: 1, bright: 1.05, yOff: 0.6, zOff: 0.0 },
        gaoyuanAlt: { op: 1, bright: 1.02, yOff: -0.6, zOff: 0.0 },
        shenyuan: { op: 0.55, bright: 0.84, xOff: -5.5, yOff: 1.2, zOff: -4.0 },
        shenyuanAlt: 0.12,
        pingyuan: 0,
        pingyuanAlt: { op: 1, bright: 0.98, xOff: -1.5, yOff: -1.0, zOff: 4.5 }
      }
    },
    {
      id: 'rear_deep_ranges_L', asset: 'obj_deep_ranges',
      pos: [-16.5, 2.4, -33.5], size: [33.0, 19.0], rotY: 0.16, flipX: false, windAmp: 0.0,
      profiles: { woyou: 0.92, all: 0.92, gaoyuan: 0.85, gaoyuanAlt: 0.85, shenyuan: 0.75, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0.85 }
    },
    {
      id: 'rear_deep_ranges_R', asset: 'obj_deep_ranges',
      pos: [16.5, 2.8, -33.5], size: [33.0, 19.0], rotY: -0.16, flipX: true, windAmp: 0.0,
      profiles: {
        woyou: 0.92, all: 0.92, gaoyuan: 0.85, gaoyuanAlt: 0.85,
        // Tier 5 Deep Atmospheric Far Mountains in 深远!
        shenyuan: { op: 1, bright: 0.86, xOff: -5.5, yOff: 3.4, zOff: -1.0 },
        shenyuanAlt: 0,
        pingyuan: 0, pingyuanAlt: 0.85
      }
    },
    {
      id: 'rear_deep_ranges_C', asset: 'obj_deep_ranges',
      pos: [5.5, 5.2, -39.5], size: [38.0, 21.8], rotY: 0.0, flipX: false, windAmp: 0.0,
      profiles: {
        woyou: 0.72, all: 0.75, gaoyuan: 0.65, gaoyuanAlt: 0.65,
        // Tier 5 Endless Distant Peaks in 深远!
        shenyuan: { op: 1, bright: 0.82, xOff: 1.5, yOff: 2.2, zOff: 0.0 },
        shenyuanAlt: 0,
        pingyuan: 0, pingyuanAlt: 0.75
      }
    },

    // --- DEDICATED SHENYUAN (深远) 5-TIER OVERLAPPING CORRIDOR PROPS ---
    {
      id: 'sy_tier1_L', asset: 'obj_portal_cliff',
      pos: [-0.8, -0.5, 16.4], size: [8.4, 12.6], rotY: 0.22, flipX: false, windAmp: 0.035,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: { op: 1, bright: 0.56 }, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'sy_tier1_R', asset: 'obj_portal_cliff',
      pos: [10.6, -0.3, 15.6], size: [8.6, 12.8], rotY: -0.22, flipX: true, windAmp: 0.035,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: { op: 1, bright: 0.58 }, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'sy_tier2_R', asset: 'obj_canyon_crag',
      pos: [13.4, -0.4, 3.2], size: [11.8, 9.9], rotY: -0.22, flipX: true, windAmp: 0.01,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: { op: 1, bright: 0.74 }, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },
    {
      id: 'sy_tier4_peaks', asset: 'obj_layered_peaks',
      pos: [6.4, 3.4, -21.8], size: [26.0, 15.8], rotY: -0.05, flipX: false, windAmp: 0.0,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: { op: 1, bright: 0.88 }, shenyuanAlt: 0, pingyuan: 0, pingyuanAlt: 0 }
    },

    // --- DEDICATED PINGYUAN (平远) CRISP OPEN-WATER & HORIZONTAL DISTANCE PROPS ---
    {
      id: 'py_near_boulder', asset: 'obj_fg_boulder',
      pos: [-7.2, -4.65, 14.8], size: [7.6, 5.25], rotY: 0.14, flipX: false, windAmp: 0.0,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: { op: 1, bright: 0.86 }, pingyuanAlt: 0.9 }
    },
    {
      id: 'py_near_pines', asset: 'obj_twin_pines',
      pos: [-6.8, -1.55, 14.3], size: [6.5, 8.15], rotY: 0.12, flipX: false, windAmp: 0.05,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: { op: 1, bright: 0.84 }, pingyuanAlt: 0.9 }
    },
    {
      id: 'py_boat', asset: 'obj_fishing_boat',
      pos: [1.5, -5.2, 7.2], size: [4.5, 2.75], rotY: -0.06, flipX: true, windAmp: 0.0, bobAmp: 0.05,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: { op: 1, bright: 0.96 }, pingyuanAlt: 0.8 }
    },
    {
      id: 'py_mid_sandbar_R', asset: 'obj_pingyuan_sandbar',
      pos: [7.4, -4.55, -5.8], size: [20.5, 7.4], rotY: -0.04, flipX: false, windAmp: 0.0,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: { op: 0.96, bright: 1.04 }, pingyuanAlt: 0 }
    },
    {
      id: 'py_mid_cottages', asset: 'obj_cottages',
      pos: [9.4, -4.05, -6.6], size: [5.6, 3.85], rotY: -0.14, flipX: true, windAmp: 0.01,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: { op: 0.92, bright: 1.06 }, pingyuanAlt: 0 }
    },
    {
      id: 'py_mid_sandbar_L', asset: 'obj_pingyuan_sandbar',
      pos: [-10.4, -4.25, -14.8], size: [24.0, 8.8], rotY: 0.05, flipX: true, windAmp: 0.0,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: { op: 0.88, bright: 1.08 }, pingyuanAlt: 0 }
    },
    {
      id: 'py_far_sandbar', asset: 'obj_pingyuan_sandbar',
      pos: [-1.0, -3.55, -26.5], size: [42.0, 14.2], rotY: 0.0, flipX: false, windAmp: 0.0,
      profiles: { woyou: 0, all: 0, gaoyuan: 0, gaoyuanAlt: 0, shenyuan: 0, shenyuanAlt: 0, pingyuan: { op: 0.78, bright: 1.12 }, pingyuanAlt: 0 }
    }
  ];

  // Volumetric Valley Mist Ribbons (critically separate overlapping tiers in 深远 & soften valley transitions!)
  var CLOUD_SPECS = [
    { x: 4.5, y: -2.4, z: 10.6, height: 6.4, speed: 0.042, phase: 0.5, opacity: 0.24, shenyuanBoost: 1.95, pingyuanFade: 0.25 },
    { x: 5.5, y: -1.8, z: -0.8, height: 7.4, speed: -0.048, phase: 1.8, opacity: 0.28, shenyuanBoost: 2.05, pingyuanFade: 0.18 },
    { x: -7.5, y: -2.4, z: -3.5, height: 7.2, speed: 0.038, phase: 2.9, opacity: 0.22, shenyuanBoost: 0.35, pingyuanFade: 0.20 },
    { x: 6.2, y: 0.6, z: -16.8, height: 8.8, speed: -0.045, phase: 4.0, opacity: 0.30, shenyuanBoost: 2.15, pingyuanFade: 0.15 },
    { x: 2.0, y: 3.2, z: -28.0, height: 10.6, speed: 0.040, phase: 5.2, opacity: 0.26, shenyuanBoost: 2.00, pingyuanFade: 0.12 }
  ];

  // Animated cascading water mist aligned directly with waterfall_gorge (x = 7.8, z = -5.8)
  var WATERFALL_SPECS = [
    { x: 7.5, yTop: 1.4, yBot: -2.4, z: -5.25, scale: 1.12, phase: 0.0 },
    { x: 7.5, yTop: 1.4, yBot: -2.4, z: -5.20, scale: 1.24, phase: 0.5 },
    { x: 8.6, yTop: 0.2, yBot: -3.2, z: -5.25, scale: 1.10, phase: 0.25 },
    { x: 7.2, yTop: -2.2, yBot: -5.8, z: -5.15, scale: 1.48, phase: 0.68 }
  ];

  // Circling summit birds & skimming spring creek birds
  var SUMMIT_BIRD_SPECS = [
    { cx: -0.4, cy: 17.8, cz: -21.5, rx: 4.5, rz: 2.8, speed: 0.22, phase: 0.0, scale: 0.28 },
    { cx: 0.4, cy: 18.6, cz: -22.2, rx: 5.2, rz: 3.2, speed: 0.20, phase: 1.1, scale: 0.25 },
    { cx: 1.2, cy: 17.2, cz: -20.8, rx: 3.8, rz: 2.4, speed: 0.24, phase: 2.3, scale: 0.22 },
    { cx: -1.2, cy: 19.2, cz: -22.8, rx: 5.6, rz: 3.4, speed: 0.18, phase: 3.5, scale: 0.20 },
    { cx: 0.6, cy: 16.6, cz: -20.2, rx: 3.4, rz: 2.2, speed: 0.25, phase: 4.6, scale: 0.21 }
  ];

  var RIVER_BIRD_SPECS = [
    { phase: 0.0, speed: 0.088, yBase: -3.9, scale: 0.26 },
    { phase: 0.48, speed: 0.082, yBase: -3.2, scale: 0.22 }
  ];

  var DEFAULT_COLORS = {
    fog: '#b8aa7f',
    bgTint: '#9f9264',
    inkTint: '#2c2924'
  };

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }
  function quinticEase(u) {
    var x = clamp(u, 0.0, 1.0);
    return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
  }
  function dampFactor(speed, dt) { return 1 - Math.exp(-speed * Math.max(0, Math.min(dt, 0.1))); }
  function round3(v) { return Math.round(v * 1000) / 1000; }

  function isWebGLAvailable() {
    if (typeof document === 'undefined' || !global.THREE) return false;
    try {
      var canvas = document.createElement('canvas');
      if (!canvas || typeof canvas.getContext !== 'function') return false;
      var gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext('experimental-webgl');
      return Boolean(gl);
    } catch (_) {
      return false;
    }
  }

  function applySRGB(THREE, tex) {
    if (!tex) return tex;
    if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if ('encoding' in tex && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function applyLinearColorSpace(THREE, tex) {
    if (!tex) return tex;
    if ('colorSpace' in tex && THREE.NoColorSpace) tex.colorSpace = THREE.NoColorSpace;
    return tex;
  }

  function setRendererOutputSRGB(THREE, renderer) {
    if (!renderer) return;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
  }

  function getColorspaceChunk(THREE) {
    if (THREE && THREE.ShaderChunk) {
      if (THREE.ShaderChunk.colorspace_fragment) return '#include <colorspace_fragment>';
      if (THREE.ShaderChunk.encodings_fragment) return '#include <encodings_fragment>';
    }
    return 'gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(1.0 / 2.2));';
  }

  function createSolidTexture(THREE, r, g, b, a, isData) {
    var data = new Uint8Array([r, g, b, a]);
    var tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
    if (isData) applyLinearColorSpace(THREE, tex);
    else applySRGB(THREE, tex);
    tex.needsUpdate = true;
    return tex;
  }

  function createSeededRng(seedStr) {
    var h = 2166136261;
    for (var i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function () {
      h += 0x6D2B79F5;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function resolvePropProfile(spec, profileKey) {
    var raw = (spec.profiles && spec.profiles[profileKey] !== undefined) ? spec.profiles[profileKey] : 0;
    if (typeof raw === 'number') {
      return { op: raw, bright: 1.0, xOff: 0.0, yOff: 0.0, zOff: 0.0, scale: 1.0 };
    }
    return {
      op: typeof raw.op === 'number' ? raw.op : 1.0,
      bright: typeof raw.bright === 'number' ? raw.bright : 1.0,
      xOff: typeof raw.xOff === 'number' ? raw.xOff : 0.0,
      yOff: typeof raw.yOff === 'number' ? raw.yOff : 0.0,
      zOff: typeof raw.zOff === 'number' ? raw.zOff : 0.0,
      scale: typeof raw.scale === 'number' ? raw.scale : 1.0
    };
  }

  function createProceduralCunfaCanvas(cunfaId) {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 684;
    var ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    var rng = createSeededRng('cunfa_' + String(cunfaId || 'juanyun'));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var w = canvas.width, h = canvas.height, i;

    if (cunfaId === 'yudian') {
      for (i = 0; i < 1450; i++) {
        var rx = rng() * w, ry = rng() * h, len = 7 + rng() * 14, tilt = (rng() - 0.5) * 0.16;
        ctx.strokeStyle = 'rgba(22, 20, 18, ' + (0.25 + rng() * 0.58).toFixed(3) + ')';
        ctx.lineWidth = 1.6 + rng() * 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + Math.sin(tilt) * len, ry + Math.cos(tilt) * len);
        ctx.stroke();
      }
    } else if (cunfaId === 'pima') {
      for (i = 0; i < 260; i++) {
        var px = rng() * w, py = rng() * h, strands = 3 + Math.floor(rng() * 3), bend = (rng() - 0.5) * 44, drop = 55 + rng() * 90;
        for (var s = 0; s < strands; s++) {
          var ox = px + s * 4.5;
          ctx.strokeStyle = 'rgba(48, 43, 35, ' + (0.18 + rng() * 0.26).toFixed(3) + ')';
          ctx.lineWidth = 1.4 + rng() * 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(ox, py);
          ctx.quadraticCurveTo(ox + bend, py + drop * 0.5, ox + bend * 0.65, py + drop);
          ctx.stroke();
        }
      }
    } else if (cunfaId === 'fupi') {
      for (i = 0; i < 240; i++) {
        var fx = rng() * w, fy = rng() * h, angle = -0.55 + (rng() - 0.5) * 0.35, slabLen = 36 + rng() * 58, slabW = 14 + rng() * 18;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(angle);
        var grad = ctx.createLinearGradient(0, 0, slabLen, 0);
        grad.addColorStop(0, 'rgba(24, 26, 28, 0.38)');
        grad.addColorStop(0.55, 'rgba(38, 40, 44, 0.18)');
        grad.addColorStop(1, 'rgba(38, 40, 44, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, -slabW * 0.5, slabLen, slabW);
        ctx.strokeStyle = 'rgba(18, 20, 22, 0.42)';
        ctx.lineWidth = 1.6;
        for (var b = -2; b <= 2; b++) {
          if (rng() > 0.35) {
            ctx.beginPath();
            ctx.moveTo(0, b * 3.2);
            ctx.lineTo(slabLen * (0.65 + rng() * 0.35), b * 3.2);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    } else if (cunfaId === 'zhedai') {
      for (i = 0; i < 210; i++) {
        var zx = rng() * w, zy = rng() * h, horiz = 28 + rng() * 52, vert = 24 + rng() * 44;
        ctx.strokeStyle = 'rgba(60, 54, 44, ' + (0.28 + rng() * 0.42).toFixed(3) + ')';
        ctx.lineWidth = 2.4 + rng() * 2.4;
        ctx.lineCap = 'square';
        ctx.lineJoin = 'miter';
        ctx.beginPath();
        ctx.moveTo(zx, zy);
        ctx.lineTo(zx + horiz, zy + (rng() - 0.5) * 6);
        ctx.lineTo(zx + horiz - 3, zy + vert);
        ctx.stroke();
      }
    } else if (cunfaId === 'midian') {
      for (i = 0; i < 520; i++) {
        var mx = rng() * w, my = rng() * h, rxM = 11 + rng() * 18, ryM = 4.2 + rng() * 5.8;
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate((rng() - 0.5) * 0.18);
        var rad = ctx.createRadialGradient(0, 0, rxM * 0.15, 0, 0, rxM);
        rad.addColorStop(0, 'rgba(32, 38, 42, ' + (0.42 + rng() * 0.25).toFixed(3) + ')');
        rad.addColorStop(0.65, 'rgba(48, 55, 60, 0.24)');
        rad.addColorStop(1, 'rgba(48, 55, 60, 0.0)');
        ctx.fillStyle = rad;
        ctx.scale(1, ryM / rxM);
        ctx.beginPath();
        ctx.arc(0, 0, rxM, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }
    } else {
      for (i = 0; i < 190; i++) {
        var jx = rng() * w, jy = rng() * h, radJ = 16 + rng() * 28, startA = rng() * TWO_PI, sweep = Math.PI * (0.9 + rng() * 0.7);
        ctx.strokeStyle = 'rgba(28, 25, 21, ' + (0.34 + rng() * 0.34).toFixed(3) + ')';
        ctx.lineWidth = 2.6 + rng() * 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(jx, jy, radJ, startA, startA + sweep);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(65, 58, 48, 0.18)';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(jx + 3, jy + 3, radJ * 0.72, startA + 0.2, startA + sweep * 0.85);
        ctx.stroke();
      }
    }
    return canvas;
  }

  function createFireflyGlowCanvas() {
    var canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 128;
    var ctx = canvas.getContext('2d');
    if (ctx) {
      var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      g.addColorStop(0, 'rgba(255, 246, 206, 0.98)');
      g.addColorStop(0.28, 'rgba(244, 204, 118, 0.78)');
      g.addColorStop(0.62, 'rgba(216, 152, 62, 0.24)');
      g.addColorStop(1, 'rgba(216, 152, 62, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    return canvas;
  }

  function createWaterfallMistCanvas() {
    var canvas = document.createElement('canvas');
    canvas.width = 96; canvas.height = 128;
    var ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.translate(48, 64);
      ctx.scale(0.62, 1.0);
      var g = ctx.createRadialGradient(0, 0, 2, 0, 0, 60);
      g.addColorStop(0, 'rgba(245, 240, 224, 0.78)');
      g.addColorStop(0.45, 'rgba(229, 222, 198, 0.36)');
      g.addColorStop(1, 'rgba(229, 222, 198, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 60, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }
    return canvas;
  }

  function createSealBadgeCanvas(sealText, active) {
    var canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    var ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    var cx = 128, cy = 128;
    var glow = ctx.createRadialGradient(cx, cy, 24, cx, cy, 124);
    glow.addColorStop(0, active ? 'rgba(255, 236, 168, 0.92)' : 'rgba(244, 214, 142, 0.62)');
    glow.addColorStop(0.60, active ? 'rgba(186, 52, 36, 0.36)' : 'rgba(154, 52, 38, 0.20)');
    glow.addColorStop(1, 'rgba(148, 52, 38, 0.0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 256, 256);

    // Warm Xuan-paper outer backing plaque + bold Song vermilion seal (大字醒目朱砂扁方印!)
    var w = active ? 182 : 164;
    var h = active ? 128 : 116;
    var hw = w / 2, hh = h / 2;

    ctx.shadowColor = 'rgba(24, 14, 8, 0.42)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = active ? 'rgba(253, 245, 226, 0.98)' : 'rgba(247, 237, 214, 0.92)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - hw - 7, cy - hh - 7, w + 14, h + 14, 16);
    else ctx.rect(cx - hw - 7, cy - hh - 7, w + 14, h + 14);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = active ? 'rgba(182, 38, 26, 0.98)' : 'rgba(152, 42, 31, 0.93)';
    ctx.strokeStyle = active ? '#ffe79e' : 'rgba(246, 220, 164, 0.90)';
    ctx.lineWidth = active ? 6.0 : 4.2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - hw, cy - hh, w, h, 12);
    else ctx.rect(cx - hw, cy - hh, w, h);
    ctx.fill();
    ctx.stroke();

    // Inner gold seal hairline frame
    var iw = w - 18, ih = h - 18;
    ctx.strokeStyle = active ? 'rgba(255, 238, 190, 0.78)' : 'rgba(248, 226, 178, 0.54)';
    ctx.lineWidth = 2.0;
    ctx.strokeRect(cx - iw / 2, cy - ih / 2, iw, ih);

    ctx.fillStyle = '#fffaf0';
    ctx.shadowColor = 'rgba(42, 10, 6, 0.50)';
    ctx.shadowBlur = 4;
    ctx.font = '900 ' + (active ? 68 : 60) + 'px "PingFang SC", "Songti SC", "STSong", "Kaiti SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sealText || '', cx, cy + 2);
    ctx.shadowBlur = 0;
    return canvas;
  }

  function createLabelCanvas(text, bgColor, borderColor, textColor) {
    var canvas = document.createElement('canvas');
    canvas.width = 600; canvas.height = 112;
    var ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    ctx.fillStyle = bgColor || 'rgba(245, 238, 222, 0.92)';
    ctx.strokeStyle = borderColor || '#a83226';
    ctx.lineWidth = 4;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(14, 14, 572, 84, 16);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(14, 14, 572, 84);
      ctx.strokeRect(14, 14, 572, 84);
    }
    ctx.fillStyle = textColor || '#1b1a18';
    ctx.font = 'bold 26px "PingFang SC", "Songti SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text || '', 300, 57, 540);
    return canvas;
  }

  // Flat exhibition hanging scroll material (for authentic unroll + Act 4 Dynasty transformations)
  function createFlatScrollMaterial(THREE, texture, fallbackCunfaTex) {
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: texture },
        uUnrollT: { value: 1.0 },
        uOpacity: { value: 1.0 },
        uTintColor: { value: new THREE.Color(DEFAULT_COLORS.inkTint) },
        uTintStrength: { value: 0.0 },
        uQinglvMode: { value: 0.0 },
        uContrastBoost: { value: 1.04 },
        uCornerVoid: { value: 0.0 },
        uYuanFade: { value: 0.0 },
        uWeijinSoften: { value: 0.0 },
        uPeakTiltZ: { value: 0.0 },
        uPeakScaleY: { value: 1.0 },
        uCunfaMap: { value: fallbackCunfaTex },
        uCunfaStrength: { value: 0.0 },
        uCunfaTint: { value: new THREE.Color('#2e2b26') },
        uFogColor: { value: new THREE.Color(DEFAULT_COLORS.fog) },
        uFogStrength: { value: 0.08 }
      },
      vertexShader: [
        'uniform float uPeakScaleY;',
        'uniform float uPeakTiltZ;',
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 pos = position;',
        '  float upperWeight = smoothstep(0.48, 0.92, uv.y);',
        '  pos.y *= mix(1.0, uPeakScaleY, upperWeight);',
        '  pos.x += (pos.y * 0.45) * uPeakTiltZ;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uMap;',
        'uniform float uUnrollT;',
        'uniform float uOpacity;',
        'uniform vec3 uTintColor;',
        'uniform float uTintStrength;',
        'uniform float uQinglvMode;',
        'uniform float uContrastBoost;',
        'uniform float uCornerVoid;',
        'uniform float uYuanFade;',
        'uniform float uWeijinSoften;',
        'uniform vec3 uFogColor;',
        'uniform float uFogStrength;',
        'varying vec2 vUv;',
        'void main() {',
        '  if (vUv.y < 1.0 - uUnrollT - 0.005) discard;',
        '  vec4 tex = texture2D(uMap, vUv);',
        '  vec3 srgb = pow(max(tex.rgb, vec3(0.0001)), vec3(1.0 / 2.2));',
        '  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));',
        '  float inkContrast = clamp((lum - 0.46) * uContrastBoost + 0.46, 0.0, 1.0);',
        '  vec3 inkTone = clamp(srgb + (inkContrast - lum) * 0.72, 0.0, 1.0);',
        '  if (uQinglvMode > 0.001) {',
        '    vec3 qOutline = vec3(0.09, 0.14, 0.16);',
        '    vec3 qAzure = vec3(0.149, 0.400, 0.486);',
        '    vec3 qMalachite = vec3(0.247, 0.510, 0.369);',
        '    vec3 qGold = vec3(0.855, 0.722, 0.369);',
        '    float t = clamp(inkContrast, 0.0, 1.0);',
        '    vec3 qCol = mix(qOutline, qAzure, smoothstep(0.14, 0.36, t));',
        '    qCol = mix(qCol, qMalachite, smoothstep(0.34, 0.56, t));',
        '    qCol = mix(qCol, mix(qMalachite, qGold, 0.55), smoothstep(0.56, 0.82, t));',
        '    inkTone = mix(inkTone, qCol, uQinglvMode * 0.82);',
        '  }',
        '  if (uYuanFade > 0.001) {',
        '    float mono = dot(inkTone, vec3(0.299, 0.587, 0.114));',
        '    vec3 xuanPaper = mix(vec3(mono * 0.98, mono * 0.95, mono * 0.89), vec3(0.89, 0.86, 0.78), 0.32);',
        '    inkTone = mix(inkTone, xuanPaper, uYuanFade * 0.82);',
        '  }',
        '  if (uWeijinSoften > 0.001) {',
        '    inkTone = mix(inkTone, vec3(0.74, 0.67, 0.52), uWeijinSoften * 0.34);',
        '  }',
        '  vec3 tintSrgb = pow(max(uTintColor, vec3(0.0001)), vec3(1.0 / 2.2));',
        '  vec3 glazed = mix(inkTone, inkTone * (0.55 + 0.65 * tintSrgb) + tintSrgb * 0.16, uTintStrength * (1.0 - 0.65 * uQinglvMode));',
        '  float cornerKeep = smoothstep(0.24, 0.54, vUv.x) * smoothstep(0.64, 0.34, vUv.y);',
        '  float voidMask = (1.0 - cornerKeep) * uCornerVoid;',
        '  vec3 linearCol = pow(max(glazed, vec3(0.0)), vec3(2.2));',
        '  linearCol = mix(linearCol, uFogColor, uFogStrength * 0.25);',
        '  float edgeAlpha = smoothstep(0.0, 0.012, vUv.x) * smoothstep(1.0, 0.988, vUv.x) * smoothstep(0.0, 0.010, vUv.y) * smoothstep(1.0, 0.990, vUv.y);',
        '  float finalAlpha = clamp(uOpacity * edgeAlpha * (1.0 - voidMask), 0.0, 1.0);',
        '  if (finalAlpha < 0.004) discard;',
        '  gl_FragColor = vec4(linearCol, finalAlpha);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  // Sculpted 3D River-Valley & Winding Stone Footpath Terrain (morphs smoothly into mirror lake in 平远!)
  function createValleyTerrainMaterial(THREE, silkTex) {
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
      uniforms: {
        uSilkMap: { value: silkTex },
        uTime: { value: 0.0 },
        uOpacity: { value: 0.0 },
        uPingyuanMix: { value: 0.0 },
        uFogColor: { value: new THREE.Color(DEFAULT_COLORS.fog) },
        uBgTint: { value: new THREE.Color(DEFAULT_COLORS.bgTint) }
      },
      vertexShader: [
        'uniform float uPingyuanMix;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'varying float vElev;',
        'varying float vRiverDist;',
        'float riverCenterX(float z) {',
        '  return -2.4 - 4.2 * smoothstep(22.0, -8.0, z) + sin(z * 0.085) * 1.8;',
        '}',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  float rCx = riverCenterX(wp.z);',
        '  float rW = mix(4.2, 6.2, smoothstep(24.0, -14.0, wp.z));',
        '  float rDist = abs(wp.x - rCx) / rW;',
        '  vRiverDist = rDist;',
        '  float bankRise = smoothstep(0.75, 2.2, rDist) * 1.15;',
        '  float outerHills = smoothstep(14.0, 38.0, abs(wp.x)) * (2.6 + 1.1 * sin(wp.z * 0.14 + wp.x * 0.11));',
        '  float valleySlope = smoothstep(10.0, -28.0, wp.z) * smoothstep(0.85, 2.0, rDist) * 1.35;',
        '  float rawElev = bankRise + outerHills + valleySlope;',
        '  // Flatten terrain smoothly into serene mirror lake during Pingyuan (except left shoreline rock spit)',
        '  float leftSpit = smoothstep(-2.5, -7.8, wp.x) * smoothstep(8.5, 16.5, wp.z) * 0.85;',
        '  float elev = mix(rawElev, leftSpit, clamp(uPingyuanMix, 0.0, 1.0));',
        '  vElev = elev;',
        '  wp.y += elev;',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uSilkMap;',
        'uniform float uTime;',
        'uniform float uOpacity;',
        'uniform float uPingyuanMix;',
        'uniform vec3 uFogColor;',
        'uniform vec3 uBgTint;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'varying float vElev;',
        'varying float vRiverDist;',
        'float trailCenterX(float z) {',
        '  // S-curve footpath leading viewer across bridge -> through twin pines -> toward waterfalls',
        '  float tA = 0.6 + sin((z - 16.0) * 0.14) * 1.1;',
        '  float tRight = mix(tA, 5.2 + sin(z * 0.12) * 1.0, smoothstep(10.0, -4.0, z));',
        '  return tRight;',
        '}',
        'void main() {',
        '  vec2 silkUv = fract(vWorldPos.xz * 0.045);',
        '  vec3 silkSrgb = pow(max(texture2D(uSilkMap, silkUv).rgb, vec3(0.0001)), vec3(1.0 / 2.2));',
        '  float silkGrain = dot(silkSrgb, vec3(0.299, 0.587, 0.114));',
        '  // Water mask: meandering creek in valley mode, wide open mirror lake in Pingyuan',
        '  float valleyWater = 1.0 - smoothstep(0.68, 1.12, vRiverDist);',
        '  float pySpit = smoothstep(-2.8, -6.2, vWorldPos.x) * smoothstep(9.5, 15.0, vWorldPos.z);',
        '  float waterMask = mix(valleyWater, 1.0 - pySpit * 0.92, clamp(uPingyuanMix, 0.0, 1.0));',
        '  // Crisp perspective-guiding stone footpath (fades out cleanly in Pingyuan lake mode)',
        '  float trailD = abs(vWorldPos.x - trailCenterX(vWorldPos.z));',
        '  float trailMask = (1.0 - smoothstep(0.65, 1.55, trailD)) * (1.0 - waterMask) * smoothstep(-10.0, 16.0, vWorldPos.z) * (1.0 - uPingyuanMix);',
        '  // Subtle animated horizontal Song ink-wash water ripples',
        '  float rip1 = sin(vWorldPos.z * 1.35 + sin(vWorldPos.x * 0.45) * 2.2 - uTime * 0.85);',
        '  float rip2 = sin(vWorldPos.z * 2.6 - vWorldPos.x * 0.55 + uTime * 0.55);',
        '  float ripple = smoothstep(0.62, 0.96, rip1 * 0.65 + rip2 * 0.35);',
        '  // Palette matched harmoniously to Guo Xi 1072 antique silk',
        '  vec3 bankLow = vec3(0.60, 0.54, 0.38);',
        '  vec3 bankHigh = vec3(0.46, 0.42, 0.30);',
        '  vec3 groundCol = mix(bankLow, bankHigh, smoothstep(0.2, 2.8, vElev));',
        '  // Subtle moss ink-wash mottling on earthen banks',
        '  float mottle = sin(vWorldPos.x * 0.35 + vWorldPos.z * 0.28) * cos(vWorldPos.x * 0.22 - vWorldPos.z * 0.31);',
        '  groundCol *= (0.94 + 0.08 * mottle + (silkGrain - 0.5) * 0.14);',
        '  // Winding pale sandy mountain footpath',
        '  vec3 pathCol = vec3(0.74, 0.68, 0.50) * (0.95 + (silkGrain - 0.5) * 0.10);',
        '  groundCol = mix(groundCol, pathCol, trailMask * 0.72);',
        '  // Delicate dark-ink shoreline contour along river edge',
        '  float shoreEdge = smoothstep(0.62, 0.88, vRiverDist) * (1.0 - smoothstep(0.88, 1.18, vRiverDist)) * (1.0 - uPingyuanMix * 0.75);',
        '  groundCol = mix(groundCol, vec3(0.32, 0.29, 0.21), shoreEdge * 0.42);',
        '  // Luminous golden-ochre mirror spring river / Pingyuan lake',
        '  vec3 waterBase = mix(vec3(0.73, 0.67, 0.49), vec3(0.81, 0.76, 0.60), uPingyuanMix);',
        '  vec3 waterLine = mix(vec3(0.62, 0.56, 0.41), vec3(0.71, 0.66, 0.51), uPingyuanMix);',
        '  vec3 waterCol = mix(waterBase, waterLine, ripple * 0.32) * (0.96 + (silkGrain - 0.5) * 0.08);',
        '  vec3 finalSrgb = mix(groundCol, waterCol, waterMask);',
        '  vec3 linCol = pow(max(finalSrgb, vec3(0.0)), vec3(2.2));',
        '  // Soft radial + far horizon mist dissolve into cyclorama & fog',
        '  float farFog = smoothstep(4.0, -40.0, vWorldPos.z) * mix(0.78, 0.88, uPingyuanMix);',
        '  float sideFog = smoothstep(22.0, 62.0, abs(vWorldPos.x)) * 0.85;',
        '  float fogAmt = clamp(max(farFog, sideFog), 0.0, 0.94);',
        '  linCol = mix(linCol, uFogColor, fogAmt);',
        '  float edgeA = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x) * smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.84, vUv.y);',
        '  float a = clamp(uOpacity * edgeA, 0.0, 1.0);',
        '  if (a < 0.005) discard;',
        '  gl_FragColor = vec4(linCol, a);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  // Individual 3D Song-Ink Prop Shader (zero silk boxes, crisp alpha, depth relief on main summit, breeze sway & fog)
  function createPropMaterial(THREE, rgbTex, alphaTex, depthTex, cunfaTex, spec) {
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: rgbTex },
        uAlphaMap: { value: alphaTex },
        uDepthMap: { value: depthTex },
        uReliefScale: { value: spec.reliefScale || 0.0 },
        uFlipX: { value: spec.flipX ? 1.0 : 0.0 },
        uWindAmp: { value: spec.windAmp || 0.0 },
        uWindPhase: { value: (spec.pos[0] * 0.7 + spec.pos[2] * 0.5) },
        uTime: { value: 0.0 },
        uUnfoldT: { value: 0.0 },
        uOpacity: { value: 0.0 },
        uNearSoft: { value: spec.nearSoft || 0.0 },
        uIsSummit: { value: spec.isSummit ? 1.0 : 0.0 },
        uBrightness: { value: 1.0 },
        uTintColor: { value: new THREE.Color(DEFAULT_COLORS.inkTint) },
        uTintStrength: { value: 0.0 },
        uContrastBoost: { value: 1.04 },
        uCunfaMap: { value: cunfaTex },
        uCunfaStrength: { value: 0.0 },
        uCunfaTint: { value: new THREE.Color('#2e2b26') },
        uFogColor: { value: new THREE.Color(DEFAULT_COLORS.fog) },
        uFogNear: { value: 14.0 },
        uFogFar: { value: 64.0 },
        uFogStrength: { value: 0.16 }
      },
      vertexShader: [
        'uniform sampler2D uDepthMap;',
        'uniform float uReliefScale;',
        'uniform float uFlipX;',
        'uniform float uWindAmp;',
        'uniform float uWindPhase;',
        'uniform float uTime;',
        'uniform float uUnfoldT;',
        'varying vec2 vUv;',
        'varying float vViewDist;',
        'varying float vDepth;',
        'void main() {',
        '  vec2 sampleUv = vec2(uFlipX > 0.5 ? (1.0 - uv.x) : uv.x, uv.y);',
        '  vUv = sampleUv;',
        '  vec3 pos = position;',
        '  float dVal = 0.0;',
        '  if (uReliefScale > 0.01) {',
        '    dVal = texture2D(uDepthMap, sampleUv).r;',
        '    float border = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x) * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.92, uv.y);',
        '    pos.z += dVal * uReliefScale * uUnfoldT * border;',
        '  }',
        '  vDepth = dVal;',
        '  if (uWindAmp > 0.001) {',
        '    float canopyW = smoothstep(0.24, 0.96, uv.y) * uUnfoldT;',
        '    float gust = sin(uTime * 1.05 + uv.x * 3.0 + uWindPhase) + 0.45 * sin(uTime * 1.9 + uv.y * 2.2 + uWindPhase);',
        '    pos.x += gust * uWindAmp * canopyW;',
        '    pos.z += cos(uTime * 0.78 + uv.x * 2.0 + uWindPhase) * uWindAmp * 0.45 * canopyW;',
        '  }',
        '  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);',
        '  vViewDist = length(mvPosition.xyz);',
        '  gl_Position = projectionMatrix * mvPosition;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uMap;',
        'uniform sampler2D uAlphaMap;',
        'uniform float uOpacity;',
        'uniform float uNearSoft;',
        'uniform float uIsSummit;',
        'uniform float uBrightness;',
        'uniform vec3 uTintColor;',
        'uniform float uTintStrength;',
        'uniform float uContrastBoost;',
        'uniform sampler2D uCunfaMap;',
        'uniform float uCunfaStrength;',
        'uniform vec3 uCunfaTint;',
        'uniform vec3 uFogColor;',
        'uniform float uFogNear;',
        'uniform float uFogFar;',
        'uniform float uFogStrength;',
        'varying vec2 vUv;',
        'varying float vViewDist;',
        'varying float vDepth;',
        'void main() {',
        '  float alpha = texture2D(uAlphaMap, vUv).r;',
        '  vec3 rgbSample = texture2D(uMap, vUv).rgb;',
        '  float nearFade = smoothstep(1.1, 2.8, vViewDist);',
        '  float finalAlpha = clamp(alpha * uOpacity * nearFade, 0.0, 1.0);',
        '  if (finalAlpha < 0.018) discard;',
        '  vec3 srgb = clamp(pow(max(rgbSample, vec3(0.0001)), vec3(1.0 / 2.2)) * uBrightness, 0.0, 1.0);',
        '  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));',
        '  float inkContrast = clamp((lum - 0.46) * uContrastBoost + 0.46, 0.0, 1.0);',
        '  vec3 inkTone = clamp(srgb + (inkContrast - lum) * 0.72, 0.0, 1.0);',
        '  if (uIsSummit > 0.5 && uCunfaStrength > 0.001) {',
        '    float pU = smoothstep(0.10, 0.24, vUv.x) * smoothstep(0.90, 0.76, vUv.x);',
        '    float pV = smoothstep(0.14, 0.30, vUv.y) * smoothstep(0.96, 0.82, vUv.y);',
        '    float peakMask = pU * pV * smoothstep(0.14, 0.38, vDepth + 0.20);',
        '    if (peakMask > 0.001) {',
        '      vec2 cUv = clamp(vec2((vUv.x - 0.10) / 0.80, (vUv.y - 0.14) / 0.80), 0.0, 1.0);',
        '      vec4 cTex = texture2D(uCunfaMap, cUv);',
        '      vec3 cSrgb = pow(max(cTex.rgb, vec3(0.0001)), vec3(1.0 / 2.2));',
        '      float cLum = dot(cSrgb, vec3(0.299, 0.587, 0.114));',
        '      float cInk = cTex.a * clamp(1.0 - cLum, 0.0, 1.0);',
        '      vec3 cTintSrgb = pow(max(uCunfaTint, vec3(0.0001)), vec3(1.0 / 2.2));',
        '      vec3 sculpted = mix(inkTone, cTintSrgb * (0.45 + 0.65 * lum) + vec3(0.26, 0.24, 0.19) * lum, 0.44);',
        '      sculpted = mix(sculpted, cTintSrgb * 0.24, clamp(cInk * 0.92, 0.0, 0.72));',
        '      inkTone = mix(inkTone, sculpted, uCunfaStrength * peakMask);',
        '    }',
        '  }',
        '  vec3 tintSrgb = pow(max(uTintColor, vec3(0.0001)), vec3(1.0 / 2.2));',
        '  vec3 glazed = mix(inkTone, inkTone * (0.55 + 0.65 * tintSrgb) + tintSrgb * 0.16, uTintStrength);',
        '  vec3 linearCol = pow(max(glazed, vec3(0.0)), vec3(2.2));',
        '  float distFog = clamp((vViewDist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0) * uFogStrength;',
        '  linearCol = mix(linearCol, uFogColor, distFog);',
        '  gl_FragColor = vec4(linearCol, finalAlpha);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  function createBirdGeometry(THREE) {
    var geom = new THREE.BufferGeometry();
    var verts = new Float32Array([
      0.0, 0.0, 0.0,   -0.55, 0.18, 0.08,   -0.25, -0.05, 0.0,
      -0.55, 0.18, 0.08,   -1.05, 0.04, 0.14,   -0.25, -0.05, 0.0,
      0.0, 0.0, 0.0,   0.25, -0.05, 0.0,   0.55, 0.18, 0.08,
      0.55, 0.18, 0.08,   0.25, -0.05, 0.0,   1.05, 0.04, 0.14
    ]);
    geom.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    return geom;
  }

  function bindPointerGestures(targetEl, handlers) {
    var activePointers = {};
    var prevPinchDist = 0;
    var wasMultiTouch = false;
    function getPointerEntries() {
      var list = [];
      for (var key in activePointers) {
        if (Object.prototype.hasOwnProperty.call(activePointers, key)) list.push(activePointers[key]);
      }
      return list;
    }
    function computePinchDist(entries) {
      if (entries.length < 2) return 0;
      return Math.hypot(entries[1].clientX - entries[0].clientX, entries[1].clientY - entries[0].clientY);
    }
    function onPointerDown(ev) {
      var id = ev.pointerId !== undefined && ev.pointerId !== null ? String(ev.pointerId) : 'default';
      activePointers[id] = { clientX: ev.clientX, clientY: ev.clientY, movedDist: 0 };
      var entries = getPointerEntries();
      if (entries.length >= 2) { wasMultiTouch = true; prevPinchDist = computePinchDist(entries); }
    }
    function onPointerMove(ev) {
      var id = ev.pointerId !== undefined && ev.pointerId !== null ? String(ev.pointerId) : 'default';
      var entry = activePointers[id];
      if (!entry) return;
      var dx = ev.clientX - entry.clientX, dy = ev.clientY - entry.clientY;
      entry.clientX = ev.clientX; entry.clientY = ev.clientY;
      entry.movedDist += Math.hypot(dx, dy);
      var entries = getPointerEntries();
      if (entries.length === 1 && !wasMultiTouch) {
        if (typeof handlers.onOrbit === 'function') handlers.onOrbit(dx, dy);
      } else if (entries.length >= 2) {
        var curDist = computePinchDist(entries);
        if (prevPinchDist > 0 && typeof handlers.onPinch === 'function') handlers.onPinch(curDist - prevPinchDist);
        prevPinchDist = curDist;
      }
    }
    function onPointerEnd(ev) {
      var id = ev.pointerId !== undefined && ev.pointerId !== null ? String(ev.pointerId) : 'default';
      var entry = activePointers[id];
      if (!entry) return;
      delete activePointers[id];
      var entries = getPointerEntries();
      if (entries.length === 0) {
        var isTap = ev.type !== 'pointercancel' && !wasMultiTouch && entry.movedDist < 8;
        wasMultiTouch = false; prevPinchDist = 0;
        if (isTap && typeof handlers.onTap === 'function') handlers.onTap(ev.clientX, ev.clientY);
      } else if (entries.length === 1) { prevPinchDist = 0; }
    }
    function onWheel(ev) {
      ev.preventDefault();
      if (typeof handlers.onWheel === 'function') handlers.onWheel(ev.deltaY);
    }
    targetEl.addEventListener('pointerdown', onPointerDown);
    targetEl.addEventListener('wheel', onWheel, { passive: false });
    global.addEventListener('pointermove', onPointerMove);
    global.addEventListener('pointerup', onPointerEnd);
    global.addEventListener('pointercancel', onPointerEnd);
    return function unbind() {
      targetEl.removeEventListener('pointerdown', onPointerDown);
      targetEl.removeEventListener('wheel', onWheel);
      global.removeEventListener('pointermove', onPointerMove);
      global.removeEventListener('pointerup', onPointerEnd);
      global.removeEventListener('pointercancel', onPointerEnd);
    };
  }

  // =========================================================================
  // ShanshuiWorld Public Facade
  // =========================================================================

  function ShanshuiWorld(containerEl, assetMap, data, callbacks) {
    this.containerEl = containerEl;
    this.assetMap = assetMap || {};
    this.data = data || global.SHANSHUI_DATA || {};
    this.callbacks = callbacks || {};

    this.state = {
      webglActive: false,
      actId: 'woyou',
      insidePainting: false,
      walkStep: -1,
      walkProgress: 0.0,
      autoCruising: false,
      activeStop: null,
      activeSanyuan: 'all',
      sanyuanContrastAlt: false,
      activeCunfa: 'juanyun',
      activeEra: 'beisong',
      guideVisible: false,
      dynastyGuideMode: '3d',
      perspectiveCompare: false
    };

    this._disposed = false;
    this._impl = null;

    if (isWebGLAvailable()) {
      try {
        this._impl = new WebGLWorldImpl(this, containerEl, this.assetMap, this.data, this.callbacks);
        this.state.webglActive = true;
      } catch (_) {
        this._impl = null;
      }
    }

    if (!this._impl) {
      this._impl = new CSS25DFallbackImpl(this, containerEl, this.assetMap, this.data, this.callbacks);
      this.state.webglActive = false;
    }

    this.setAct('woyou');
  }

  ShanshuiWorld.prototype.setAct = function (actId) {
    if (this._disposed) return;
    this.stopAutoCruise(true);
    this.state.actId = actId || 'woyou';
    this._impl.setAct(this.state.actId);
  };

  ShanshuiWorld.prototype.enterPainting = function (inside) {
    if (this._disposed) return;
    this.stopAutoCruise(true);
    this.state.insidePainting = Boolean(inside);
    if (!this.state.insidePainting) {
      this.state.activeStop = null;
      this.state.walkStep = -1;
      this.state.walkProgress = 0.0;
    } else if (this.state.walkStep < 0) {
      this.state.walkStep = 0;
      var steps = this.data.WOYOU_WALK_STEPS || [];
      this.state.walkProgress = (steps[0] && typeof steps[0].splineT === 'number') ? steps[0].splineT : 0.25;
    }
    this._impl.enterPainting(this.state.insidePainting);
  };

  ShanshuiWorld.prototype.startAutoCruise = function () {
    if (this._disposed) return;
    this.state.actId = 'woyou';
    this.state.insidePainting = true;
    this.state.autoCruising = true;
    if (this._impl && typeof this._impl.startAutoCruise === 'function') this._impl.startAutoCruise();
    if (typeof this.callbacks.onAutoCruiseChange === 'function') this.callbacks.onAutoCruiseChange(true);
  };

  ShanshuiWorld.prototype.stopAutoCruise = function (silent) {
    if (this._disposed) return;
    var was = this.state.autoCruising;
    this.state.autoCruising = false;
    if (this._impl && typeof this._impl.stopAutoCruise === 'function') this._impl.stopAutoCruise();
    if (was && !silent && typeof this.callbacks.onAutoCruiseChange === 'function') this.callbacks.onAutoCruiseChange(false);
  };

  ShanshuiWorld.prototype.isAutoCruising = function () { return Boolean(this.state.autoCruising); };

  ShanshuiWorld.prototype.setWalkProgress = function (t) {
    if (this._disposed) return 0.0;
    this.stopAutoCruise(false);
    var clamped = clamp(Number(t) || 0, 0.0, 1.0);
    var steps = this.data.WOYOU_WALK_STEPS || [];
    this.state.walkProgress = clamped;

    if (clamped <= 0.04) {
      this.state.insidePainting = false;
      this.state.walkStep = -1;
      this.state.activeStop = null;
    } else {
      this.state.insidePainting = true;
      var bestIdx = 0, bestDist = Infinity;
      for (var i = 0; i < steps.length; i++) {
        var stT = typeof steps[i].splineT === 'number' ? steps[i].splineT : ((i + 1) / Math.max(1, steps.length));
        var d = Math.abs(clamped - stT);
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      }
      this.state.walkStep = bestIdx;
      this.state.activeStop = (steps[bestIdx] && steps[bestIdx].stopId) || null;
    }

    if (this._impl && typeof this._impl.setWalkProgress === 'function') this._impl.setWalkProgress(clamped);
    return clamped;
  };

  ShanshuiWorld.prototype.getWalkProgress = function () {
    if (this._impl && typeof this._impl.getWalkProgress === 'function') return this._impl.getWalkProgress();
    return this.state.walkProgress;
  };

  ShanshuiWorld.prototype.setWalkStep = function (stepIndex) {
    if (this._disposed) return -1;
    this.stopAutoCruise(false);
    var steps = this.data.WOYOU_WALK_STEPS || [];
    if (!steps.length) return -1;
    var idx = Math.max(0, Math.min(steps.length - 1, Math.round(Number(stepIndex) || 0)));
    var step = steps[idx];
    this.state.insidePainting = true;
    this.state.walkStep = idx;
    this.state.activeStop = step.stopId || null;
    this.state.walkProgress = typeof step.splineT === 'number' ? step.splineT : ((idx + 1) / steps.length);
    if (this._impl && typeof this._impl.setWalkStep === 'function') this._impl.setWalkStep(idx);
    if (typeof this.callbacks.onWalkStepChange === 'function') this.callbacks.onWalkStepChange(idx, step);
    return idx;
  };

  ShanshuiWorld.prototype.stepForward = function () {
    if (this._disposed) return -1;
    var steps = this.data.WOYOU_WALK_STEPS || [];
    if (!steps.length) return -1;
    if (!this.state.insidePainting || this.state.walkStep < 0) return this.setWalkStep(0);
    return this.setWalkStep(Math.min(steps.length - 1, this.state.walkStep + 1));
  };

  ShanshuiWorld.prototype.stepBackward = function () {
    if (this._disposed) return -1;
    if (!this.state.insidePainting || this.state.walkStep <= 0) {
      this.enterPainting(false);
      return -1;
    }
    return this.setWalkStep(this.state.walkStep - 1);
  };

  ShanshuiWorld.prototype.getWalkStep = function () { return this.state.walkStep; };

  ShanshuiWorld.prototype.focusWoyouStop = function (stopId) {
    if (this._disposed) return;
    this.stopAutoCruise(false);
    this.state.insidePainting = true;
    this.state.activeStop = stopId || null;
    var stops = this.data.WOYOU_STOPS || [];
    var steps = this.data.WOYOU_WALK_STEPS || [];
    for (var i = 0; i < stops.length; i++) {
      if (stops[i].id === stopId && typeof stops[i].walkStepIndex === 'number') {
        this.state.walkStep = stops[i].walkStepIndex;
        if (steps[this.state.walkStep] && typeof steps[this.state.walkStep].splineT === 'number') {
          this.state.walkProgress = steps[this.state.walkStep].splineT;
        }
        break;
      }
    }
    this._impl.focusWoyouStop(this.state.activeStop);
  };

  ShanshuiWorld.prototype.setSanyuanMode = function (modeId) {
    if (this._disposed) return;
    this.stopAutoCruise(true);
    this.state.activeSanyuan = modeId || 'all';
    this.state.sanyuanContrastAlt = false;
    this._impl.setSanyuanMode(this.state.activeSanyuan);
  };

  ShanshuiWorld.prototype.setSanyuanContrastAlt = function (enabled) {
    if (this._disposed) return;
    this.state.sanyuanContrastAlt = Boolean(enabled);
    if (this._impl && typeof this._impl.setSanyuanContrastAlt === 'function') {
      this._impl.setSanyuanContrastAlt(this.state.sanyuanContrastAlt);
    }
  };

  ShanshuiWorld.prototype.replaySanyuanSweep = function () {
    if (this._disposed) return;
    if (this.state.actId !== 'sanyuan') { this.setAct('sanyuan'); return; }
    if (this._impl && typeof this._impl.replaySanyuanSweep === 'function') this._impl.replaySanyuanSweep();
    else this.setSanyuanMode(this.state.activeSanyuan || 'all');
  };

  ShanshuiWorld.prototype.setPerspectiveCompare = function (enabled) {
    if (this._disposed) return;
    this.state.perspectiveCompare = Boolean(enabled);
    this._impl.setPerspectiveCompare(this.state.perspectiveCompare);
  };

  ShanshuiWorld.prototype.setGuideVisible = function (visible) {
    if (this._disposed) return;
    this.state.guideVisible = Boolean(visible);
    this._impl.setGuideVisible(this.state.guideVisible);
  };

  ShanshuiWorld.prototype.setDynastyGuideMode = function (mode) {
    if (this._disposed) return;
    this.state.dynastyGuideMode = mode === 'dom' ? 'dom' : '3d';
    if (this._impl && typeof this._impl.setDynastyGuideMode === 'function') {
      this._impl.setDynastyGuideMode(this.state.dynastyGuideMode);
    }
  };

  ShanshuiWorld.prototype.applyCunfaToMainPeak = function (cunfaId, paintedDataUrl) {
    if (this._disposed) return;
    this.state.activeCunfa = cunfaId || 'juanyun';
    this._impl.applyCunfaToMainPeak(this.state.activeCunfa, paintedDataUrl);
  };

  ShanshuiWorld.prototype.resetMainPeakCunfa = function () {
    if (this._disposed) return;
    this.state.activeCunfa = 'juanyun';
    this._impl.resetMainPeakCunfa();
  };

  ShanshuiWorld.prototype.setDynastyEra = function (eraId) {
    if (this._disposed) return;
    this.state.activeEra = eraId || 'beisong';
    this._impl.setDynastyEra(this.state.activeEra);
  };

  ShanshuiWorld.prototype.resetView = function () {
    if (this._disposed) return;
    this.stopAutoCruise(false);
    this._impl.resetView();
  };

  ShanshuiWorld.prototype.snapTransitions = function () {
    if (this._disposed) return;
    this._impl.snapTransitions();
  };

  ShanshuiWorld.prototype.getDebugState = function () {
    var camPos = this._impl ? this._impl.getCameraPos() : EXTERIOR_CAM_POS.slice();
    var triCount = this._impl ? this._impl.getTriangleCount() : 0;
    var cunfaStrength = this._impl && typeof this._impl.getCunfaStrength === 'function' ? this._impl.getCunfaStrength() : 0;
    var highlightedStop = this._impl && typeof this._impl.getHighlightedStop === 'function' ? this._impl.getHighlightedStop() : null;
    var unfoldT = this._impl && typeof this._impl.getUnfoldT === 'function' ? this._impl.getUnfoldT() : 0;
    var dioramaCount = this._impl && typeof this._impl.getDioramaLayerCount === 'function' ? this._impl.getDioramaLayerCount() : 0;
    return {
      webglActive: this.state.webglActive,
      actId: this.state.actId,
      insidePainting: this.state.insidePainting,
      walkStep: this.state.walkStep,
      walkProgress: round3(this.getWalkProgress()),
      autoCruising: Boolean(this.state.autoCruising),
      unfoldT: round3(unfoldT),
      dioramaLayerCount: dioramaCount,
      activeStop: this.state.activeStop,
      highlightedStop: highlightedStop,
      activeSanyuan: this.state.activeSanyuan,
      sanyuanContrastAlt: Boolean(this.state.sanyuanContrastAlt),
      activeCunfa: this.state.activeCunfa,
      cunfaStrength: round3(cunfaStrength),
      activeEra: this.state.activeEra,
      guideVisible: this.state.guideVisible,
      dynastyGuideMode: this.state.dynastyGuideMode,
      perspectiveCompare: this.state.perspectiveCompare,
      triangleCount: triCount,
      cameraPos: [round3(camPos[0]), round3(camPos[1]), round3(camPos[2])]
    };
  };

  ShanshuiWorld.prototype.dispose = function () {
    if (this._disposed) return;
    this._disposed = true;
    if (this._impl && typeof this._impl.dispose === 'function') this._impl.dispose();
    this._impl = null;
  };

  // =========================================================================
  // WebGL True 3D Individual-Object Valley World Engine
  // =========================================================================

  function WebGLWorldImpl(owner, containerEl, assetMap, data, callbacks) {
    var THREE = global.THREE;
    this.owner = owner;
    this.THREE = THREE;
    this.containerEl = containerEl;
    this.assetMap = assetMap;
    this.data = data;
    this.callbacks = callbacks || {};

    this._textures = [];
    this._geometries = [];
    this._materials = [];
    this._propTexCache = {};
    this._pendingLoads = 0;
    this._readyFired = false;
    this._cunfaTexture = null;
    this._cunfaLoadToken = 0;
    this._cunfaApplied = false;
    this._appliedCunfaStyle = null;
    this._highlightedStop = null;
    this._unbindGestures = null;
    this._rafId = 0;
    this._lastTime = performance.now();
    this._elapsed = 0;
    this._activeProfileKey = 'woyou';

    var w = Math.max(containerEl ? containerEl.clientWidth : 0, 1280);
    var h = Math.max(containerEl ? containerEl.clientHeight : 0, 720);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!this.renderer || !this.renderer.getContext()) throw new Error('WebGL context unavailable');
    setRendererOutputSRGB(THREE, this.renderer);
    this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.touchAction = 'none';

    if (containerEl) {
      containerEl.innerHTML = '';
      containerEl.appendChild(this.renderer.domElement);
    }

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(DEFAULT_COLORS.bgTint);

    this.camera = new THREE.PerspectiveCamera(EXTERIOR_FOV, w / h, 0.2, 380);
    this.camera.position.set(EXTERIOR_CAM_POS[0], EXTERIOR_CAM_POS[1], EXTERIOR_CAM_POS[2]);
    this.camera.lookAt(EXTERIOR_CAM_TARGET[0], EXTERIOR_CAM_TARGET[1], EXTERIOR_CAM_TARGET[2]);

    this._fallbackBlankTex = this._trackTexture(createSolidTexture(THREE, 255, 255, 255, 0, false));
    this._fallbackWhiteTex = this._trackTexture(createSolidTexture(THREE, 255, 255, 255, 255, true));
    this._fallbackSilkTex = this._trackTexture(createSolidTexture(THREE, 178, 165, 122, 255, false));
    this._fallbackDepthTex = this._trackTexture(createSolidTexture(THREE, 90, 90, 90, 255, true));
    this._fallbackCunfaTex = this._trackTexture(createSolidTexture(THREE, 255, 255, 255, 0, false));

    this._camAnim = {
      active: false, kind: 'none', elapsed: 0, duration: 3.0,
      posCurve: null, targetCurve: null,
      startWalkT: 0.0, endWalkT: 0.0, startUnfoldT: 0.0, endUnfoldT: 0.0,
      startFov: EXTERIOR_FOV, endFov: EXTERIOR_FOV, bobAmp: 0.05
    };

    this._cruise = { active: false, elapsed: 0, duration: 32.0, lastNotifiedStep: -1 };

    function makeStateObj(THREEObj) {
      return {
        camPos: new THREEObj.Vector3(EXTERIOR_CAM_POS[0], EXTERIOR_CAM_POS[1], EXTERIOR_CAM_POS[2]),
        camTarget: new THREEObj.Vector3(EXTERIOR_CAM_TARGET[0], EXTERIOR_CAM_TARGET[1], EXTERIOR_CAM_TARGET[2]),
        fov: EXTERIOR_FOV, unrollT: 1.0, unfoldT: 0.0,
        fogColor: new THREEObj.Color(DEFAULT_COLORS.fog),
        fogNear: 14.0, fogFar: 64.0, fogStrength: 0.16,
        bgTint: new THREEObj.Color(DEFAULT_COLORS.bgTint),
        peakScaleY: 1.0, peakTiltZ: 0.0, depthSpread: 1.0,
        pingyuanMix: 0.0, shenyuanMix: 0.0,
        tintColor: new THREEObj.Color(DEFAULT_COLORS.inkTint),
        tintStrength: 0.0, contrastBoost: 1.04,
        qinglvMode: 0.0, cornerVoid: 0.0, yuanFade: 0.0, weijinSoften: 0.0,
        weijinAlpha: 0.0, calligraphyAlpha: 0.0,
        cunfaStrength: 0.0, cunfaTint: new THREEObj.Color('#2e2b26'),
        walkT: 0.0, dragYaw: 0.0, dragPitch: 0.0, zoomOffset: 0.0
      };
    }
    this._current = makeStateObj(THREE);
    this._current.unrollT = 0.08;
    this._target = makeStateObj(THREE);

    this._layers = {};
    this._worldProps = [];
    this._sortBuffer = [];
    this._envPanoramaMesh = null;
    this._terrainMesh = null;
    this._woyou3D = null;
    this._clouds = [];
    this._waterfalls = [];
    this._summitBirds = [];
    this._riverBirds = [];
    this._petals = [];
    this._woyouBeacons = [];
    this._beaconHitTargets = [];
    this._dragonBeads = [];
    this._sanyuanRays = {};
    this._camFwd = new THREE.Vector3();
    this._tmpDiff = new THREE.Vector3();

    this._buildCoreScrollWorld();
    this._buildAtmosphere();
    this._buildWoyouGroup();
    this._buildSanyuanGroup();
    this._buildDynastyGuideGroup();
    this._bindEvents();

    this._applyFrameState(0.0);
    this.renderer.render(this.scene, this.camera);
    if (this._pendingLoads === 0 && !this._readyFired) {
      this._readyFired = true;
      if (typeof this.callbacks.onReady === 'function') this.callbacks.onReady();
    }
    this._animateLoop();
  }

  WebGLWorldImpl.prototype._trackTexture = function (tex) { this._textures.push(tex); return tex; };
  WebGLWorldImpl.prototype._trackGeometry = function (geom) { this._geometries.push(geom); return geom; };
  WebGLWorldImpl.prototype._trackMaterial = function (mat) { this._materials.push(mat); return mat; };

  WebGLWorldImpl.prototype._loadTexture = function (assetKey, fallbackTex, isData, onLoaded) {
    var THREE = this.THREE;
    var url = this.assetMap[assetKey];
    if (!url || typeof Image === 'undefined') return fallbackTex;

    var tex = this._trackTexture(new THREE.Texture());
    if (isData) applyLinearColorSpace(THREE, tex);
    else applySRGB(THREE, tex);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;

    var self = this;
    this._pendingLoads += 1;
    var finished = false;
    function markLoaded() {
      if (finished || self._disposed) return;
      finished = true;
      self._pendingLoads = Math.max(0, self._pendingLoads - 1);
      if (self._pendingLoads === 0 && !self._readyFired) {
        self._readyFired = true;
        if (typeof self.callbacks.onReady === 'function') self.callbacks.onReady();
      }
    }

    var img = new Image();
    img.onload = function () {
      if (self._disposed) return;
      tex.image = img;
      tex.needsUpdate = true;
      if (typeof onLoaded === 'function' && img.width > 0 && img.height > 0) onLoaded(img.width / img.height, tex);
      markLoaded();
    };
    img.onerror = function () { markLoaded(); };
    img.src = url;
    return tex;
  };

  WebGLWorldImpl.prototype._getPropTexturePair = function (assetName) {
    if (this._propTexCache[assetName]) return this._propTexCache[assetName];
    var entry = {
      rgb: this._fallbackSilkTex,
      alpha: this._fallbackWhiteTex,
      callbacksRgb: [],
      callbacksAlpha: []
    };
    this._propTexCache[assetName] = entry;
    var rgbTex = this._loadTexture(assetName, this._fallbackSilkTex, false, function () {
      entry.rgb = rgbTex;
      for (var i = 0; i < entry.callbacksRgb.length; i++) entry.callbacksRgb[i](rgbTex);
    });
    var alphaTex = this._loadTexture(assetName + '_alpha', this._fallbackWhiteTex, true, function () {
      entry.alpha = alphaTex;
      for (var j = 0; j < entry.callbacksAlpha.length; j++) entry.callbacksAlpha[j](alphaTex);
    });
    return entry;
  };

  WebGLWorldImpl.prototype._buildCoreScrollWorld = function () {
    var THREE = this.THREE;
    var self = this;

    // 1. Far antique silk sky dome wall (z = -56)
    var bgGeom = this._trackGeometry(new THREE.PlaneGeometry(260.0, 180.0, 1, 1));
    var bgMat = this._trackMaterial(new THREE.MeshBasicMaterial({
      map: this._fallbackSilkTex, color: new THREE.Color(DEFAULT_COLORS.bgTint), depthWrite: false
    }));
    var bgMesh = new THREE.Mesh(bgGeom, bgMat);
    bgMesh.position.set(0.0, 6.0, -56.0);
    bgMesh.renderOrder = 0;
    this.scene.add(bgMesh);
    var bgTex = this._loadTexture('bg_silk_paper', this._fallbackSilkTex, false, function () {
      bgMat.map = bgTex; bgMat.needsUpdate = true;
      if (self._terrainMesh && self._terrainMesh.material && self._terrainMesh.material.uniforms) {
        self._terrainMesh.material.uniforms.uSilkMap.value = bgTex;
      }
      if (self._woyou3D) self._woyou3D.setSilkTexture(bgTex);
    });
    this._layers.backdrop = bgMesh;

    // 1a. True 3D Volumetric Aerial Drone World for Act 1 (卧游入画 — 三向映射水墨山体 + 名画真迹与工笔叙事人物!)
    if (global.Woyou3DWorld) {
      this._woyou3D = new global.Woyou3DWorld(THREE, this.scene, {
        fallbackSilk: this._fallbackSilkTex,
        fallbackWhite: this._fallbackWhiteTex,
        fallbackBlank: this._fallbackBlankTex,
        getPropPair: function (name) { return self._getPropTexturePair(name); }
      });
    }

    // 1b. Curved Wide Far Horizon Cyclorama (smoothly blends Northern Song distant haze <-> Pingyuan luminous lake horizon!)
    var panoGeom = this._trackGeometry(new THREE.PlaneGeometry(124.0, 66.0, 28, 1));
    var panoPos = panoGeom.attributes.position;
    for (var pv = 0; pv < panoPos.count; pv++) {
      var pxP = panoPos.getX(pv);
      panoPos.setZ(pv, Math.pow(Math.abs(pxP) / 62.0, 2.0) * 18.0);
    }
    panoPos.needsUpdate = true;
    var panoCsChunk = getColorspaceChunk(THREE);
    var panoMat = this._trackMaterial(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: this._fallbackSilkTex },
        uPingyuanMap: { value: this._fallbackSilkTex },
        uPingyuanMix: { value: 0.0 },
        uOpacity: { value: 0.0 },
        uFogColor: { value: new THREE.Color(DEFAULT_COLORS.fog) },
        uTintColor: { value: new THREE.Color(DEFAULT_COLORS.inkTint) },
        uTintStrength: { value: 0.0 }
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'uniform sampler2D uMap;',
        'uniform sampler2D uPingyuanMap;',
        'uniform float uPingyuanMix;',
        'uniform float uOpacity;',
        'uniform vec3 uFogColor;',
        'uniform vec3 uTintColor;',
        'uniform float uTintStrength;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec3 baseLin = texture2D(uMap, vUv).rgb;',
        '  vec3 pingLin = texture2D(uPingyuanMap, vUv).rgb;',
        '  vec3 texLin = mix(baseLin, pingLin, clamp(uPingyuanMix, 0.0, 1.0));',
        '  vec3 srgb = clamp(pow(max(texLin, vec3(0.0001)), vec3(1.0 / 2.2)) * mix(1.05, 1.02, uPingyuanMix), 0.0, 1.0);',
        '  vec3 tintSrgb = pow(max(uTintColor, vec3(0.0001)), vec3(1.0 / 2.2));',
        '  vec3 glazed = mix(srgb, srgb * (0.62 + 0.58 * tintSrgb) + tintSrgb * 0.10, uTintStrength);',
        '  vec3 linCol = pow(max(glazed, vec3(0.0)), vec3(2.2));',
        '  linCol = mix(linCol, uFogColor, mix(0.24, 0.05, uPingyuanMix));',
        '  float edgeX = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);',
        '  float edgeY = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);',
        '  float a = clamp(uOpacity * edgeX * edgeY, 0.0, 1.0);',
        '  if (a < 0.005) discard;',
        '  gl_FragColor = vec4(linCol, a);',
        '  ' + panoCsChunk,
        '}'
      ].join('\n')
    }));
    var panoMesh = new THREE.Mesh(panoGeom, panoMat);
    panoMesh.position.set(0.0, 6.2, -45.5);
    panoMesh.renderOrder = 1;
    panoMesh.visible = false;
    this.scene.add(panoMesh);
    this._envPanoramaMesh = panoMesh;
    var panoTex = this._loadTexture('env_wide_valley_panorama', this._fallbackSilkTex, false, function () {
      panoMat.uniforms.uMap.value = panoTex;
    });
    var pingTex = this._loadTexture('env_pingyuan_horizon', this._fallbackSilkTex, false, function () {
      panoMat.uniforms.uPingyuanMap.value = pingTex;
    });

    // 2. Real 3D Sculpted River-Valley & Winding Stone Footpath Terrain (flattens into mirror lake in 平远!)
    var terrainGeom = this._trackGeometry(new THREE.PlaneGeometry(160.0, 128.0, 72, 60));
    terrainGeom.rotateX(-Math.PI * 0.5);
    var terrainMat = this._trackMaterial(createValleyTerrainMaterial(THREE, this._fallbackSilkTex));
    var terrainMesh = new THREE.Mesh(terrainGeom, terrainMat);
    terrainMesh.position.set(0.0, -6.0, -4.0);
    terrainMesh.renderOrder = 2;
    terrainMesh.visible = false;
    this.scene.add(terrainMesh);
    this._terrainMesh = terrainMesh;

    // 3. Intact Flat Authentic 1072 Hanging Scroll + Physical Wooden Rollers (unfoldT = 0 & Act 4 Dynasty)
    var heroGeom = this._trackGeometry(new THREE.PlaneGeometry(HERO_WIDTH, HERO_HEIGHT, 24, 36));
    var heroMat = this._trackMaterial(createFlatScrollMaterial(THREE, this._fallbackSilkTex, this._fallbackCunfaTex));
    var heroMesh = new THREE.Mesh(heroGeom, heroMat);
    heroMesh.position.set(0.0, 0.0, 0.0);
    heroMesh.renderOrder = 45;
    this.scene.add(heroMesh);
    this._layers.heroScroll = heroMesh;
    var heroTex = this._loadTexture('zaochuntu_authentic_web', this._fallbackSilkTex, false, function () {
      heroMat.uniforms.uMap.value = heroTex;
      if (self._woyou3D && typeof self._woyou3D.setAuthenticTexture === 'function') {
        self._woyou3D.setAuthenticTexture(heroTex);
      }
    });

    this._rollerGroup = new THREE.Group();
    this.scene.add(this._rollerGroup);
    var rodMat = this._trackMaterial(new THREE.MeshBasicMaterial({ color: new THREE.Color('#4a3827'), transparent: true, opacity: 0.94 }));
    var jadeMat = this._trackMaterial(new THREE.MeshBasicMaterial({ color: new THREE.Color('#d8cfb4'), transparent: true, opacity: 0.94 }));
    var topRod = new THREE.Mesh(this._trackGeometry(new THREE.CylinderGeometry(0.16, 0.16, HERO_WIDTH + 1.2, 12)), rodMat);
    topRod.rotation.z = Math.PI * 0.5;
    topRod.position.set(0.0, HERO_HEIGHT * 0.5 + 0.14, 0.15);
    topRod.renderOrder = 46;
    this._rollerGroup.add(topRod);

    this._bottomRoller = new THREE.Group();
    var botShaft = new THREE.Mesh(this._trackGeometry(new THREE.CylinderGeometry(0.32, 0.32, HERO_WIDTH + 0.7, 16)), rodMat);
    botShaft.rotation.z = Math.PI * 0.5;
    botShaft.renderOrder = 46;
    this._bottomRoller.add(botShaft);
    var capL = new THREE.Mesh(this._trackGeometry(new THREE.CylinderGeometry(0.24, 0.24, 0.75, 12)), jadeMat);
    capL.rotation.z = Math.PI * 0.5;
    capL.position.set(-(HERO_WIDTH * 0.5 + 0.65), 0, 0);
    capL.renderOrder = 46;
    var capR = capL.clone();
    capR.position.set(HERO_WIDTH * 0.5 + 0.65, 0, 0);
    this._bottomRoller.add(capL, capR);
    this._bottomRoller.position.set(0.0, -HERO_HEIGHT * 0.5 - 0.16, 0.32);
    this._rollerGroup.add(this._bottomRoller);
    this._rollerMats = [rodMat, jadeMat];

    // 4. Individual 3D Northern Song Ink Props (38 independently placed 3D objects sharing 13 cutout textures!)
    var summitDepthTex = this._loadTexture('obj_main_summit_depth', this._fallbackDepthTex, true, function () {
      for (var d = 0; d < self._worldProps.length; d++) {
        if (self._worldProps[d].spec.isSummit) {
          self._worldProps[d].mesh.material.uniforms.uDepthMap.value = summitDepthTex;
        }
      }
      if (self._woyou3D && typeof self._woyou3D.setSummitDepthTexture === 'function') {
        self._woyou3D.setSummitDepthTexture(summitDepthTex);
      }
    });
    if (this._woyou3D && typeof this._woyou3D.setSummitDepthTexture === 'function') {
      this._woyou3D.setSummitDepthTexture(summitDepthTex);
    }

    for (var i = 0; i < PROP_SPECS.length; i++) {
      (function (spec, idx) {
        var segX = spec.isSummit ? 64 : (spec.windAmp > 0 ? 8 : 2);
        var segY = spec.isSummit ? 56 : (spec.windAmp > 0 ? 10 : 2);
        var geom = self._trackGeometry(new THREE.PlaneGeometry(spec.size[0], spec.size[1], segX, segY));
        var texPair = self._getPropTexturePair(spec.asset);
        var mat = self._trackMaterial(createPropMaterial(
          THREE,
          texPair.rgb,
          texPair.alpha,
          spec.isSummit ? summitDepthTex : self._fallbackDepthTex,
          self._fallbackCunfaTex,
          spec
        ));
        texPair.callbacksRgb.push(function (tRgb) { mat.uniforms.uMap.value = tRgb; });
        texPair.callbacksAlpha.push(function (tAlp) { mat.uniforms.uAlphaMap.value = tAlp; });

        var mesh = new THREE.Mesh(geom, mat);
        mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
        mesh.rotation.y = spec.rotY || 0.0;
        mesh.visible = false;
        self.scene.add(mesh);

        var initProf = resolvePropProfile(spec, 'woyou');
        var propEntry = {
          spec: spec,
          mesh: mesh,
          basePos: new THREE.Vector3(spec.pos[0], spec.pos[1], spec.pos[2]),
          curOp: initProf.op, tgtOp: initProf.op,
          curBright: initProf.bright, tgtBright: initProf.bright,
          curXOff: initProf.xOff, tgtXOff: initProf.xOff,
          curYOff: initProf.yOff, tgtYOff: initProf.yOff,
          curZOff: initProf.zOff, tgtZOff: initProf.zOff,
          curScale: initProf.scale, tgtScale: initProf.scale,
          sortKey: 0
        };
        self._worldProps.push(propEntry);
        self._sortBuffer.push(propEntry);
        if (spec.isSummit) self._layers.mainPeak = mesh;
      })(PROP_SPECS[i], i);
    }

    // 5. Act 4 Overlay Layers: Wei-Jin scholars + Yuan calligraphy/seal
    var weijinVeilCanvas = document.createElement('canvas');
    weijinVeilCanvas.width = 256; weijinVeilCanvas.height = 192;
    var wvCtx = weijinVeilCanvas.getContext('2d');
    if (wvCtx) {
      var wvGrad = wvCtx.createRadialGradient(118, 108, 0, 118, 108, 118);
      wvGrad.addColorStop(0, 'rgba(218, 202, 162, 0.84)');
      wvGrad.addColorStop(0.55, 'rgba(208, 192, 152, 0.56)');
      wvGrad.addColorStop(1, 'rgba(208, 192, 152, 0.0)');
      wvCtx.fillStyle = wvGrad;
      wvCtx.fillRect(0, 0, 256, 192);
    }
    var weijinVeilTex = this._trackTexture(new THREE.CanvasTexture(weijinVeilCanvas));
    applySRGB(THREE, weijinVeilTex);
    var weijinVeilMesh = new THREE.Mesh(
      this._trackGeometry(new THREE.PlaneGeometry(14.5, 10.8, 1, 1)),
      this._trackMaterial(new THREE.MeshBasicMaterial({ map: weijinVeilTex, transparent: true, opacity: 0.0, depthWrite: false }))
    );
    weijinVeilMesh.position.set(0.0, -0.6, 11.2);
    weijinVeilMesh.renderOrder = 48;
    weijinVeilMesh.visible = false;
    this.scene.add(weijinVeilMesh);
    this._weijinVeilMesh = weijinVeilMesh;

    var weijinMat = this._trackMaterial(new THREE.MeshBasicMaterial({
      map: this._fallbackBlankTex, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide
    }));
    var weijinMesh = new THREE.Mesh(this._trackGeometry(new THREE.PlaneGeometry(12.8 * (960 / 717), 12.8, 1, 1)), weijinMat);
    weijinMesh.position.set(0.0, -0.5, 11.4);
    weijinMesh.renderOrder = 49;
    weijinMesh.visible = false;
    this.scene.add(weijinMesh);
    var weijinTex = this._loadTexture('layer_weijin_figures', this._fallbackBlankTex, false, function (aspect) {
      weijinMat.map = weijinTex; weijinMat.needsUpdate = true; weijinMesh.scale.x = aspect / (960 / 717);
    });
    this._layers.weijinFigures = weijinMesh;

    var yuanMat = this._trackMaterial(new THREE.MeshBasicMaterial({
      map: this._fallbackBlankTex, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide
    }));
    var yuanMesh = new THREE.Mesh(this._trackGeometry(new THREE.PlaneGeometry(8.4 * (1024 / 768), 8.4, 1, 1)), yuanMat);
    yuanMesh.position.set(0.0, 2.8, 8.2);
    yuanMesh.renderOrder = 50;
    yuanMesh.visible = false;
    this.scene.add(yuanMesh);
    var yuanTex = this._loadTexture('layer_yuan_calligraphy', this._fallbackBlankTex, false, function (aspect) {
      yuanMat.map = yuanTex; yuanMat.needsUpdate = true; yuanMesh.scale.x = aspect / (1024 / 768);
    });
    this._layers.yuanCalligraphy = yuanMesh;
  };

  WebGLWorldImpl.prototype._buildAtmosphere = function () {
    var THREE = this.THREE;
    var self = this;

    // 1. Volumetric inter-tier valley mist ribbons (dynamically sorted with 3D props!)
    var cloudAspect = 960 / 536;
    var cloudTex = this._loadTexture('layer_cloud_wisp', this._fallbackBlankTex, false, function (aspect) {
      for (var c = 0; c < self._clouds.length; c++) {
        var cm = self._clouds[c];
        cm.material.map = cloudTex;
        cm.material.needsUpdate = true;
        cm.scale.x = aspect / cloudAspect;
      }
      if (self._woyou3D) self._woyou3D.setCloudTexture(cloudTex);
    });

    for (var i = 0; i < CLOUD_SPECS.length; i++) {
      var spec = CLOUD_SPECS[i];
      var geom = this._trackGeometry(new THREE.PlaneGeometry(spec.height * cloudAspect * 1.45, spec.height, 1, 1));
      var mat = this._trackMaterial(new THREE.MeshBasicMaterial({
        map: this._fallbackBlankTex, color: new THREE.Color('#eee5cb'), transparent: true, opacity: 0.0, depthWrite: false
      }));
      var mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(spec.x, spec.y, spec.z);
      mesh.userData = {
        baseX: spec.x, baseY: spec.y, baseZ: spec.z, speed: spec.speed, phase: spec.phase,
        baseOpacity: spec.opacity, shenyuanBoost: spec.shenyuanBoost || 1.0, pingyuanFade: spec.pingyuanFade || 0.2
      };
      this.scene.add(mesh);
      this._clouds.push(mesh);
      this._sortBuffer.push({ isCloud: true, mesh: mesh, sortKey: 0 });
    }

    // 2. Cascading twin waterfalls aligned right onto waterfall_gorge
    var wfTex = this._trackTexture(new THREE.CanvasTexture(createWaterfallMistCanvas()));
    applySRGB(THREE, wfTex);
    var wfGeom = this._trackGeometry(new THREE.PlaneGeometry(1.15, 1.95, 1, 1));
    for (var w = 0; w < WATERFALL_SPECS.length; w++) {
      var ws = WATERFALL_SPECS[w];
      var wfMat = this._trackMaterial(new THREE.MeshBasicMaterial({
        map: wfTex, color: new THREE.Color('#f4eedb'), transparent: true, opacity: 0.0, depthWrite: false
      }));
      var wfMesh = new THREE.Mesh(wfGeom, wfMat);
      wfMesh.position.set(ws.x, ws.yTop, ws.z);
      wfMesh.scale.setScalar(ws.scale);
      wfMesh.userData = { x: ws.x, yTop: ws.yTop, yBot: ws.yBot, z: ws.z, phase: ws.phase };
      this.scene.add(wfMesh);
      this._waterfalls.push(wfMesh);
      this._sortBuffer.push({ isWaterfall: true, mesh: wfMesh, sortKey: 0 });
    }

    // 3. Circling Summit Birds + Skimming Spring Creek Birds
    var birdGeom = this._trackGeometry(createBirdGeometry(THREE));
    var birdMat = this._trackMaterial(new THREE.MeshBasicMaterial({
      color: new THREE.Color('#28241e'), transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide
    }));
    for (var sb = 0; sb < SUMMIT_BIRD_SPECS.length; sb++) {
      var sbs = SUMMIT_BIRD_SPECS[sb];
      var sMesh = new THREE.Mesh(birdGeom, birdMat);
      sMesh.scale.setScalar(sbs.scale);
      sMesh.renderOrder = 42;
      sMesh.userData = sbs;
      this.scene.add(sMesh);
      this._summitBirds.push(sMesh);
    }
    for (var rb = 0; rb < RIVER_BIRD_SPECS.length; rb++) {
      var rbs = RIVER_BIRD_SPECS[rb];
      var rMesh = new THREE.Mesh(birdGeom, birdMat);
      rMesh.scale.setScalar(rbs.scale);
      rMesh.renderOrder = 42;
      rMesh.userData = rbs;
      this.scene.add(rMesh);
      this._riverBirds.push(rMesh);
    }

    // 4. Drifting leaves/petals gliding along the foreground meandering river surface (y = -5.92)
    var petalGeom = this._trackGeometry(new THREE.CircleGeometry(0.11, 6));
    var petalMat = this._trackMaterial(new THREE.MeshBasicMaterial({
      color: new THREE.Color('#5a4630'), transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide
    }));
    for (var p = 0; p < 10; p++) {
      var pm = new THREE.Mesh(petalGeom, petalMat);
      pm.rotation.x = -Math.PI * 0.5;
      pm.renderOrder = 3;
      pm.userData = { phase: p / 10.0, laneX: -3.8 + (p % 5) * 0.9, speed: 0.045 + (p % 3) * 0.012 };
      this.scene.add(pm);
      this._petals.push(pm);
    }
  };

  WebGLWorldImpl.prototype._buildWoyouGroup = function () {
    var THREE = this.THREE;
    var stops = this.data.WOYOU_STOPS || [];
    var steps = this.data.WOYOU_WALK_STEPS || [];

    this._woyouGroup = new THREE.Group();
    this.scene.add(this._woyouGroup);
    this._woyouGuideGroup = new THREE.Group();
    this._woyouGuideGroup.visible = false;
    this._woyouGroup.add(this._woyouGuideGroup);

    // True Aerial Drone Flight Path over the 3D Volumetric Early Spring Landscape (自下而上、由近及远航拍动线):
    // Overview -> Step 0 (Low drone over thawed river entrance: left returning family + right net-mending fishermen)
    // -> Step 1 (Bank left over twin pines & bare crab-claw trees to view left river valley & cottages)
    // -> Step 2 (Bank right around sculpted central dragon ridge to trace Three-Tier Waterfall & cliffside plankways)
    // -> Step 3 (Soar through steaming mid-mountain cloud belt to reveal hidden Song mountain pavilions & monumental peak!)
    var s0 = steps[0] || { cameraPos: [-0.8, 8.2, 52.0], cameraTarget: [-0.5, 6.6, 22.0] };
    var s1 = steps[1] || { cameraPos: [-6.5, 13.5, 27.5], cameraTarget: [-22.5, 4.2, -6.5] };
    var s2 = steps[2] || { cameraPos: [4.2, 13.2, 11.5], cameraTarget: [18.8, 10.8, -14.5] };
    var s3 = steps[3] || { cameraPos: [10.5, 18.8, -1.0], cameraTarget: [24.2, 16.5, -18.8] };

    this._walkCamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(EXTERIOR_CAM_POS[0], EXTERIOR_CAM_POS[1], EXTERIOR_CAM_POS[2]),
      new THREE.Vector3(-0.6, 5.8, 43.0),
      new THREE.Vector3(s0.cameraPos[0], s0.cameraPos[1], s0.cameraPos[2]),
      new THREE.Vector3(-5.0, 11.4, 38.0),
      new THREE.Vector3(s1.cameraPos[0], s1.cameraPos[1], s1.cameraPos[2]),
      new THREE.Vector3(-0.5, 14.8, 19.5),
      new THREE.Vector3(s2.cameraPos[0], s2.cameraPos[1], s2.cameraPos[2]),
      new THREE.Vector3(7.5, 16.5, 4.8),
      new THREE.Vector3(s3.cameraPos[0], s3.cameraPos[1], s3.cameraPos[2])
    ]);
    this._walkLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(EXTERIOR_CAM_TARGET[0], EXTERIOR_CAM_TARGET[1], EXTERIOR_CAM_TARGET[2]),
      new THREE.Vector3(-0.6, 4.0, 24.0),
      new THREE.Vector3(s0.cameraTarget[0], s0.cameraTarget[1], s0.cameraTarget[2]),
      new THREE.Vector3(-13.5, 4.0, 12.0),
      new THREE.Vector3(s1.cameraTarget[0], s1.cameraTarget[1], s1.cameraTarget[2]),
      new THREE.Vector3(4.5, 8.6, -8.5),
      new THREE.Vector3(s2.cameraTarget[0], s2.cameraTarget[1], s2.cameraTarget[2]),
      new THREE.Vector3(21.8, 13.8, -16.8),
      new THREE.Vector3(s3.cameraTarget[0], s3.cameraTarget[1], s3.cameraTarget[2])
    ]);

    this._cruise.duration = 36.0;
    this._cruiseCamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -0.1, 30.2),
      new THREE.Vector3(s0.cameraPos[0], s0.cameraPos[1], s0.cameraPos[2]),
      new THREE.Vector3(-5.2, 11.5, 37.5),
      new THREE.Vector3(s1.cameraPos[0], s1.cameraPos[1], s1.cameraPos[2]),
      new THREE.Vector3(-0.2, 15.0, 19.5),
      new THREE.Vector3(s2.cameraPos[0], s2.cameraPos[1], s2.cameraPos[2]),
      new THREE.Vector3(s3.cameraPos[0], s3.cameraPos[1], s3.cameraPos[2]),
      new THREE.Vector3(-1.5, 31.0, 19.0)
    ]);
    this._cruiseLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -0.1, 0.0),
      new THREE.Vector3(s0.cameraTarget[0], s0.cameraTarget[1], s0.cameraTarget[2]),
      new THREE.Vector3(-13.5, 4.0, 12.0),
      new THREE.Vector3(s1.cameraTarget[0], s1.cameraTarget[1], s1.cameraTarget[2]),
      new THREE.Vector3(5.0, 8.6, -8.5),
      new THREE.Vector3(s2.cameraTarget[0], s2.cameraTarget[1], s2.cameraTarget[2]),
      new THREE.Vector3(s3.cameraTarget[0], s3.cameraTarget[1], s3.cameraTarget[2]),
      new THREE.Vector3(0.0, 26.0, -45.0)
    ]);

    var anchorVectors = [
      new THREE.Vector3(EXTERIOR_CAM_POS[0], EXTERIOR_CAM_POS[1], EXTERIOR_CAM_POS[2]),
      new THREE.Vector3(s0.cameraPos[0], s0.cameraPos[1], s0.cameraPos[2]),
      new THREE.Vector3(s1.cameraPos[0], s1.cameraPos[1], s1.cameraPos[2]),
      new THREE.Vector3(s2.cameraPos[0], s2.cameraPos[1], s2.cameraPos[2]),
      new THREE.Vector3(s3.cameraPos[0], s3.cameraPos[1], s3.cameraPos[2])
    ];
    this._walkAnchorCurveU = [0.0];
    for (var a = 1; a < anchorVectors.length - 1; a++) {
      var bestU = a / 4, bestD = Infinity;
      for (var sample = 0; sample <= 240; sample++) {
        var u = sample / 240;
        var dSq = this._walkCamCurve.getPointAt(u).distanceToSquared(anchorVectors[a]);
        if (dSq < bestD) { bestD = dSq; bestU = u; }
      }
      var lo = Math.max(0.0, bestU - 1 / 240), hi = Math.min(1.0, bestU + 1 / 240);
      for (var refine = 0; refine < 14; refine++) {
        var m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
        if (this._walkCamCurve.getPointAt(m1).distanceToSquared(anchorVectors[a]) <
            this._walkCamCurve.getPointAt(m2).distanceToSquared(anchorVectors[a])) hi = m2;
        else lo = m1;
      }
      this._walkAnchorCurveU.push((lo + hi) * 0.5);
    }
    this._walkAnchorCurveU.push(1.0);

    var curvePoints = stops.length >= 4 ? [
      new THREE.Vector3(stops[0].worldPos[0], stops[0].worldPos[1], stops[0].worldPos[2]),
      new THREE.Vector3(-5.0, 5.5, 22.0),
      new THREE.Vector3(stops[1].worldPos[0], stops[1].worldPos[1], stops[1].worldPos[2]),
      new THREE.Vector3(4.5, 8.0, 5.0),
      new THREE.Vector3(stops[2].worldPos[0], stops[2].worldPos[1], stops[2].worldPos[2]),
      new THREE.Vector3(stops[3].worldPos[0], stops[3].worldPos[1], stops[3].worldPos[2])
    ] : [
      new THREE.Vector3(-10.8, 2.2, 32.0), new THREE.Vector3(-15.2, 3.6, 10.2),
      new THREE.Vector3(16.5, 9.6, -9.5), new THREE.Vector3(22.2, 16.5, -21.2)
    ];
    this._dragonCurve = new THREE.CatmullRomCurve3(curvePoints);

    var tubeMesh = new THREE.Mesh(
      this._trackGeometry(new THREE.TubeGeometry(this._dragonCurve, 36, 0.06, 4, false)),
      this._trackMaterial(new THREE.MeshBasicMaterial({ color: new THREE.Color('#df9b3c'), transparent: true, opacity: 0.72, depthWrite: false, depthTest: false }))
    );
    tubeMesh.renderOrder = 52;
    this._woyouGuideGroup.add(tubeMesh);

    var beadGeom = this._trackGeometry(new THREE.OctahedronGeometry(0.12, 0));
    var beadMat = this._trackMaterial(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe5a0'), transparent: true, opacity: 0.88, depthWrite: false, depthTest: false }));
    for (var b = 0; b < 6; b++) {
      var bead = new THREE.Mesh(beadGeom, beadMat);
      bead.renderOrder = 53;
      bead.userData.offset = b / 6;
      this._woyouGuideGroup.add(bead);
      this._dragonBeads.push(bead);
    }

    var glowTex = this._trackTexture(new THREE.CanvasTexture(createFireflyGlowCanvas()));
    applySRGB(THREE, glowTex);
    var coreGeom = this._trackGeometry(new THREE.OctahedronGeometry(0.11, 0));
    for (var s = 0; s < stops.length; s++) {
      var stop = stops[s];
      var holder = new THREE.Group();
      holder.position.set(stop.worldPos[0], stop.worldPos[1], stop.worldPos[2]);

      var core = new THREE.Mesh(coreGeom, this._trackMaterial(new THREE.MeshBasicMaterial({
        color: new THREE.Color('#f2c86c'), transparent: true, opacity: 0.88, depthWrite: false, depthTest: false
      })));
      core.renderOrder = 54;
      core.userData.stopId = stop.id;
      holder.add(core);

      var halo = new THREE.Sprite(this._trackMaterial(new THREE.SpriteMaterial({
        map: glowTex, transparent: true, opacity: 0.86, depthWrite: false, depthTest: false
      })));
      halo.scale.set(1.35, 1.35, 1.35);
      halo.renderOrder = 53;
      halo.userData.stopId = stop.id;
      holder.add(halo);

      var idleTex = this._trackTexture(new THREE.CanvasTexture(createSealBadgeCanvas(stop.seal, false)));
      applySRGB(THREE, idleTex);
      var activeTex = this._trackTexture(new THREE.CanvasTexture(createSealBadgeCanvas(stop.seal, true)));
      applySRGB(THREE, activeTex);

      var sprite = new THREE.Sprite(this._trackMaterial(new THREE.SpriteMaterial({
        map: idleTex, transparent: true, opacity: 0.0, depthWrite: false, depthTest: false
      })));
      sprite.position.set(0, 1.85, 0);
      sprite.scale.set(2.85, 2.85, 2.85);
      sprite.renderOrder = 55;
      sprite.visible = false;
      sprite.userData.stopId = stop.id;
      holder.add(sprite);

      this._woyouGroup.add(holder);
      this._woyouBeacons.push({ id: stop.id, index: s, holder: holder, core: core, halo: halo, sprite: sprite, idleTex: idleTex, activeTex: activeTex });
      this._beaconHitTargets.push(core, halo, sprite);
    }
  };

  WebGLWorldImpl.prototype._mapWalkTToCurveU = function (walkT) {
    var t = clamp(walkT, 0.0, 1.0);
    var anchors = this._walkAnchorCurveU || [0.0, 0.25, 0.5, 0.75, 1.0];
    var seg = t * 4.0;
    var idx = Math.min(3, Math.floor(seg));
    return lerp(anchors[idx], anchors[idx + 1], seg - idx);
  };

  WebGLWorldImpl.prototype._buildSanyuanGroup = function () {
    var THREE = this.THREE;
    this._sanyuanGuideGroup = new THREE.Group();
    this._sanyuanGuideGroup.visible = false;
    this.scene.add(this._sanyuanGuideGroup);

    var modes = this.data.SANYUAN_MODES || [];
    var coneGeom = this._trackGeometry(new THREE.ConeGeometry(0.28, 0.85, 6));
    var labels = { gaoyuan: '高远 · 自山下仰山巅', shenyuan: '深远 · 自山前窥山后', pingyuan: '平远 · 自近山望远山' };

    for (var i = 0; i < modes.length; i++) {
      var mode = modes[i];
      if (!mode.sightline || mode.id === 'all') continue;
      var origin = new THREE.Vector3(mode.sightline.origin[0], mode.sightline.origin[1], mode.sightline.origin[2]);
      var target = new THREE.Vector3(mode.sightline.target[0], mode.sightline.target[1], mode.sightline.target[2]);
      var color = new THREE.Color(mode.sightline.color || '#2f5d6b');

      var lineMat = this._trackMaterial(new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false }));
      var line = new THREE.Line(this._trackGeometry(new THREE.BufferGeometry().setFromPoints([origin, target])), lineMat);
      line.renderOrder = 52;
      this._sanyuanGuideGroup.add(line);

      var dir = new THREE.Vector3().subVectors(target, origin).normalize();
      var coneMat = this._trackMaterial(new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
      var cone = new THREE.Mesh(coneGeom, coneMat);
      cone.position.copy(target);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      cone.renderOrder = 53;
      this._sanyuanGuideGroup.add(cone);

      var labelTex = this._trackTexture(new THREE.CanvasTexture(createLabelCanvas(labels[mode.id] || mode.name, 'rgba(248, 241, 224, 0.92)', mode.sightline.color, '#1b1a18')));
      applySRGB(THREE, labelTex);
      var spriteMat = this._trackMaterial(new THREE.SpriteMaterial({ map: labelTex, transparent: true, opacity: 0.94, depthWrite: false, depthTest: false }));
      var sprite = new THREE.Sprite(spriteMat);
      if (mode.id === 'gaoyuan') { sprite.position.set(-5.8, 10.5, -20.0); sprite.scale.set(5.4, 1.0, 1.0); }
      else if (mode.id === 'shenyuan') { sprite.position.set(5.8, 2.5, -6.0); sprite.scale.set(4.0, 0.75, 1.0); }
      else { sprite.position.set(-5.8, -0.5, -6.0); sprite.scale.set(4.6, 0.85, 1.0); }
      sprite.renderOrder = 54;
      this._sanyuanGuideGroup.add(sprite);
      this._sanyuanRays[mode.id] = { lineMat: lineMat, coneMat: coneMat, spriteMat: spriteMat };
    }

    this._gaoyuanAltGuide = new THREE.Group();
    this._gaoyuanAltGuide.visible = false;
    var altPts = [
      new THREE.Vector3(-8.5, -5.2, -23.0), new THREE.Vector3(-8.5, 22.0, -23.0),
      new THREE.Vector3(-9.5, -5.2, -23.0), new THREE.Vector3(-7.5, -5.2, -23.0),
      new THREE.Vector3(-9.5, 8.5, -23.0), new THREE.Vector3(-7.5, 8.5, -23.0),
      new THREE.Vector3(-9.5, 22.0, -23.0), new THREE.Vector3(-7.5, 22.0, -23.0)
    ];
    var altLines = new THREE.LineSegments(
      this._trackGeometry(new THREE.BufferGeometry().setFromPoints(altPts)),
      this._trackMaterial(new THREE.LineBasicMaterial({ color: new THREE.Color('#a83226'), transparent: true, opacity: 0.82, depthWrite: false, depthTest: false }))
    );
    altLines.renderOrder = 52;
    this._gaoyuanAltGuide.add(altLines);
    this._sanyuanGuideGroup.add(this._gaoyuanAltGuide);

    this._shenyuanTierGroup = new THREE.Group();
    this._shenyuanTierGroup.visible = false;
    var shenyuanTiers = [
      { text: '第一重·焦墨前崖夹松', pos: [1.6, -2.5, 15.6], scale: [1.55, 0.30] },
      { text: '第二重·浓墨交错龙脊', pos: [2.4, -0.4, 5.2], scale: [2.25, 0.42] },
      { text: '第三重·雾中飞瀑古寺', pos: [9.0, 0.6, -10.5], scale: [3.20, 0.60] },
      { text: '第四重·层叠云头后峰', pos: [3.4, 4.4, -21.0], scale: [4.20, 0.78] },
      { text: '第五重·重晦苍茫远岫', pos: [8.6, 10.6, -34.0], scale: [5.40, 1.00] }
    ];
    for (var st = 0; st < shenyuanTiers.length; st++) {
      var tier = shenyuanTiers[st];
      var tTex = this._trackTexture(new THREE.CanvasTexture(createLabelCanvas(tier.text, 'rgba(31, 56, 66, 0.88)', '#cfe5ec', '#fbf6ea')));
      applySRGB(THREE, tTex);
      var tSprite = new THREE.Sprite(this._trackMaterial(new THREE.SpriteMaterial({ map: tTex, transparent: true, opacity: 0.92, depthWrite: false, depthTest: false })));
      tSprite.position.set(tier.pos[0], tier.pos[1], tier.pos[2]);
      tSprite.scale.set(tier.scale[0], tier.scale[1], 1.0);
      tSprite.renderOrder = 55;
      this._shenyuanTierGroup.add(tSprite);
    }
    this._sanyuanGuideGroup.add(this._shenyuanTierGroup);
  };

  WebGLWorldImpl.prototype._buildDynastyGuideGroup = function () {
    var THREE = this.THREE;
    this._dynastyGuideGroup = new THREE.Group();
    this._dynastyGuideGroup.visible = false;
    this.scene.add(this._dynastyGuideGroup);

    var frameGeom = this._trackGeometry(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.5, -0.5, 0), new THREE.Vector3(0.5, -0.5, 0),
      new THREE.Vector3(0.5, 0.5, 0), new THREE.Vector3(-0.5, 0.5, 0)
    ]));
    this._dynastyBoxLoop = new THREE.LineLoop(frameGeom, this._trackMaterial(new THREE.LineBasicMaterial({
      color: new THREE.Color('#a83226'), transparent: true, opacity: 0.9, depthWrite: false, depthTest: false
    })));
    this._dynastyBoxLoop.renderOrder = 55;
    this._dynastyGuideGroup.add(this._dynastyBoxLoop);

    this._dynastyFocusSprite = new THREE.Sprite(this._trackMaterial(new THREE.SpriteMaterial({
      map: this._fallbackBlankTex, transparent: true, depthWrite: false, depthTest: false
    })));
    this._dynastyFocusSprite.renderOrder = 56;
    this._dynastyGuideGroup.add(this._dynastyFocusSprite);

    this._dynastyVoidSprite = new THREE.Sprite(this._trackMaterial(new THREE.SpriteMaterial({
      map: this._fallbackBlankTex, transparent: true, depthWrite: false, depthTest: false
    })));
    this._dynastyVoidSprite.renderOrder = 56;
    this._dynastyGuideGroup.add(this._dynastyVoidSprite);
  };

  WebGLWorldImpl.prototype._updateDynastyGuideContent = function (eraObj) {
    if (this.owner.state.dynastyGuideMode === 'dom') return;
    if (!eraObj || !eraObj.visualState || !eraObj.visualState.guideBox) return;
    var THREE = this.THREE;
    var box = eraObj.visualState.guideBox;
    var spanW = 14.0, spanH = 19.0;
    var targetX = (eraObj.visualState.cameraTarget && eraObj.visualState.cameraTarget[0]) || 0;
    var targetY = (eraObj.visualState.cameraTarget && eraObj.visualState.cameraTarget[1]) || 0;
    var cx = targetX + (box.x + box.w * 0.5 - 0.5) * spanW * 0.85;
    var cy = targetY + (0.5 - (box.y + box.h * 0.5)) * spanH * 0.85;
    var bw = Math.max(1.8, box.w * spanW * 0.85), bh = Math.max(1.8, box.h * spanH * 0.85);
    this._dynastyBoxLoop.position.set(cx, cy, 10.6);
    this._dynastyBoxLoop.scale.set(bw, bh, 1.0);

    var focusTex = new THREE.CanvasTexture(createLabelCanvas(box.label || '', 'rgba(168, 50, 38, 0.92)', '#f5e2ae', '#fbf5e8'));
    applySRGB(THREE, focusTex);
    var prevFocus = this._dynastyFocusSprite.material.map;
    this._dynastyFocusSprite.material.map = focusTex;
    this._dynastyFocusSprite.material.needsUpdate = true;
    if (prevFocus && prevFocus !== this._fallbackBlankTex && typeof prevFocus.dispose === 'function') prevFocus.dispose();
    this._dynastyFocusSprite.scale.set(6.4, 1.20, 1.0);
    this._dynastyFocusSprite.position.set(cx, cy + bh * 0.5 + 0.85, 10.8);

    var voidTex = new THREE.CanvasTexture(createLabelCanvas(box.voidLabel || '', 'rgba(47, 93, 107, 0.90)', '#cfe8ee', '#f6fafb'));
    applySRGB(THREE, voidTex);
    var prevVoid = this._dynastyVoidSprite.material.map;
    this._dynastyVoidSprite.material.map = voidTex;
    this._dynastyVoidSprite.material.needsUpdate = true;
    if (prevVoid && prevVoid !== this._fallbackBlankTex && typeof prevVoid.dispose === 'function') prevVoid.dispose();
    this._dynastyVoidSprite.scale.set(6.0, 1.12, 1.0);
    var voidX = eraObj.id === 'nansong' ? targetX - 3.8 : (eraObj.id === 'yuan' ? targetX : (cx > targetX ? targetX - 3.2 : targetX + 3.2));
    var voidY = eraObj.id === 'yuan' ? cy - bh * 0.5 - 0.85 : cy + 1.45;
    this._dynastyVoidSprite.position.set(voidX, voidY, 10.8);
  };

  WebGLWorldImpl.prototype._bindEvents = function () {
    var self = this;
    var dom = this.renderer.domElement;
    function adjustZoom(deltaDist) {
      if (self._cruise.active) self.owner.stopAutoCruise(false);
      var baseDist = self._target.camPos.distanceTo(self._target.camTarget);
      self._target.zoomOffset = clamp(self._target.zoomOffset + deltaDist, MIN_ZOOM_DIST - baseDist, MAX_ZOOM_DIST - baseDist);
    }
    this._unbindGestures = bindPointerGestures(dom, {
      onOrbit: function (dx, dy) {
        if (self._cruise.active) self.owner.stopAutoCruise(false);
        self._target.dragYaw = clamp(self._target.dragYaw - dx * 0.0032, -MAX_YAW, MAX_YAW);
        self._target.dragPitch = clamp(self._target.dragPitch + dy * 0.0024, -MAX_PITCH, MAX_PITCH);
      },
      onPinch: function (deltaDist) { adjustZoom(-deltaDist * 0.035); },
      onWheel: function (deltaY) { adjustZoom(deltaY * 0.01); },
      onTap: function (clientX, clientY) {
        if (self.owner.state.actId === 'woyou') self._raycastBeaconClick(clientX, clientY);
      }
    });
    this._onResize = function () { self._resize(); };
    global.addEventListener('resize', this._onResize);
    if (typeof ResizeObserver === 'function' && this.containerEl) {
      this._resizeObserver = new ResizeObserver(function () { self._resize(); });
      this._resizeObserver.observe(this.containerEl);
    }
  };

  WebGLWorldImpl.prototype._raycastBeaconClick = function (clientX, clientY) {
    if (!this.owner.state.insidePainting) return;
    var THREE = this.THREE;
    var rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    var ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    var raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, this.camera);
    var hits = raycaster.intersectObjects(this._beaconHitTargets, false);
    if (hits.length > 0 && hits[0].object && hits[0].object.userData.stopId) {
      var stopId = hits[0].object.userData.stopId;
      this.owner.focusWoyouStop(stopId);
      if (typeof this.callbacks.onSelectStop === 'function') this.callbacks.onSelectStop(stopId);
    }
  };

  WebGLWorldImpl.prototype._resize = function () {
    if (this._disposed || !this.renderer || !this.camera) return;
    var w = Math.max(this.containerEl ? this.containerEl.clientWidth : 0, 1);
    var h = Math.max(this.containerEl ? this.containerEl.clientHeight : 0, 1);
    if (w <= 1 || h <= 1) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };

  WebGLWorldImpl.prototype._setWorldPropProfile = function (profileKey) {
    this._activeProfileKey = profileKey || 'woyou';
    for (var i = 0; i < this._worldProps.length; i++) {
      var p = this._worldProps[i];
      var pr = resolvePropProfile(p.spec, this._activeProfileKey);
      p.tgtOp = pr.op;
      p.tgtBright = pr.bright;
      p.tgtXOff = pr.xOff;
      p.tgtYOff = pr.yOff;
      p.tgtZOff = pr.zOff;
      p.tgtScale = pr.scale;
    }
  };

  WebGLWorldImpl.prototype._applyStandardSongDefaults = function () {
    this._target.fogColor.set(DEFAULT_COLORS.fog);
    this._target.fogNear = 16.0;
    this._target.fogFar = 68.0;
    this._target.fogStrength = 0.16;
    this._target.bgTint.set(DEFAULT_COLORS.bgTint);
    this._target.peakScaleY = 1.0;
    this._target.peakTiltZ = 0.0;
    this._target.depthSpread = 1.0;
    this._target.pingyuanMix = 0.0;
    this._target.shenyuanMix = 0.0;
    this._target.tintColor.set(DEFAULT_COLORS.inkTint);
    this._target.tintStrength = 0.0;
    this._target.contrastBoost = 1.04;
    this._target.qinglvMode = 0.0;
    this._target.cornerVoid = 0.0;
    this._target.yuanFade = 0.0;
    this._target.weijinSoften = 0.0;
    this._target.weijinAlpha = 0.0;
    this._target.calligraphyAlpha = 0.0;
    this._target.cunfaStrength = 0.0;
    this._setWorldPropProfile('woyou');
  };

  WebGLWorldImpl.prototype._syncOverlayVisibility = function () {
    var st = this.owner.state;
    this._woyouGroup.visible = st.actId === 'woyou' && st.insidePainting;
    this._woyouGuideGroup.visible = st.actId === 'woyou' && st.insidePainting && st.guideVisible;
    this._sanyuanGuideGroup.visible = st.actId === 'sanyuan' && st.guideVisible;
    if (this._gaoyuanAltGuide) {
      this._gaoyuanAltGuide.visible = st.actId === 'sanyuan' && st.guideVisible && st.activeSanyuan === 'gaoyuan';
    }
    if (this._shenyuanTierGroup) {
      this._shenyuanTierGroup.visible = st.actId === 'sanyuan' && st.guideVisible && st.activeSanyuan === 'shenyuan';
    }
    this._dynastyGuideGroup.visible = st.actId === 'dynasty' && st.guideVisible && st.dynastyGuideMode !== 'dom';
    this._syncWoyouMarkerStates();
  };

  WebGLWorldImpl.prototype._syncWoyouMarkerStates = function () {
    var st = this.owner.state;
    var activeStop = st.activeStop;
    var inside = Boolean(st.insidePainting);
    var showAllSeals = Boolean(st.guideVisible) || inside;
    for (var b = 0; b < this._woyouBeacons.length; b++) {
      var bk = this._woyouBeacons[b];
      var isSel = Boolean(activeStop) && bk.id === activeStop;
      var showSeal = inside || (Boolean(st.guideVisible) && !this._cruise.active);
      if (!isSel && this.camera && bk.holder) {
        var camDist = this.camera.position.distanceTo(bk.holder.position);
        if (camDist < 17.5) showSeal = false;
      }
      bk.sprite.visible = showSeal;
      bk.sprite.material.map = isSel ? bk.activeTex : bk.idleTex;
      bk.sprite.material.opacity = isSel ? 0.99 : (showAllSeals ? 0.86 : 0.0);
      var sc = isSel ? 2.85 : 1.56;
      bk.sprite.scale.set(sc, sc, sc);
      bk.sprite.position.y = isSel ? 1.92 : 1.38;
      bk.sprite.material.needsUpdate = true;
      bk.core.material.color.set(isSel ? '#ffe694' : '#f2c86c');
      bk.halo.material.opacity = this._cruise.active ? (isSel ? 0.86 : 0.42) : (isSel ? 0.96 : 0.74);
    }
  };

  WebGLWorldImpl.prototype._startWalkAlongTrail = function (targetWalkT, endFov, durationSec, targetUnfold) {
    var endT = clamp(targetWalkT, 0.0, 1.0);
    var startT = clamp(this._current.walkT, 0.0, 1.0);
    var endU = this._mapWalkTToCurveU(endT);
    var endPos = this._walkCamCurve.getPointAt(endU);
    var endTgt = this._walkLookCurve.getPointAt(endU);

    this._target.walkT = endT;
    this._target.unfoldT = typeof targetUnfold === 'number' ? targetUnfold : (endT > 0.04 ? 1.0 : 0.0);
    this._target.camPos.copy(endPos);
    this._target.camTarget.copy(endTgt);
    this._target.fov = endFov || EXTERIOR_FOV;

    if (Math.abs(endT - startT) < 0.002 && Math.abs(this._current.unfoldT - this._target.unfoldT) < 0.01 &&
        this._current.camPos.distanceTo(endPos) < 0.05) {
      this._camAnim.active = false;
      return;
    }

    this._camAnim.active = true;
    this._camAnim.kind = 'walk_trail';
    this._camAnim.elapsed = 0;
    this._camAnim.duration = durationSec || 3.4;
    this._camAnim.startWalkT = startT;
    this._camAnim.endWalkT = endT;
    this._camAnim.startUnfoldT = this._current.unfoldT;
    this._camAnim.endUnfoldT = this._target.unfoldT;
    this._camAnim.posCurve = this._walkCamCurve;
    this._camAnim.targetCurve = this._walkLookCurve;
    this._camAnim.startFov = this._current.fov;
    this._camAnim.endFov = this._target.fov;
    this._camAnim.bobAmp = endT > 0.04 ? 0.055 : 0.0;
  };

  WebGLWorldImpl.prototype._startUnbrokenFlight = function (waypointPosArr, waypointTgtArr, endPosArr, endTgtArr, endFov, durationSec, targetUnfold) {
    var THREE = this.THREE;
    var startPos = this._current.camPos.clone();
    var startTgt = this._current.camTarget.clone();
    var endPos = new THREE.Vector3(endPosArr[0], endPosArr[1], endPosArr[2]);
    var endTgt = new THREE.Vector3(endTgtArr[0], endTgtArr[1], endTgtArr[2]);
    var endUnf = typeof targetUnfold === 'number' ? targetUnfold : 1.0;

    this._target.unfoldT = endUnf;
    if (startPos.distanceTo(endPos) < 0.05 && startTgt.distanceTo(endTgt) < 0.05 && Math.abs(this._current.unfoldT - endUnf) < 0.01) {
      this._camAnim.active = false;
      return;
    }

    var wpPos = waypointPosArr ? new THREE.Vector3(waypointPosArr[0], waypointPosArr[1], waypointPosArr[2]) : startPos.clone().lerp(endPos, 0.5);
    var wpTgt = waypointTgtArr ? new THREE.Vector3(waypointTgtArr[0], waypointTgtArr[1], waypointTgtArr[2]) : startTgt.clone().lerp(endTgt, 0.5);

    this._camAnim.active = true;
    this._camAnim.kind = 'sanyuan';
    this._camAnim.elapsed = 0;
    this._camAnim.duration = durationSec || 4.0;
    this._camAnim.startUnfoldT = this._current.unfoldT;
    this._camAnim.endUnfoldT = endUnf;
    this._camAnim.posCurve = new THREE.CatmullRomCurve3([startPos, wpPos, endPos]);
    this._camAnim.targetCurve = new THREE.CatmullRomCurve3([startTgt, wpTgt, endTgt]);
    this._camAnim.startFov = this._current.fov;
    this._camAnim.endFov = endFov;
    this._camAnim.bobAmp = 0.0;
  };

  WebGLWorldImpl.prototype._updateBeaconHighlights = function (stopId) {
    this._highlightedStop = stopId || null;
    this._syncWoyouMarkerStates();
  };

  WebGLWorldImpl.prototype._applyCunfaStyleTargets = function () {
    if (!this._cunfaApplied || !this._appliedCunfaStyle) return;
    var st = this._appliedCunfaStyle;
    this._target.cunfaTint.set(st.tint);
    this._target.contrastBoost = st.contrast;
    this._target.cunfaStrength = 0.76;
  };

  WebGLWorldImpl.prototype._applyActCamera = function (actId) {
    this._target.dragYaw = 0.0;
    this._target.dragPitch = 0.0;
    this._target.zoomOffset = 0.0;

    if (actId === 'woyou') {
      if (this.owner.state.insidePainting) {
        if (this.owner.state.walkStep >= 0) this.setWalkStep(this.owner.state.walkStep);
        else if (this.owner.state.activeStop) this.focusWoyouStop(this.owner.state.activeStop);
        else this.enterPainting(true);
      } else {
        this.enterPainting(false);
      }
    } else if (actId === 'sanyuan') {
      this.setSanyuanMode(this.owner.state.activeSanyuan);
    } else if (actId === 'cunfa') {
      this._camAnim.active = false;
      this._target.unfoldT = 1.0;
      this._setWorldPropProfile('gaoyuan');
      this._target.camPos.set(CUNFA_CAM_POS[0], CUNFA_CAM_POS[1], CUNFA_CAM_POS[2]);
      this._target.camTarget.set(CUNFA_CAM_TARGET[0], CUNFA_CAM_TARGET[1], CUNFA_CAM_TARGET[2]);
      this._target.fov = CUNFA_FOV;
      this._target.fogNear = 28.0;
      this._target.fogFar = 82.0;
      this._target.fogStrength = 0.10;
    } else if (actId === 'dynasty') {
      var eras = this.data.DYNASTY_ERAS || [];
      for (var i = 0; i < eras.length; i++) {
        if (eras[i].id === this.owner.state.activeEra && eras[i].visualState) {
          var vs = eras[i].visualState;
          this._camAnim.active = false;
          this._target.unfoldT = 0.0;
          this._target.camPos.set(vs.cameraPos[0], vs.cameraPos[1], vs.cameraPos[2]);
          this._target.camTarget.set(vs.cameraTarget[0], vs.cameraTarget[1], vs.cameraTarget[2]);
          this._target.fov = vs.fov;
          break;
        }
      }
    }
  };

  WebGLWorldImpl.prototype.setAct = function (actId) {
    this._target.dragYaw = 0.0;
    this._target.dragPitch = 0.0;
    this._target.zoomOffset = 0.0;
    this._camAnim.active = false;
    this._cruise.active = false;

    if (actId === 'woyou') {
      this._applyStandardSongDefaults();
      this._applyActCamera('woyou');
    } else if (actId === 'sanyuan') {
      this._applyStandardSongDefaults();
      this._applyActCamera('sanyuan');
    } else if (actId === 'cunfa') {
      this._applyStandardSongDefaults();
      this._applyActCamera('cunfa');
      this._applyCunfaStyleTargets();
    } else if (actId === 'dynasty') {
      this.setDynastyEra(this.owner.state.activeEra);
    }
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype.startAutoCruise = function () {
    this._applyStandardSongDefaults();
    this._camAnim.active = false;
    this._target.dragYaw = 0.0;
    this._target.dragPitch = 0.0;
    this._target.zoomOffset = 0.0;
    this._target.unrollT = 1.0;
    this._current.unrollT = 1.0;
    this._cruise.active = true;
    this._cruise.elapsed = this._current.unfoldT > 0.7 ? 2.8 : 0.0;
    this._cruise.lastNotifiedStep = -1;
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype.stopAutoCruise = function () {
    if (!this._cruise.active) return;
    this._cruise.active = false;
    this._target.camPos.copy(this._current.camPos);
    this._target.camTarget.copy(this._current.camTarget);
    this._target.fov = this._current.fov;
    this._target.unfoldT = this._current.unfoldT;
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype.setWalkProgress = function (t) {
    var clamped = clamp(Number(t) || 0, 0.0, 1.0);
    this._applyStandardSongDefaults();
    this._target.fogNear = 16.0;
    this._target.fogFar = 68.0;
    this._target.fogStrength = lerp(0.14, 0.22, clamped);
    this._target.dragYaw = 0.0;
    this._target.dragPitch = 0.0;
    this._target.zoomOffset = 0.0;
    this._startWalkAlongTrail(clamped, clamped > 0.04 ? 48.0 : EXTERIOR_FOV, 2.2, clamped > 0.04 ? 1.0 : 0.0);
    this._updateBeaconHighlights(this.owner.state.activeStop);
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype.getWalkProgress = function () { return this._target.walkT; };

  WebGLWorldImpl.prototype.setWalkStep = function (stepIndex) {
    var steps = this.data.WOYOU_WALK_STEPS || [];
    var step = steps[stepIndex];
    if (!step) return;
    this._applyStandardSongDefaults();
    var targetT = typeof step.splineT === 'number' ? step.splineT : ((stepIndex + 1) / Math.max(1, steps.length));
    this._target.fogNear = 16.0;
    this._target.fogFar = 68.0;
    this._target.fogStrength = lerp(0.14, 0.22, targetT);
    this._target.dragYaw = 0.0;
    this._target.dragPitch = 0.0;
    this._target.zoomOffset = 0.0;
    var dur = (this._current.unfoldT < 0.2 && stepIndex === 0) ? 3.0 : 3.6;
    this._startWalkAlongTrail(targetT, step.fov || 48.0, dur, 1.0);
    this._target.camPos.set(step.cameraPos[0], step.cameraPos[1], step.cameraPos[2]);
    this._target.camTarget.set(step.cameraTarget[0], step.cameraTarget[1], step.cameraTarget[2]);
    this._updateBeaconHighlights(step.stopId || null);
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype.enterPainting = function (inside) {
    this._applyStandardSongDefaults();
    if (inside) { this.setWalkStep(0); return; }
    this._target.dragYaw = 0.0;
    this._target.dragPitch = 0.0;
    this._target.zoomOffset = 0.0;
    this._startWalkAlongTrail(0.0, EXTERIOR_FOV, 2.4, 0.0);
    this._target.camPos.set(EXTERIOR_CAM_POS[0], EXTERIOR_CAM_POS[1], EXTERIOR_CAM_POS[2]);
    this._target.camTarget.set(EXTERIOR_CAM_TARGET[0], EXTERIOR_CAM_TARGET[1], EXTERIOR_CAM_TARGET[2]);
    this._updateBeaconHighlights(null);
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype.focusWoyouStop = function (stopId) {
    var stops = this.data.WOYOU_STOPS || [];
    for (var i = 0; i < stops.length; i++) {
      if (stops[i].id === stopId) {
        this.setWalkStep(typeof stops[i].walkStepIndex === 'number' ? stops[i].walkStepIndex : i);
        return;
      }
    }
    this._updateBeaconHighlights(stopId);
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype._applySanyuanVisuals = function (modeObj, useAlt, animateFlight) {
    if (!modeObj) return;
    var lp = modeObj.layerProfile || {};
    var alt = (useAlt && modeObj.contrastAlt) ? modeObj.contrastAlt : null;
    var camPos = (alt && alt.cameraPos) || modeObj.cameraPos;
    var camTgt = (alt && alt.cameraTarget) || modeObj.cameraTarget;
    var fov = (alt && typeof alt.fov === 'number') ? alt.fov : (modeObj.fov || 44.0);
    var modeId = modeObj.id || 'all';

    var profileKey = modeId;
    if (useAlt && (modeId === 'gaoyuan' || modeId === 'shenyuan' || modeId === 'pingyuan')) {
      profileKey = modeId + 'Alt';
    }
    this._setWorldPropProfile(profileKey);

    this._target.camPos.set(camPos[0], camPos[1], camPos[2]);
    this._target.camTarget.set(camTgt[0], camTgt[1], camTgt[2]);
    this._target.fov = fov;
    this._target.dragYaw = 0.0;
    this._target.dragPitch = 0.0;
    this._target.zoomOffset = 0.0;

    this._target.fogColor.set((alt && alt.fogColor) || lp.fogColor || DEFAULT_COLORS.fog);
    this._target.fogStrength = (alt && typeof alt.fogStrength === 'number') ? alt.fogStrength : (typeof lp.fogStrength === 'number' ? lp.fogStrength : 0.16);
    this._target.bgTint.set((alt && alt.bgTint) || lp.bgTint || DEFAULT_COLORS.bgTint);
    this._target.tintColor.set(lp.tintColor || DEFAULT_COLORS.inkTint);
    this._target.tintStrength = typeof lp.tintStrength === 'number' ? lp.tintStrength : 0.0;
    this._target.contrastBoost = typeof lp.contrastBoost === 'number' ? lp.contrastBoost : 1.04;
    this._target.peakScaleY = (alt && typeof alt.peakScaleY === 'number') ? alt.peakScaleY : (typeof lp.peakScaleY === 'number' ? lp.peakScaleY : 1.0);
    this._target.pingyuanMix = (alt && typeof alt.pingyuanMix === 'number') ? alt.pingyuanMix : (typeof lp.pingyuanMix === 'number' ? lp.pingyuanMix : 0.0);
    this._target.shenyuanMix = (modeId === 'shenyuan' && !useAlt) ? 1.0 : 0.0;

    this._target.fogNear = (modeId === 'shenyuan' && !useAlt) ? 14.0 : (modeId === 'pingyuan' ? 18.0 : 20.0);
    this._target.fogFar = (modeId === 'shenyuan' && !useAlt) ? 62.0 : (modeId === 'pingyuan' ? 60.0 : 76.0);

    if (animateFlight) {
      this._startUnbrokenFlight(
        useAlt ? null : (modeObj.waypointPos || null),
        useAlt ? null : (modeObj.waypointTarget || null),
        camPos, camTgt, fov,
        useAlt ? 1.6 : (modeObj.introDuration > 0 ? modeObj.introDuration : 3.8),
        1.0
      );
    }
  };

  WebGLWorldImpl.prototype.setSanyuanMode = function (modeId) {
    var modes = this.data.SANYUAN_MODES || [];
    var modeObj = null;
    for (var i = 0; i < modes.length; i++) {
      if (modes[i].id === modeId) { modeObj = modes[i]; break; }
    }
    this._applySanyuanVisuals(modeObj, false, true);
    var keys = ['gaoyuan', 'shenyuan', 'pingyuan'];
    for (var k = 0; k < keys.length; k++) {
      var ray = this._sanyuanRays[keys[k]];
      if (!ray) continue;
      var highlight = (modeId === 'all' || modeId === keys[k]);
      var opacity = highlight ? 0.96 : 0.0;
      ray.lineMat.opacity = opacity;
      ray.coneMat.opacity = opacity;
      ray.spriteMat.opacity = (highlight && !(modeId === 'shenyuan' && keys[k] === 'shenyuan')) ? 0.96 : 0.0;
    }
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype.setSanyuanContrastAlt = function (enabled) {
    var curModeId = this.owner.state.activeSanyuan || 'all';
    var modes = this.data.SANYUAN_MODES || [];
    var modeObj = null;
    for (var i = 0; i < modes.length; i++) { if (modes[i].id === curModeId) { modeObj = modes[i]; break; } }
    if (!modeObj || !modeObj.contrastAlt) return;
    this._applySanyuanVisuals(modeObj, Boolean(enabled), true);
  };

  WebGLWorldImpl.prototype.replaySanyuanSweep = function () {
    var curModeId = this.owner.state.activeSanyuan || 'all';
    var modes = this.data.SANYUAN_MODES || [];
    var modeObj = null;
    for (var i = 0; i < modes.length; i++) { if (modes[i].id === curModeId) { modeObj = modes[i]; break; } }
    if (!modeObj) return;
    this.setSanyuanMode(curModeId);
    this._startUnbrokenFlight(
      modeObj.introStartPos || modeObj.waypointPos, modeObj.introStartTarget || modeObj.waypointTarget,
      modeObj.cameraPos, modeObj.cameraTarget,
      modeObj.fov || 44.0, modeObj.introDuration > 0 ? modeObj.introDuration : 4.0, 1.0
    );
  };

  WebGLWorldImpl.prototype.setPerspectiveCompare = function () { this._syncOverlayVisibility(); };
  WebGLWorldImpl.prototype.setGuideVisible = function () { this._syncOverlayVisibility(); };
  WebGLWorldImpl.prototype.setDynastyGuideMode = function (mode) {
    this._syncOverlayVisibility();
    if (mode !== 'dom' && this.owner.state.actId === 'dynasty') {
      var eras = this.data.DYNASTY_ERAS || [];
      for (var i = 0; i < eras.length; i++) {
        if (eras[i].id === this.owner.state.activeEra) { this._updateDynastyGuideContent(eras[i]); break; }
      }
    }
  };

  WebGLWorldImpl.prototype.applyCunfaToMainPeak = function (cunfaId, paintedDataUrl) {
    var list = this.data.CUNFA_LIST || [];
    var item = null;
    for (var i = 0; i < list.length; i++) { if (list[i].id === cunfaId) { item = list[i]; break; } }
    var peakStyle = (item && item.peakStyle) || { tint: '#2e2b26', contrast: 1.15, opacity: 1.0 };
    this._cunfaApplied = true;
    this._appliedCunfaStyle = {
      cunfaId: cunfaId,
      tint: peakStyle.tint || '#2e2b26',
      contrast: peakStyle.contrast || 1.15,
      opacity: typeof peakStyle.opacity === 'number' ? peakStyle.opacity : 1.0
    };
    this._applyCunfaStyleTargets();
    this._setMainPeakCunfaCanvas(createProceduralCunfaCanvas(cunfaId));

    if (paintedDataUrl && typeof Image !== 'undefined') {
      var token = ++this._cunfaLoadToken;
      var self = this;
      var img = new Image();
      img.onload = function () {
        if (self._disposed || token !== self._cunfaLoadToken) return;
        var merged = createProceduralCunfaCanvas(cunfaId);
        var ctx = merged.getContext('2d');
        if (ctx) {
          ctx.globalAlpha = 0.78;
          ctx.drawImage(img, 36, 70, 440, 330);
          ctx.drawImage(img, 24, 300, 464, 348);
          ctx.globalAlpha = 1.0;
        }
        self._setMainPeakCunfaCanvas(merged);
      };
      img.src = paintedDataUrl;
    }
  };

  WebGLWorldImpl.prototype._setMainPeakCunfaCanvas = function (canvas) {
    var THREE = this.THREE;
    var tex = new THREE.CanvasTexture(canvas);
    applySRGB(THREE, tex);
    tex.needsUpdate = true;
    var prev = this._cunfaTexture;
    this._cunfaTexture = tex;
    var summit = this._layers.mainPeak;
    if (summit && summit.material && summit.material.uniforms) summit.material.uniforms.uCunfaMap.value = tex;
    if (prev && typeof prev.dispose === 'function') prev.dispose();
  };

  WebGLWorldImpl.prototype.resetMainPeakCunfa = function () {
    this._cunfaLoadToken += 1;
    this._cunfaApplied = false;
    this._appliedCunfaStyle = null;
    this._target.cunfaStrength = 0.0;
    this._target.cunfaTint.set('#2e2b26');
    this._target.contrastBoost = 1.04;
  };

  WebGLWorldImpl.prototype.setDynastyEra = function (eraId) {
    var eras = this.data.DYNASTY_ERAS || [];
    var eraObj = null;
    for (var i = 0; i < eras.length; i++) { if (eras[i].id === eraId) { eraObj = eras[i]; break; } }
    if (!eraObj || !eraObj.visualState) return;
    var vs = eraObj.visualState;
    this._camAnim.active = false;
    this._cruise.active = false;
    this._target.unfoldT = 0.0;
    this._target.unrollT = 1.0;
    this._target.camPos.set(vs.cameraPos[0], vs.cameraPos[1], vs.cameraPos[2]);
    this._target.camTarget.set(vs.cameraTarget[0], vs.cameraTarget[1], vs.cameraTarget[2]);
    this._target.fov = vs.fov;
    this._target.fogColor.set(vs.fogColor);
    this._target.fogNear = 18.0;
    this._target.fogFar = 52.0;
    this._target.fogStrength = clamp(vs.fogDensity * 14.0, 0.10, 0.55);
    this._target.bgTint.set(vs.bgTint);
    this._target.peakScaleY = vs.peakScaleY;
    this._target.depthSpread = vs.depthSpread;
    this._target.tintColor.set(vs.tintColor);
    this._target.tintStrength = vs.tintStrength;
    this._target.contrastBoost = vs.contrastBoost || 1.0;
    this._target.weijinAlpha = vs.weijinAlpha;
    this._target.weijinSoften = eraId === 'weijin' ? 1.0 : 0.0;
    this._target.calligraphyAlpha = vs.calligraphyAlpha;
    this._target.qinglvMode = eraId === 'suitang' ? 1.0 : 0.0;
    this._target.cornerVoid = eraId === 'nansong' ? 1.0 : 0.0;
    this._target.yuanFade = eraId === 'yuan' ? 1.0 : 0.0;
    this._target.peakTiltZ = eraId === 'mingqing' ? 0.045 : 0.0;
    this._target.cunfaStrength = 0.0;
    this._target.dragYaw = 0.0;
    this._target.dragPitch = 0.0;
    this._target.zoomOffset = 0.0;
    this._updateDynastyGuideContent(eraObj);
    this._syncOverlayVisibility();
  };

  WebGLWorldImpl.prototype.resetView = function () { this._applyActCamera(this.owner.state.actId); };

  WebGLWorldImpl.prototype.snapTransitions = function () {
    this._camAnim.active = false;
    this._current.camPos.copy(this._target.camPos);
    this._current.camTarget.copy(this._target.camTarget);
    this._current.fov = this._target.fov;
    this._current.unrollT = 1.0;
    this._target.unrollT = 1.0;
    this._current.unfoldT = this._target.unfoldT;
    this._current.fogColor.copy(this._target.fogColor);
    this._current.fogNear = this._target.fogNear;
    this._current.fogFar = this._target.fogFar;
    this._current.fogStrength = this._target.fogStrength;
    this._current.bgTint.copy(this._target.bgTint);
    this._current.peakScaleY = this._target.peakScaleY;
    this._current.peakTiltZ = this._target.peakTiltZ;
    this._current.depthSpread = this._target.depthSpread;
    this._current.pingyuanMix = this._target.pingyuanMix;
    this._current.shenyuanMix = this._target.shenyuanMix;
    this._current.tintColor.copy(this._target.tintColor);
    this._current.tintStrength = this._target.tintStrength;
    this._current.contrastBoost = this._target.contrastBoost;
    this._current.qinglvMode = this._target.qinglvMode;
    this._current.cornerVoid = this._target.cornerVoid;
    this._current.yuanFade = this._target.yuanFade;
    this._current.weijinSoften = this._target.weijinSoften;
    this._current.weijinAlpha = this._target.weijinAlpha;
    this._current.calligraphyAlpha = this._target.calligraphyAlpha;
    this._current.cunfaStrength = this._target.cunfaStrength;
    this._current.cunfaTint.copy(this._target.cunfaTint);
    this._current.walkT = this._target.walkT;
    this._current.dragYaw = this._target.dragYaw;
    this._current.dragPitch = this._target.dragPitch;
    this._current.zoomOffset = this._target.zoomOffset;

    for (var i = 0; i < this._worldProps.length; i++) {
      var p = this._worldProps[i];
      p.curOp = p.tgtOp; p.curBright = p.tgtBright;
      p.curXOff = p.tgtXOff; p.curYOff = p.tgtYOff; p.curZOff = p.tgtZOff;
      p.curScale = p.tgtScale;
    }

    this._applyFrameState(0.0);
    this.renderer.render(this.scene, this.camera);
  };

  WebGLWorldImpl.prototype._applyFrameState = function (dt) {
    var cur = this._current;
    var tgt = this._target;
    var t = dt > 0 ? dampFactor(DAMP_SPEED, dt) : 1.0;
    var lt = dt > 0 ? dampFactor(LAYER_DAMP_SPEED, dt) : 1.0;

    if (dt > 0) {
      cur.unrollT = clamp(cur.unrollT + dt * 0.56, 0.0, 1.0);

      if (this._cruise.active && this._cruiseCamCurve && this._cruiseLookCurve) {
        this._cruise.elapsed += dt;
        var cu = clamp(this._cruise.elapsed / this._cruise.duration, 0.0, 1.0);
        cur.unfoldT = smoothstep(0.0, 0.10, cu);
        tgt.unfoldT = cur.unfoldT;
        var smoothCu = cu < 0.10 ? smoothstep(0.0, 0.10, cu) * 0.10 : cu;
        var cPos = this._cruiseCamCurve.getPointAt(smoothCu);
        var cTgt = this._cruiseLookCurve.getPointAt(smoothCu);
        var breathX = Math.sin(this._elapsed * 0.45) * 0.12;
        var breathY = Math.cos(this._elapsed * 0.62) * 0.08;
        cur.camPos.set(cPos.x + breathX, cPos.y + breathY, cPos.z);
        cur.camTarget.set(cTgt.x + breathX * 0.3, cTgt.y + breathY * 0.3, cTgt.z);
        cur.fov = lerp(48.0, 46.0, smoothstep(0.75, 1.0, cu));
        cur.walkT = clamp(cu * 1.25, 0.0, 1.0);
        tgt.walkT = cur.walkT;

        var stepIdx = cu < 0.28 ? 0 : (cu < 0.52 ? 1 : (cu < 0.72 ? 2 : 3));
        if (stepIdx !== this._cruise.lastNotifiedStep) {
          this._cruise.lastNotifiedStep = stepIdx;
          var steps = this.data.WOYOU_WALK_STEPS || [];
          this.owner.state.walkStep = stepIdx;
          this.owner.state.activeStop = steps[stepIdx] ? steps[stepIdx].stopId : null;
          if (typeof this.callbacks.onWalkStepChange === 'function' && steps[stepIdx]) {
            this.callbacks.onWalkStepChange(stepIdx, steps[stepIdx]);
          }
        }
        if (cu >= 1.0) this.owner.stopAutoCruise(false);
      } else if (this._camAnim.active && this._camAnim.posCurve && this._camAnim.targetCurve) {
        this._camAnim.elapsed += dt;
        var u = clamp(this._camAnim.elapsed / Math.max(0.05, this._camAnim.duration), 0.0, 1.0);
        var e = quinticEase(u);
        cur.unfoldT = lerp(this._camAnim.startUnfoldT, this._camAnim.endUnfoldT, smoothstep(0.0, 0.70, u));
        if (this._camAnim.kind === 'walk_trail') {
          cur.walkT = lerp(this._camAnim.startWalkT, this._camAnim.endWalkT, e);
          var curveU = this._mapWalkTToCurveU(cur.walkT);
          var walkPos = this._camAnim.posCurve.getPointAt(curveU);
          var walkTgt = this._camAnim.targetCurve.getPointAt(curveU);
          var bob = this._camAnim.bobAmp > 0 ? this._camAnim.bobAmp * Math.sin(u * Math.PI * 2.0) * (1.0 - u) : 0.0;
          cur.camPos.set(walkPos.x, walkPos.y + bob, walkPos.z);
          cur.camTarget.set(walkTgt.x, walkTgt.y + bob * 0.35, walkTgt.z);
        } else {
          cur.camPos.copy(this._camAnim.posCurve.getPointAt(e));
          cur.camTarget.copy(this._camAnim.targetCurve.getPointAt(e));
        }
        cur.fov = lerp(this._camAnim.startFov, this._camAnim.endFov, e);
        if (u >= 1.0) this._camAnim.active = false;
      } else {
        cur.camPos.lerp(tgt.camPos, t);
        cur.camTarget.lerp(tgt.camTarget, t);
        cur.fov = lerp(cur.fov, tgt.fov, t);
        cur.walkT = lerp(cur.walkT, tgt.walkT, t);
        cur.unfoldT = lerp(cur.unfoldT, tgt.unfoldT, lt);
      }

      cur.fogColor.lerp(tgt.fogColor, lt);
      cur.fogNear = lerp(cur.fogNear, tgt.fogNear, lt);
      cur.fogFar = lerp(cur.fogFar, tgt.fogFar, lt);
      cur.fogStrength = lerp(cur.fogStrength, tgt.fogStrength, lt);
      cur.bgTint.lerp(tgt.bgTint, lt);
      cur.peakScaleY = lerp(cur.peakScaleY, tgt.peakScaleY, lt);
      cur.peakTiltZ = lerp(cur.peakTiltZ, tgt.peakTiltZ, lt);
      cur.depthSpread = lerp(cur.depthSpread, tgt.depthSpread, lt);
      cur.pingyuanMix = lerp(cur.pingyuanMix, tgt.pingyuanMix, lt);
      cur.shenyuanMix = lerp(cur.shenyuanMix, tgt.shenyuanMix, lt);
      cur.tintColor.lerp(tgt.tintColor, lt);
      cur.tintStrength = lerp(cur.tintStrength, tgt.tintStrength, lt);
      cur.contrastBoost = lerp(cur.contrastBoost, tgt.contrastBoost, lt);
      cur.qinglvMode = lerp(cur.qinglvMode, tgt.qinglvMode, lt);
      cur.cornerVoid = lerp(cur.cornerVoid, tgt.cornerVoid, lt);
      cur.yuanFade = lerp(cur.yuanFade, tgt.yuanFade, lt);
      cur.weijinSoften = lerp(cur.weijinSoften, tgt.weijinSoften, lt);
      cur.weijinAlpha = lerp(cur.weijinAlpha, tgt.weijinAlpha, lt);
      cur.calligraphyAlpha = lerp(cur.calligraphyAlpha, tgt.calligraphyAlpha, lt);
      cur.cunfaStrength = lerp(cur.cunfaStrength, tgt.cunfaStrength, lt);
      cur.cunfaTint.lerp(tgt.cunfaTint, lt);
      cur.dragYaw = lerp(cur.dragYaw, tgt.dragYaw, t);
      cur.dragPitch = lerp(cur.dragPitch, tgt.dragPitch, t);
      cur.zoomOffset = lerp(cur.zoomOffset, tgt.zoomOffset, t);

      for (var pi = 0; pi < this._worldProps.length; pi++) {
        var wp = this._worldProps[pi];
        wp.curOp = lerp(wp.curOp, wp.tgtOp, lt);
        wp.curBright = lerp(wp.curBright, wp.tgtBright, lt);
        wp.curXOff = lerp(wp.curXOff, wp.tgtXOff, lt);
        wp.curYOff = lerp(wp.curYOff, wp.tgtYOff, lt);
        wp.curZOff = lerp(wp.curZOff, wp.tgtZOff, lt);
        wp.curScale = lerp(wp.curScale, wp.tgtScale, lt);
      }
    }

    // Apply bounded free-orbit offsets around camera target
    var offset = cur.camPos.clone().sub(cur.camTarget);
    var radius = clamp(offset.length() + cur.zoomOffset, MIN_ZOOM_DIST, MAX_ZOOM_DIST);
    if (offset.lengthSq() > 1e-6) offset.normalize().multiplyScalar(radius);
    var cosY = Math.cos(cur.dragYaw), sinY = Math.sin(cur.dragYaw);
    var rx = offset.x * cosY + offset.z * sinY;
    var rz = -offset.x * sinY + offset.z * cosY;
    var ry = offset.y + Math.sin(cur.dragPitch) * radius * 0.45;
    this.camera.position.set(cur.camTarget.x + rx, cur.camTarget.y + ry, cur.camTarget.z + rz);
    this.camera.lookAt(cur.camTarget);
    if (Math.abs(this.camera.fov - cur.fov) > 0.01) {
      this.camera.fov = cur.fov;
      this.camera.updateProjectionMatrix();
    }

    this.scene.background.copy(cur.bgTint);
    if (this._layers.backdrop) this._layers.backdrop.material.color.copy(cur.bgTint);

    var unf = clamp(cur.unfoldT, 0.0, 1.0);
    var unfEase = smoothstep(0.05, 1.0, unf);
    var isWoyou3D = Boolean(this._woyou3D) && this.owner.state.actId === 'woyou' && unf > 0.08;

    if (this._woyou3D) {
      this._woyou3D.setVisible(isWoyou3D);
      if (isWoyou3D) this._woyou3D.update(this._elapsed, this.camera);
    }
    if (this._layers.backdrop) {
      this._layers.backdrop.visible = !isWoyou3D;
    }

    // 1. Flat hanging scroll & physical wooden roller (unfoldT = 0 & Act 4)
    var flatAlpha = 1.0 - smoothstep(0.03, 0.24, unf);
    var hero = this._layers.heroScroll;
    if (hero && hero.material && hero.material.uniforms) {
      hero.visible = flatAlpha > 0.005;
      var hu = hero.material.uniforms;
      hu.uUnrollT.value = cur.unrollT;
      hu.uOpacity.value = flatAlpha;
      hu.uPeakScaleY.value = cur.peakScaleY;
      hu.uPeakTiltZ.value = cur.peakTiltZ;
      hu.uTintColor.value.copy(cur.tintColor);
      hu.uTintStrength.value = cur.tintStrength;
      hu.uQinglvMode.value = cur.qinglvMode;
      hu.uContrastBoost.value = cur.contrastBoost;
      hu.uCornerVoid.value = cur.cornerVoid;
      hu.uYuanFade.value = cur.yuanFade;
      hu.uWeijinSoften.value = cur.weijinSoften;
      hu.uFogColor.value.copy(cur.fogColor);
      hu.uFogStrength.value = cur.fogStrength;
    }
    if (this._rollerGroup && this._bottomRoller) {
      var rollerOp = flatAlpha * (1.0 - cur.cornerVoid) * (1.0 - cur.weijinAlpha * 0.5);
      this._rollerGroup.visible = rollerOp > 0.01;
      this._bottomRoller.position.y = lerp(HERO_HEIGHT * 0.5 - 0.1, -HERO_HEIGHT * 0.5 - 0.16, cur.unrollT);
      for (var rm = 0; rm < this._rollerMats.length; rm++) this._rollerMats[rm].opacity = rollerOp * 0.94;
    }

    // 2. Sculpted 3D River-Valley & Footpath Terrain (Act 2/3 — hidden when Act 1 Volumetric Woyou3DWorld is active!)
    if (this._terrainMesh) {
      var terrainOp = isWoyou3D ? 0.0 : smoothstep(0.06, 0.34, unf) * (1.0 - cur.weijinAlpha);
      this._terrainMesh.visible = terrainOp > 0.005;
      if (this._terrainMesh.visible) {
        var tu = this._terrainMesh.material.uniforms;
        tu.uTime.value = this._elapsed;
        tu.uOpacity.value = terrainOp;
        tu.uPingyuanMix.value = clamp(cur.pingyuanMix, 0.0, 1.0);
        tu.uFogColor.value.copy(cur.fogColor);
        tu.uBgTint.value.copy(cur.bgTint);
      }
    }

    // 2b. Curved Wide Far Horizon Cyclorama (Act 2/3)
    if (this._envPanoramaMesh) {
      var panoOp = isWoyou3D ? 0.0 : smoothstep(0.08, 0.45, unf) * (1.0 - cur.weijinAlpha);
      this._envPanoramaMesh.visible = panoOp > 0.005;
      if (this._envPanoramaMesh.visible) {
        var puP = this._envPanoramaMesh.material.uniforms;
        puP.uOpacity.value = panoOp * 0.96;
        puP.uPingyuanMix.value = clamp(cur.pingyuanMix, 0.0, 1.0);
        puP.uFogColor.value.copy(cur.fogColor);
        puP.uTintColor.value.copy(cur.tintColor);
        puP.uTintStrength.value = cur.tintStrength;
      }
    }

    // 3. Individual 3D Northern Song Ink Props (Act 2/3 San-Yuan & Cunfa — cleanly hidden during Act 1 Volumetric Drone World!)
    var worldAlpha = isWoyou3D ? 0.0 : smoothstep(0.04, 0.28, unf);
    for (var i = 0; i < this._worldProps.length; i++) {
      var entry = this._worldProps[i];
      var m = entry.mesh;
      var effAlpha = worldAlpha * clamp(entry.curOp, 0.0, 1.0);
      m.visible = effAlpha > 0.01;
      if (!m.visible) continue;

      var liftY = lerp(-4.5, 0.0, unfEase);
      var bobY = entry.spec.bobAmp ? Math.sin(this._elapsed * 1.65 + entry.basePos.x) * entry.spec.bobAmp : 0.0;
      var px = entry.basePos.x + entry.curXOff;
      var py = entry.basePos.y + entry.curYOff + liftY + bobY;
      var pz = entry.basePos.z + entry.curZOff;

      var sx = entry.curScale;
      var sy = entry.curScale;
      if (entry.spec.isSummit) {
        var sStretch = lerp(1.0, cur.peakScaleY, unfEase);
        sy *= sStretch;
        py += (sStretch - 1.0) * (entry.spec.size[1] * 0.34);
      }
      m.position.set(px, py, pz);
      m.scale.set(sx, sy, 1.0);

      var u = m.material.uniforms;
      u.uTime.value = this._elapsed;
      u.uUnfoldT.value = unfEase;
      u.uOpacity.value = effAlpha;
      u.uBrightness.value = entry.curBright;
      u.uTintColor.value.copy(cur.tintColor);
      u.uTintStrength.value = cur.tintStrength;
      u.uContrastBoost.value = cur.contrastBoost;
      u.uFogColor.value.copy(cur.fogColor);
      u.uFogNear.value = cur.fogNear;
      u.uFogFar.value = cur.fogFar;
      u.uFogStrength.value = cur.fogStrength;
      if (entry.spec.isSummit) {
        u.uCunfaStrength.value = cur.cunfaStrength;
        u.uCunfaTint.value.copy(cur.cunfaTint);
      }
    }

    // 4. Inter-Tier Volumetric Valley Mist Clouds (Act 2)
    var cloudVis = isWoyou3D ? 0.0 : smoothstep(0.16, 0.65, unf) * (1.0 - cur.weijinAlpha);
    for (var c = 0; c < this._clouds.length; c++) {
      var cm = this._clouds[c], cud = cm.userData;
      var drift = Math.sin(this._elapsed * Math.abs(cud.speed) + cud.phase) * 1.6 * Math.sign(cud.speed);
      var bob = Math.sin(this._elapsed * 0.42 + cud.phase) * 0.22;
      cm.position.set(cud.baseX + drift, cud.baseY + bob, cud.baseZ);
      cm.material.color.copy(cur.fogColor).lerp(new this.THREE.Color('#f4edd8'), lerp(0.45, 0.72, cur.shenyuanMix));
      var modeMul = lerp(1.0, cud.shenyuanBoost, cur.shenyuanMix);
      modeMul = lerp(modeMul, cud.pingyuanFade, cur.pingyuanMix);
      cm.material.opacity = clamp(cud.baseOpacity * cloudVis * modeMul, 0.0, 0.68);
      cm.visible = cm.material.opacity > 0.01;
    }

    // 5. Cascading Twin Waterfalls (Act 2)
    var wfVis = isWoyou3D ? 0.0 : smoothstep(0.22, 0.80, unf) * (1.0 - cur.pingyuanMix);
    for (var w = 0; w < this._waterfalls.length; w++) {
      var wfm = this._waterfalls[w], wud = wfm.userData;
      var wt = (this._elapsed * 0.44 + wud.phase) % 1.0;
      var wfShiftX = lerp(0.0, -1.4, cur.shenyuanMix);
      wfm.position.set(wud.x + wfShiftX + Math.sin(wt * TWO_PI + wud.phase) * 0.07, lerp(wud.yTop, wud.yBot, wt), wud.z);
      wfm.material.opacity = Math.sin(wt * Math.PI) * 0.46 * wfVis;
      wfm.visible = wfm.material.opacity > 0.01;
    }

    // 6. Dynamic Back-to-Front Painter's Sort along camera forward axis (ZERO alpha overlap bugs from any angle!)
    this.camera.getWorldDirection(this._camFwd);
    for (var si = 0; si < this._sortBuffer.length; si++) {
      var sbItem = this._sortBuffer[si];
      if (!sbItem.mesh.visible) { sbItem.sortKey = -9999; continue; }
      this._tmpDiff.subVectors(sbItem.mesh.position, this.camera.position);
      sbItem.sortKey = this._tmpDiff.dot(this._camFwd);
    }
    this._sortBuffer.sort(function (a, b) { return b.sortKey - a.sortKey; });
    var orderCursor = 4;
    for (var so = 0; so < this._sortBuffer.length; so++) {
      if (this._sortBuffer[so].mesh.visible) {
        this._sortBuffer[so].mesh.renderOrder = orderCursor++;
      }
    }

    // 7. Act 4 Overlay Layers
    if (this._weijinVeilMesh) {
      this._weijinVeilMesh.material.opacity = cur.weijinAlpha * 0.78;
      this._weijinVeilMesh.visible = cur.weijinAlpha > 0.01;
    }
    if (this._layers.weijinFigures) {
      this._layers.weijinFigures.material.opacity = cur.weijinAlpha;
      this._layers.weijinFigures.visible = cur.weijinAlpha > 0.01;
    }
    if (this._layers.yuanCalligraphy) {
      this._layers.yuanCalligraphy.material.opacity = cur.calligraphyAlpha;
      this._layers.yuanCalligraphy.visible = cur.calligraphyAlpha > 0.01;
    }

    // 8. Circling Summit Birds + Skimming River Birds + Stream Petals (Act 2)
    var wildlifeVis = !isWoyou3D && smoothstep(0.28, 0.85, unf) > 0.05;
    for (var sb = 0; sb < this._summitBirds.length; sb++) {
      var sbm = this._summitBirds[sb], sbu = sbm.userData;
      var ang = this._elapsed * sbu.speed + sbu.phase;
      sbm.position.set(sbu.cx + Math.cos(ang) * sbu.rx, sbu.cy + Math.sin(ang * 1.5) * 0.35, sbu.cz + Math.sin(ang) * sbu.rz);
      sbm.rotation.y = -ang;
      var flap = 0.52 + 0.48 * Math.sin(this._elapsed * 5.2 + sbu.phase * 2.0);
      sbm.scale.set(sbu.scale, sbu.scale * flap, sbu.scale);
      sbm.visible = wildlifeVis && cur.pingyuanMix < 0.7;
    }
    for (var rb = 0; rb < this._riverBirds.length; rb++) {
      var rbm = this._riverBirds[rb], rbu = rbm.userData;
      var rt = (this._elapsed * rbu.speed + rbu.phase) % 1.0;
      rbm.position.set(lerp(-8.0, 7.5, rt), rbu.yBase + Math.sin(rt * TWO_PI) * 0.55, 16.0 - Math.sin(rt * Math.PI) * 9.0);
      rbm.rotation.y = 0.35 * Math.cos(rt * Math.PI);
      var rFlap = 0.45 + 0.55 * Math.sin(this._elapsed * 6.4 + rbu.phase * 4.0);
      rbm.scale.set(rbu.scale, rbu.scale * rFlap, rbu.scale);
      rbm.visible = wildlifeVis;
    }
    for (var p = 0; p < this._petals.length; p++) {
      var pm = this._petals[p], pu = pm.userData;
      var pt = (this._elapsed * pu.speed + pu.phase) % 1.0;
      pm.position.set(pu.laneX + Math.sin(pt * 6.0 + pu.phase * 5.0) * 0.65, -5.92, lerp(10.0, 24.0, pt));
      pm.rotation.z = this._elapsed * 0.8 + pu.phase * 4.0;
      pm.visible = wildlifeVis && cur.shenyuanMix < 0.5;
    }

    // 9. Act 1 Firefly Orbs, Seal Proximity Fade & Dragon-Vein Beads
    if (this._woyouGroup.visible) {
      var stW = this.owner.state;
      var activeStop = stW.activeStop;
      var baseShowSeals = Boolean(stW.insidePainting) || (Boolean(stW.guideVisible) && !this._cruise.active);
      for (var b = 0; b < this._woyouBeacons.length; b++) {
        var bk = this._woyouBeacons[b];
        var isSel = Boolean(activeStop) && bk.id === activeStop;
        var pulse = isSel ? 1.18 + 0.12 * Math.sin(this._elapsed * 3.8) : 0.92 + 0.10 * Math.sin(this._elapsed * 2.4 + bk.index * 1.3);
        bk.halo.scale.set(1.35 * pulse, 1.35 * pulse, 1.35);
        bk.core.rotation.y = this._elapsed * 1.4 + bk.index;
        if (!baseShowSeals) {
          bk.sprite.visible = false;
        } else if (isSel) {
          bk.sprite.visible = true;
          bk.sprite.material.opacity = 0.99;
        } else {
          var cDist = this.camera.position.distanceTo(bk.holder.position);
          var nearFade = smoothstep(14.5, 19.5, cDist);
          bk.sprite.visible = nearFade > 0.04;
          bk.sprite.material.opacity = 0.86 * nearFade;
        }
      }
      if (this._woyouGuideGroup.visible && this._dragonCurve) {
        for (var d = 0; d < this._dragonBeads.length; d++) {
          var bead = this._dragonBeads[d];
          var rawBt = (bead.userData.offset + this._elapsed * 0.10) % 1.0;
          bead.position.copy(this._dragonCurve.getPointAt(clamp(rawBt < 0 ? rawBt + 1.0 : rawBt, 0.0, 1.0)));
        }
      }
    }
  };

  WebGLWorldImpl.prototype._animateLoop = function () {
    var self = this;
    function tick(now) {
      if (self._disposed) return;
      var dt = clamp((now - self._lastTime) / 1000, 0.0, 0.1);
      self._lastTime = now;
      self._elapsed += dt;
      self._applyFrameState(dt);
      self.renderer.render(self.scene, self.camera);
      self._rafId = global.requestAnimationFrame(tick);
    }
    this._rafId = global.requestAnimationFrame(tick);
  };

  WebGLWorldImpl.prototype.getCameraPos = function () {
    var p = this.camera ? this.camera.position : this._current.camPos;
    return [p.x, p.y, p.z];
  };
  WebGLWorldImpl.prototype.getCunfaStrength = function () { return this._target.cunfaStrength; };
  WebGLWorldImpl.prototype.getUnfoldT = function () { return this._current.unfoldT; };
  WebGLWorldImpl.prototype.getDioramaLayerCount = function () { return this._worldProps.length; };

  WebGLWorldImpl.prototype.getHighlightedStop = function () {
    for (var b = 0; b < this._woyouBeacons.length; b++) {
      var bk = this._woyouBeacons[b];
      if (bk.sprite.visible && bk.sprite.material.map === bk.activeTex) return bk.id;
    }
    return this._highlightedStop;
  };

  WebGLWorldImpl.prototype.getTriangleCount = function () {
    if (this.renderer && this.renderer.info && this.renderer.info.render && this.renderer.info.render.triangles > 0) {
      return this.renderer.info.render.triangles;
    }
    var count = 0;
    this.scene.traverse(function (obj) {
      if (obj.isMesh && obj.visible && obj.geometry) {
        if (obj.geometry.index) count += Math.floor(obj.geometry.index.count / 3);
        else if (obj.geometry.attributes && obj.geometry.attributes.position) count += Math.floor(obj.geometry.attributes.position.count / 3);
      }
    });
    return count;
  };

  WebGLWorldImpl.prototype.dispose = function () {
    this._disposed = true;
    if (this._rafId && typeof global.cancelAnimationFrame === 'function') global.cancelAnimationFrame(this._rafId);
    if (this._resizeObserver) this._resizeObserver.disconnect();
    var dom = this.renderer && this.renderer.domElement;
    if (this._unbindGestures) { this._unbindGestures(); this._unbindGestures = null; }
    global.removeEventListener('resize', this._onResize);
    var i;
    for (i = 0; i < this._textures.length; i++) if (this._textures[i] && this._textures[i].dispose) this._textures[i].dispose();
    if (this._cunfaTexture && this._cunfaTexture.dispose) this._cunfaTexture.dispose();
    if (this._dynastyFocusSprite && this._dynastyFocusSprite.material.map && this._dynastyFocusSprite.material.map !== this._fallbackBlankTex) this._dynastyFocusSprite.material.map.dispose();
    if (this._dynastyVoidSprite && this._dynastyVoidSprite.material.map && this._dynastyVoidSprite.material.map !== this._fallbackBlankTex) this._dynastyVoidSprite.material.map.dispose();
    for (i = 0; i < this._geometries.length; i++) if (this._geometries[i] && this._geometries[i].dispose) this._geometries[i].dispose();
    for (i = 0; i < this._materials.length; i++) if (this._materials[i] && this._materials[i].dispose) this._materials[i].dispose();
    if (this._woyou3D && typeof this._woyou3D.dispose === 'function') this._woyou3D.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (dom && dom.parentNode) dom.parentNode.removeChild(dom);
    }
  };

  // =========================================================================
  // Graceful CSS 2.5D Parallax Fallback (when WebGL is unavailable)
  // =========================================================================

  function CSS25DFallbackImpl(owner, containerEl, assetMap, data, callbacks) {
    this.owner = owner;
    this.containerEl = containerEl;
    this.assetMap = assetMap || {};
    this.data = data || {};
    this.callbacks = callbacks || {};

    this._camPos = EXTERIOR_CAM_POS.slice();
    this._dragYaw = 0; this._dragPitch = 0; this._zoomOffset = 0;
    this._zoomScale = 1.0; this._panX = 0; this._panY = 0; this._peakScaleY = 1.0;
    this._walkT = 0.0; this._unfoldT = 0.0;
    this._cunfaApplied = false; this._appliedCunfaId = 'juanyun'; this._cunfaStrength = 0.0;
    this._highlightedStop = null; this._unbindGestures = null; this._disposed = false;
    this._layers = {}; this._root = null;

    if (typeof document !== 'undefined' && containerEl) this._buildDOM();
    if (typeof this.callbacks.onReady === 'function') {
      var cb = this.callbacks.onReady;
      setTimeout(function () { cb(); }, 0);
    }
  }

  CSS25DFallbackImpl.prototype._buildDOM = function () {
    var root = document.createElement('div');
    root.className = 'shanshui-css-fallback';
    root.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;background:#ada179;user-select:none;touch-action:none;';

    var makeImg = function (layerId, src, zIndex, depthWeight) {
      var img = document.createElement('img');
      if (src) img.src = src;
      img.alt = '';
      img.draggable = false;
      img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;transition:transform 0.9s cubic-bezier(0.22,1,0.36,1),opacity 0.9s ease,filter 0.9s ease;z-index:' + zIndex + ';';
      img.dataset.layer = layerId;
      img.dataset.depth = String(depthWeight);
      return img;
    };

    var bg = document.createElement('div');
    bg.style.cssText = 'position:absolute;inset:0;background-size:cover;background-position:center;transition:background-color 0.9s ease;z-index:0;';
    if (this.assetMap.bg_silk_paper) bg.style.backgroundImage = 'url("' + this.assetMap.bg_silk_paper + '")';
    root.appendChild(bg);
    this._layers.backdrop = bg;

    var heroSrc = this.assetMap.zaochuntu_authentic_web || this.assetMap.compare_zaochuntu_composite || '';
    var heroEl = makeImg('mainPeak', heroSrc, 4, 0.72);
    root.appendChild(heroEl);
    this._layers.mainPeak = heroEl;
    this._layers.heroScroll = heroEl;

    var cloudEl = makeImg('cloudWisp', this.assetMap.layer_cloud_wisp || '', 6, 0.85);
    cloudEl.style.opacity = '0.32';
    root.appendChild(cloudEl);
    this._layers.cloudWisp = cloudEl;

    var weijinEl = makeImg('weijinFigures', this.assetMap.layer_weijin_figures || '', 9, 0.92);
    weijinEl.style.opacity = '0';
    root.appendChild(weijinEl);
    this._layers.weijinFigures = weijinEl;

    var yuanEl = makeImg('yuanCalligraphy', this.assetMap.layer_yuan_calligraphy || '', 10, 0.96);
    yuanEl.style.opacity = '0';
    root.appendChild(yuanEl);
    this._layers.yuanCalligraphy = yuanEl;

    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:15;';
    root.appendChild(overlay);
    this._overlay = overlay;

    var self = this;
    this._unbindGestures = bindPointerGestures(root, {
      onOrbit: function (dx, dy) {
        self._dragYaw = clamp(self._dragYaw - dx * 0.003, -MAX_YAW, MAX_YAW);
        self._dragPitch = clamp(self._dragPitch + dy * 0.002, -MAX_PITCH, MAX_PITCH);
        self._applyParallax();
      },
      onPinch: function (deltaDist) { self._zoomScale = clamp(self._zoomScale + deltaDist * 0.0035, 0.72, 2.4); self._applyParallax(); },
      onWheel: function (deltaY) { self._zoomScale = clamp(self._zoomScale - deltaY * 0.0012, 0.72, 2.4); self._applyParallax(); }
    });

    this.containerEl.innerHTML = '';
    this.containerEl.appendChild(root);
    this._root = root;
  };

  CSS25DFallbackImpl.prototype._applyParallax = function () {
    var keys = Object.keys(this._layers);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], el = this._layers[k];
      if (!el || !el.dataset || !el.dataset.depth) continue;
      var depth = parseFloat(el.dataset.depth) || 0.5;
      var tx = (this._panX - this._dragYaw * 48) * depth;
      var ty = (this._panY + this._dragPitch * 32) * depth;
      var sy = k === 'mainPeak' ? this._peakScaleY : 1.0;
      var s = this._zoomScale * (0.94 + 0.06 * depth);
      el.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ',' + (s * sy).toFixed(3) + ')';
    }
  };

  CSS25DFallbackImpl.prototype._resetStandardSongStyles = function () {
    this._zoomScale = 1.0; this._panX = 0; this._panY = 0; this._peakScaleY = 1.0; this._cunfaStrength = 0.0;
    if (this._layers.backdrop) this._layers.backdrop.style.backgroundColor = DEFAULT_COLORS.bgTint;
    if (this._layers.mainPeak) { this._layers.mainPeak.style.opacity = '1'; this._layers.mainPeak.style.filter = 'none'; }
    if (this._layers.weijinFigures) this._layers.weijinFigures.style.opacity = '0';
    if (this._layers.yuanCalligraphy) this._layers.yuanCalligraphy.style.opacity = '0';
  };

  CSS25DFallbackImpl.prototype._applyActCamera = function (actId) {
    if (actId === 'woyou') {
      if (this.owner.state.insidePainting) {
        if (this.owner.state.walkStep >= 0) this.setWalkStep(this.owner.state.walkStep);
        else if (this.owner.state.activeStop) this.focusWoyouStop(this.owner.state.activeStop);
        else this.enterPainting(true);
      } else this.enterPainting(false);
    } else if (actId === 'sanyuan') {
      this.setSanyuanMode(this.owner.state.activeSanyuan);
    } else if (actId === 'cunfa') {
      this._unfoldT = 1.0; this._camPos = CUNFA_CAM_POS.slice(); this._zoomScale = 1.35; this._panX = -85; this._panY = 95;
    } else if (actId === 'dynasty') {
      this._unfoldT = 0.0;
      var eras = this.data.DYNASTY_ERAS || [];
      for (var i = 0; i < eras.length; i++) {
        if (eras[i].id === this.owner.state.activeEra && eras[i].visualState) {
          this._camPos = eras[i].visualState.cameraPos.slice(); this._zoomScale = 1.0; break;
        }
      }
    }
  };

  CSS25DFallbackImpl.prototype.setAct = function (actId) {
    if (actId === 'woyou') { this._resetStandardSongStyles(); this._applyActCamera('woyou'); }
    else if (actId === 'sanyuan') { this._resetStandardSongStyles(); this._applyActCamera('sanyuan'); }
    else if (actId === 'cunfa') {
      this._resetStandardSongStyles(); this._applyActCamera('cunfa');
      if (this._cunfaApplied) this.applyCunfaToMainPeak(this._appliedCunfaId);
    } else if (actId === 'dynasty') this.setDynastyEra(this.owner.state.activeEra);
    this._applyParallax();
    this._refreshFallbackOverlay();
  };

  CSS25DFallbackImpl.prototype.startAutoCruise = function () { this._unfoldT = 1.0; this.setWalkStep(0); };
  CSS25DFallbackImpl.prototype.stopAutoCruise = function () {};

  CSS25DFallbackImpl.prototype._applyWalkFallbackVisuals = function (stepIdx) {
    this._resetStandardSongStyles();
    this._zoomScale = 1.55;
    if (stepIdx <= 0) { this._panX = -15; this._panY = -170; }
    else if (stepIdx === 1) { this._panX = 115; this._panY = -18; }
    else if (stepIdx === 2) { this._panX = -88; this._panY = -75; }
    else { this._panX = -115; this._panY = -12; }
  };

  CSS25DFallbackImpl.prototype.setWalkProgress = function (t) {
    var clamped = clamp(Number(t) || 0, 0.0, 1.0);
    this._walkT = clamped;
    this._unfoldT = clamped > 0.04 ? 1.0 : 0.0;
    this._resetStandardSongStyles();
    if (clamped <= 0.04) this._camPos = EXTERIOR_CAM_POS.slice();
    else {
      this._zoomScale = lerp(1.0, 1.55, clamp(clamped * 4.0, 0.0, 1.0));
      var steps = this.data.WOYOU_WALK_STEPS || [];
      var idx = Math.min(steps.length - 1, Math.max(0, Math.round(clamped * 4.0) - 1));
      if (steps[idx]) this._camPos = steps[idx].cameraPos.slice();
      this._panX = lerp(0, -115, clamped);
      this._panY = -140 * Math.sin(clamped * Math.PI);
    }
    this._applyParallax();
    this._refreshFallbackOverlay();
  };

  CSS25DFallbackImpl.prototype.getWalkProgress = function () { return this._walkT; };

  CSS25DFallbackImpl.prototype.setWalkStep = function (stepIndex) {
    var steps = this.data.WOYOU_WALK_STEPS || [];
    var step = steps[stepIndex];
    if (!step) return;
    this._camPos = step.cameraPos.slice();
    this._walkT = typeof step.splineT === 'number' ? step.splineT : ((stepIndex + 1) / Math.max(1, steps.length));
    this._unfoldT = 1.0;
    this._applyWalkFallbackVisuals(stepIndex);
    this._highlightedStop = step.stopId || null;
    this._applyParallax();
    this._refreshFallbackOverlay();
  };

  CSS25DFallbackImpl.prototype.enterPainting = function (inside) {
    if (inside) { this.setWalkStep(0); return; }
    this._resetStandardSongStyles();
    this._camPos = EXTERIOR_CAM_POS.slice();
    this._walkT = 0.0; this._unfoldT = 0.0; this._highlightedStop = null;
    this._applyParallax();
    this._refreshFallbackOverlay();
  };

  CSS25DFallbackImpl.prototype.focusWoyouStop = function (stopId) {
    var stops = this.data.WOYOU_STOPS || [];
    for (var i = 0; i < stops.length; i++) {
      if (stops[i].id === stopId) {
        this.setWalkStep(typeof stops[i].walkStepIndex === 'number' ? stops[i].walkStepIndex : i);
        this._highlightedStop = stopId;
        return;
      }
    }
    this._applyParallax();
    this._refreshFallbackOverlay();
  };

  CSS25DFallbackImpl.prototype.setSanyuanMode = function (modeId) {
    this._resetStandardSongStyles();
    this._unfoldT = 1.0;
    var modes = this.data.SANYUAN_MODES || [];
    for (var i = 0; i < modes.length; i++) {
      if (modes[i].id === modeId) {
        var m = modes[i];
        this._camPos = m.cameraPos.slice();
        var lp = m.layerProfile || {};
        if (this._layers.backdrop && lp.bgTint) this._layers.backdrop.style.backgroundColor = lp.bgTint;
        this._peakScaleY = typeof lp.peakScaleY === 'number' ? lp.peakScaleY : 1.0;
        if (modeId === 'gaoyuan') { this._zoomScale = 1.48; this._panY = 85; }
        else if (modeId === 'shenyuan') { this._zoomScale = 1.62; this._panX = -112; this._panY = -12; }
        else if (modeId === 'pingyuan') { this._zoomScale = 1.56; this._panX = 118; this._panY = 8; }
        break;
      }
    }
    this._applyParallax();
    this._refreshFallbackOverlay();
  };

  CSS25DFallbackImpl.prototype.replaySanyuanSweep = function () { this.setSanyuanMode(this.owner.state.activeSanyuan || 'all'); };
  CSS25DFallbackImpl.prototype.setSanyuanContrastAlt = function () { this._applyParallax(); };
  CSS25DFallbackImpl.prototype.setPerspectiveCompare = function () { this._refreshFallbackOverlay(); };
  CSS25DFallbackImpl.prototype.setGuideVisible = function () { this._refreshFallbackOverlay(); };
  CSS25DFallbackImpl.prototype.setDynastyGuideMode = function () { this._refreshFallbackOverlay(); };

  CSS25DFallbackImpl.prototype.applyCunfaToMainPeak = function (cunfaId) {
    this._cunfaApplied = true; this._appliedCunfaId = cunfaId || 'juanyun'; this._cunfaStrength = 0.88;
    if (!this._layers.mainPeak) return;
    this._layers.mainPeak.style.filter = 'contrast(' + (cunfaId === 'fupi' || cunfaId === 'yudian' ? 1.32 : 1.08) + ')';
  };

  CSS25DFallbackImpl.prototype.resetMainPeakCunfa = function () {
    this._cunfaApplied = false; this._appliedCunfaId = 'juanyun'; this._cunfaStrength = 0.0;
    if (this._layers.mainPeak) this._layers.mainPeak.style.filter = 'none';
  };

  CSS25DFallbackImpl.prototype.setDynastyEra = function (eraId) {
    var eras = this.data.DYNASTY_ERAS || [], vs = null;
    for (var i = 0; i < eras.length; i++) { if (eras[i].id === eraId) { vs = eras[i].visualState; break; } }
    if (!vs) return;
    this._cunfaStrength = 0.0; this._unfoldT = 0.0; this._camPos = vs.cameraPos.slice();
    this._peakScaleY = vs.peakScaleY;
    this._zoomScale = eraId === 'nansong' ? 1.52 : 1.0;
    this._panX = eraId === 'nansong' ? -96 : 0;
    this._panY = eraId === 'nansong' ? -120 : 0;
    if (this._layers.backdrop) this._layers.backdrop.style.backgroundColor = vs.bgTint;
    if (this._layers.mainPeak) {
      this._layers.mainPeak.style.opacity = String(vs.mainPeakFade);
      this._layers.mainPeak.style.filter = eraId === 'suitang'
        ? 'sepia(0.35) hue-rotate(125deg) saturate(1.85) contrast(1.08)'
        : 'contrast(' + (vs.contrastBoost || 1.0) + ')';
    }
    if (this._layers.weijinFigures) this._layers.weijinFigures.style.opacity = String(vs.weijinAlpha);
    if (this._layers.yuanCalligraphy) this._layers.yuanCalligraphy.style.opacity = String(vs.calligraphyAlpha);
    this._applyParallax();
  };

  CSS25DFallbackImpl.prototype.resetView = function () {
    this._dragYaw = 0; this._dragPitch = 0; this._zoomOffset = 0;
    this._applyActCamera(this.owner.state.actId);
    this._applyParallax();
  };

  CSS25DFallbackImpl.prototype.snapTransitions = function () { this._applyParallax(); };
  CSS25DFallbackImpl.prototype._refreshFallbackOverlay = function () {
    if (!this._overlay) return;
    var st = this.owner.state;
    this._overlay.dataset.guide = String(st.guideVisible);
    this._overlay.dataset.compare = String(st.perspectiveCompare);
    this._overlay.dataset.dynastyGuideMode = st.dynastyGuideMode || '3d';
  };

  CSS25DFallbackImpl.prototype.getCameraPos = function () { return this._camPos; };
  CSS25DFallbackImpl.prototype.getCunfaStrength = function () { return this._cunfaStrength; };
  CSS25DFallbackImpl.prototype.getUnfoldT = function () { return this._unfoldT; };
  CSS25DFallbackImpl.prototype.getDioramaLayerCount = function () { return 0; };
  CSS25DFallbackImpl.prototype.getHighlightedStop = function () { return this._highlightedStop; };
  CSS25DFallbackImpl.prototype.getTriangleCount = function () { return 0; };

  CSS25DFallbackImpl.prototype.dispose = function () {
    this._disposed = true;
    if (this._unbindGestures) { this._unbindGestures(); this._unbindGestures = null; }
    if (this._root && this._root.parentNode) this._root.parentNode.removeChild(this._root);
  };

  global.ShanshuiWorld = ShanshuiWorld;
})(typeof window !== 'undefined' ? window : globalThis);

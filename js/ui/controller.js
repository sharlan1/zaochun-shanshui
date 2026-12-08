(function (global) {
  'use strict';

  var ASSET_FALLBACK_PATHS = {
    bg_silk_paper: 'assets/layers/bg_silk_paper.jpg',
    env_wide_valley_panorama: 'assets/layers/env_wide_valley_panorama.jpg',
    env_pingyuan_horizon: 'assets/layers/env_pingyuan_horizon.jpg',
    zaochuntu_authentic_web: 'assets/layers/zaochuntu_authentic_web.jpg',
    zaochuntu_depth_map: 'assets/layers/zaochuntu_depth_map.png',
    obj_twin_pines: 'assets/layers/obj_twin_pines.jpg',
    obj_twin_pines_alpha: 'assets/layers/obj_twin_pines_alpha.png',
    obj_fg_boulder: 'assets/layers/obj_fg_boulder.jpg',
    obj_fg_boulder_alpha: 'assets/layers/obj_fg_boulder_alpha.png',
    obj_wood_bridge: 'assets/layers/obj_wood_bridge.jpg',
    obj_wood_bridge_alpha: 'assets/layers/obj_wood_bridge_alpha.png',
    obj_fishing_boat: 'assets/layers/obj_fishing_boat.jpg',
    obj_fishing_boat_alpha: 'assets/layers/obj_fishing_boat_alpha.png',
    obj_cottages: 'assets/layers/obj_cottages.jpg',
    obj_cottages_alpha: 'assets/layers/obj_cottages_alpha.png',
    obj_monastery: 'assets/layers/obj_monastery.jpg',
    obj_monastery_alpha: 'assets/layers/obj_monastery_alpha.png',
    obj_waterfall_cliff: 'assets/layers/obj_waterfall_cliff.jpg',
    obj_waterfall_cliff_alpha: 'assets/layers/obj_waterfall_cliff_alpha.png',
    obj_canyon_crag: 'assets/layers/obj_canyon_crag.jpg',
    obj_canyon_crag_alpha: 'assets/layers/obj_canyon_crag_alpha.png',
    obj_portal_cliff: 'assets/layers/obj_portal_cliff.jpg',
    obj_portal_cliff_alpha: 'assets/layers/obj_portal_cliff_alpha.png',
    obj_layered_peaks: 'assets/layers/obj_layered_peaks.jpg',
    obj_layered_peaks_alpha: 'assets/layers/obj_layered_peaks_alpha.png',
    obj_deep_ranges: 'assets/layers/obj_deep_ranges.jpg',
    obj_deep_ranges_alpha: 'assets/layers/obj_deep_ranges_alpha.png',
    obj_pingyuan_sandbar: 'assets/layers/obj_pingyuan_sandbar.jpg',
    obj_pingyuan_sandbar_alpha: 'assets/layers/obj_pingyuan_sandbar_alpha.png',
    obj_main_summit: 'assets/layers/obj_main_summit.jpg',
    obj_main_summit_alpha: 'assets/layers/obj_main_summit_alpha.png',
    obj_main_summit_depth: 'assets/layers/obj_main_summit_depth.png',
    sanyuan_contrast_gaoyuan: 'assets/layers/sanyuan_contrast_gaoyuan.jpg',
    sanyuan_contrast_shenyuan: 'assets/layers/sanyuan_contrast_shenyuan.jpg',
    sanyuan_contrast_pingyuan: 'assets/layers/sanyuan_contrast_pingyuan.jpg',
    compare_zaochuntu_composite: 'assets/layers/compare_zaochuntu_composite.jpg',
    layer_cloud_wisp: 'assets/layers/layer_cloud_wisp.png',
    layer_weijin_figures: 'assets/layers/layer_weijin_figures.png',
    layer_yuan_calligraphy: 'assets/layers/layer_yuan_calligraphy.png',
    cunfa_rock_outline: 'assets/layers/cunfa_rock_outline.png',
    cunfa_rock_mask: 'assets/layers/cunfa_rock_mask.png',
    demo_cunfa_juanyun: 'assets/layers/demo_cunfa_juanyun.jpg',
    demo_cunfa_yudian: 'assets/layers/demo_cunfa_yudian.jpg',
    demo_cunfa_pima: 'assets/layers/demo_cunfa_pima.jpg',
    demo_cunfa_fupi: 'assets/layers/demo_cunfa_fupi.jpg',
    demo_cunfa_zhedai: 'assets/layers/demo_cunfa_zhedai.jpg',
    demo_cunfa_midian: 'assets/layers/demo_cunfa_midian.jpg'
  };

  var CIRCLED_NUMS = ['①', '②', '③', '④', '⑤'];

  function resolveAssetMap() {
    var keys = Object.keys(ASSET_FALLBACK_PATHS);
    var map = {};
    var provided = (global.SHANSHUI_ASSETS && typeof global.SHANSHUI_ASSETS === 'object')
      ? global.SHANSHUI_ASSETS
      : null;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      map[k] = (provided && provided[k]) ? provided[k] : ASSET_FALLBACK_PATHS[k];
    }
    return map;
  }

  function findItemById(list, id) {
    if (!Array.isArray(list)) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  function findIndexById(list, id) {
    if (!Array.isArray(list)) return -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return i;
    }
    return -1;
  }

  function shortStepTitle(title) {
    if (!title) return '';
    var parts = String(title).split('·');
    return parts.length > 1 ? parts[1].trim() : title;
  }

  function shortMasterSubtitle(master) {
    if (!master) return '';
    var cleaned = String(master).split('/')[0];
    var parts = cleaned.split('·');
    return parts.length > 1 ? parts[parts.length - 1].trim() : cleaned.trim();
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function bootApp() {
    var DATA = global.SHANSHUI_DATA;
    if (!DATA) return;

    var Audio = global.GuqinAudio || null;
    var assetMap = resolveAssetMap();

    var els = {
      stageContainer: document.getElementById('stage-container'),
      loadingOverlay: document.getElementById('loading-overlay'),
      fallbackBadge: document.getElementById('fallback-badge'),
      actTabs: document.getElementById('act-tabs'),
      btnAudio: document.getElementById('btn-audio'),
      audioLabel: document.getElementById('audio-label'),
      audioWave1: document.getElementById('audio-wave-1'),
      audioWave2: document.getElementById('audio-wave-2'),
      btnFullscreen: document.getElementById('btn-fullscreen'),
      fullscreenLabel: document.getElementById('fullscreen-label'),

      commentaryPlaque: document.getElementById('commentary-plaque'),
      plaqueBadge: document.getElementById('plaque-badge'),
      plaqueMeta: document.getElementById('plaque-meta'),
      btnPlaqueCollapse: document.getElementById('btn-plaque-collapse'),
      plaqueTitle: document.getElementById('plaque-title'),
      plaqueQuote: document.getElementById('plaque-quote'),
      plaqueBody: document.getElementById('plaque-body'),
      plaqueExtra: document.getElementById('plaque-extra'),

      songScrollMount: document.getElementById('song-scroll-mount'),
      masterpieceTitle: document.getElementById('masterpiece-title'),
      masterpiecePedigree: document.getElementById('masterpiece-pedigree'),
      masterpieceSubtitle: document.getElementById('masterpiece-subtitle'),

      dynastyGuideOverlay: document.getElementById('dynasty-guide-overlay'),
      dynastyGuideBox: document.getElementById('dynasty-guide-box'),
      dynastyGuideLabel: document.getElementById('dynasty-guide-label'),
      dynastyVoidBadge: document.getElementById('dynasty-void-badge'),

      perspectiveCompareStage: document.getElementById('perspective-compare-stage'),
      btnCompareModeSplit: document.getElementById('btn-compare-mode-split'),
      btnCompareModeCurtain: document.getElementById('btn-compare-mode-curtain'),
      btnCompareClose: document.getElementById('btn-compare-close'),
      compareSplitView: document.getElementById('compare-split-view'),
      compareCurtainView: document.getElementById('compare-curtain-view'),
      compareWestTitle: document.getElementById('compare-west-title'),
      compareWestBadge: document.getElementById('compare-west-badge'),
      compareWestImg: document.getElementById('compare-west-img'),
      compareWestSvg: document.getElementById('compare-west-svg'),
      compareWestTakeaway: document.getElementById('compare-west-takeaway'),
      compareWestLosses: document.getElementById('compare-west-losses'),
      compareEastTitle: document.getElementById('compare-east-title'),
      compareEastBadge: document.getElementById('compare-east-badge'),
      compareEastImg: document.getElementById('compare-east-img'),
      compareEastSvg: document.getElementById('compare-east-svg'),
      compareEastTakeaway: document.getElementById('compare-east-takeaway'),
      compareJumpPills: document.getElementById('compare-jump-pills'),
      compareCurtainStage: document.getElementById('compare-curtain-stage'),
      compareCurtainImg: document.getElementById('compare-curtain-img'),
      compareCurtainWestSvg: document.getElementById('compare-curtain-west-svg'),
      compareCurtainEastSvg: document.getElementById('compare-curtain-east-svg'),
      compareCurtainDivider: document.getElementById('compare-curtain-divider'),
      compareCurtainRange: document.getElementById('compare-curtain-range'),
      compareCurtainJumpPills: document.getElementById('compare-curtain-jump-pills'),

      cunfaPanel: document.getElementById('cunfa-panel'),
      cunfaTitle: document.getElementById('cunfa-title'),
      cunfaMaster: document.getElementById('cunfa-master'),
      cunfaObjectBadge: document.getElementById('cunfa-object-badge'),
      cunfaCharacter: document.getElementById('cunfa-character'),
      cunfaStrokeCount: document.getElementById('cunfa-stroke-count'),
      cunfaRule: document.getElementById('cunfa-rule'),
      cunfaGeology: document.getElementById('cunfa-geology'),
      cunfaDiagramSvg: document.getElementById('cunfa-diagram-svg'),
      cunfaMount: document.getElementById('cunfa-mount'),
      cunfaDemoCanvas: document.getElementById('cunfa-demo-canvas'),
      cunfaDemoRefImg: document.getElementById('cunfa-demo-ref-img'),
      btnCunfaTabAnim: document.getElementById('btn-cunfa-tab-anim'),
      btnCunfaTabImage: document.getElementById('btn-cunfa-tab-image'),
      btnCunfaDemoPause: document.getElementById('btn-cunfa-demo-pause'),
      cunfaDemoCaption: document.getElementById('cunfa-demo-caption'),
      cunfaDemoInsight: document.getElementById('cunfa-demo-insight'),
      cunfaToast: document.getElementById('cunfa-toast'),

      bottomDockWrap: document.getElementById('bottom-dock-wrap'),
      btnDockToggle: document.getElementById('btn-dock-toggle'),
      dockWoyou: document.getElementById('dock-woyou'),
      btnEnterPainting: document.getElementById('btn-enter-painting'),
      enterPaintingTitle: document.getElementById('enter-painting-title'),
      enterPaintingSub: document.getElementById('enter-painting-sub'),
      btnAutoCruise: document.getElementById('btn-auto-cruise'),
      autoCruiseTitle: document.getElementById('auto-cruise-title'),
      autoCruiseSub: document.getElementById('auto-cruise-sub'),
      btnWalkPrev: document.getElementById('btn-walk-prev'),
      walkPrevSub: document.getElementById('walk-prev-sub'),
      btnWalkNext: document.getElementById('btn-walk-next'),
      walkNextTitle: document.getElementById('walk-next-title'),
      walkNextSub: document.getElementById('walk-next-sub'),
      woyouWalkTrail: document.getElementById('woyou-walk-trail'),
      woyouScrubberWrap: document.getElementById('woyou-scrubber-wrap'),
      woyouWalkScrubber: document.getElementById('woyou-walk-scrubber'),
      woyouScrubberReadout: document.getElementById('woyou-scrubber-readout'),
      woyouTally: document.getElementById('woyou-tally'),

      dockSanyuan: document.getElementById('dock-sanyuan'),
      sanyuanModesGroup: document.getElementById('sanyuan-modes-group'),
      btnSanyuanContrastAlt: document.getElementById('btn-sanyuan-contrast-alt'),
      sanyuanContrastTitle: document.getElementById('sanyuan-contrast-title'),
      sanyuanContrastSub: document.getElementById('sanyuan-contrast-sub'),
      btnSanyuanReplay: document.getElementById('btn-sanyuan-replay'),
      btnSanyuanTriptych: document.getElementById('btn-sanyuan-triptych'),
      sanyuanTriptychStage: document.getElementById('sanyuan-triptych-stage'),
      sanyuanTriptychGrid: document.getElementById('sanyuan-triptych-grid'),
      btnTriptychClose: document.getElementById('btn-triptych-close'),
      btnPerspectiveCompare: document.getElementById('btn-perspective-compare'),

      dockCunfa: document.getElementById('dock-cunfa'),
      cunfaButtonsGroup: document.getElementById('cunfa-buttons-group'),
      btnCunfaDemo: document.getElementById('btn-cunfa-demo'),
      btnCunfaClear: document.getElementById('btn-cunfa-clear'),
      btnCunfaApply: document.getElementById('btn-cunfa-apply'),
      btnCunfaBoardToggle: document.getElementById('btn-cunfa-board-toggle'),
      cunfaBoardToggleTitle: document.getElementById('cunfa-board-toggle-title'),

      dockDynasty: document.getElementById('dock-dynasty'),
      dynastySlider: document.getElementById('dynasty-slider'),
      dynastyStepReadout: document.getElementById('dynasty-step-readout'),
      dynastyErasGroup: document.getElementById('dynasty-eras-group'),
      btnOpenSummary: document.getElementById('btn-open-summary'),

      teacherToggle: document.getElementById('teacher-toggle'),
      teacherDrawer: document.getElementById('teacher-drawer'),
      btnTeacherGuide: document.getElementById('btn-teacher-guide'),
      btnTeacherPrompt: document.getElementById('btn-teacher-prompt'),
      btnTeacherReset: document.getElementById('btn-teacher-reset'),
      btnTeacherAmbience: document.getElementById('btn-teacher-ambience'),
      ambienceStatusChip: document.getElementById('ambience-status-chip'),

      promptModal: document.getElementById('prompt-modal'),
      promptActBadge: document.getElementById('prompt-act-badge'),
      promptCounter: document.getElementById('prompt-counter'),
      promptQuestion: document.getElementById('prompt-question'),
      promptTipBox: document.getElementById('prompt-tip-box'),
      btnPromptNext: document.getElementById('btn-prompt-next'),
      btnPromptTip: document.getElementById('btn-prompt-tip'),
      btnPromptClose: document.getElementById('btn-prompt-close'),

      summaryModal: document.getElementById('summary-modal'),
      summaryGrid: document.getElementById('summary-grid'),
      btnSummaryClose: document.getElementById('btn-summary-close')
    };

    var appState = {
      actId: 'woyou',
      insidePainting: false,
      walkStep: -1,
      walkProgress: 0.0,
      autoCruising: false,
      activeStop: null,
      visitedStops: [],
      activeSanyuan: 'all',
      sanyuanRevealed: true,
      sanyuanContrastAlt: false,
      sanyuanTriptych: false,
      perspectiveCompare: false,
      perspectiveCompareMode: 'split',
      perspectiveCurtainPct: 50,
      activeCunfa: (DATA.CUNFA_LIST[0] && DATA.CUNFA_LIST[0].id) || 'juanyun',
      cunfaApplied: false,
      cunfaBoardOpen: true,
      cunfaDemoTab: 'image',
      cunfaDemoPaused: false,
      cunfaStrokeCount: 0,
      activeEra: 'beisong',
      guideVisible: false,
      promptOpen: false,
      promptIndex: 0,
      promptTipVisible: false,
      summaryOpen: false,
      plaqueCollapsed: false,
      dockCollapsed: false,
      teacherDrawerOpen: false,
      muted: false,
      ambienceOn: false
    };

    var audioUnlocked = false;
    var toastTimer = null;
    var loaderHidden = false;
    var world = null;
    var cunfaStudio = null;

    function unlockAudio() {
      if (!Audio) return;
      if (!audioUnlocked) {
        audioUnlocked = true;
        Audio.init();
      } else {
        Audio.init();
      }
    }

    function playAudioPluck(noteIdx, gain) {
      if (!Audio || !audioUnlocked) return;
      Audio.playPluck(noteIdx, gain);
    }

    function playAudioSealChord(stopIdx) {
      if (!Audio || !audioUnlocked) return;
      Audio.playSealChord(stopIdx);
    }

    function playAudioEraShift(eraIdx) {
      if (!Audio || !audioUnlocked) return;
      Audio.playEraShift(eraIdx);
    }

    function hideLoader() {
      if (loaderHidden) return;
      loaderHidden = true;
      if (els.loadingOverlay) {
        els.loadingOverlay.classList.add('is-hidden');
        setTimeout(function () {
          if (els.loadingOverlay) els.loadingOverlay.hidden = true;
        }, 460);
      }
    }

    function showCunfaToast(msg) {
      if (!els.cunfaToast) return;
      if (toastTimer) clearTimeout(toastTimer);
      els.cunfaToast.textContent = msg;
      els.cunfaToast.hidden = false;
      toastTimer = setTimeout(function () {
        if (els.cunfaToast) els.cunfaToast.hidden = true;
      }, 2400);
    }

    function hideCunfaToast() {
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      if (els.cunfaToast) els.cunfaToast.hidden = true;
    }

    function buildWesternCompareSvg(west, prefix) {
      if (!west || !west.viewportBox || !west.vanishingPoint) return '';
      var W = 1000;
      var H = 750;
      var vx = west.viewportBox.x * W;
      var vy = west.viewportBox.y * H;
      var vw = west.viewportBox.w * W;
      var vh = west.viewportBox.h * H;
      var vx2 = vx + vw;
      var vy2 = vy + vh;
      var hy = (typeof west.horizonY === 'number' ? west.horizonY : 0.556) * H;
      var vpx = west.vanishingPoint.x * W;
      var vpy = west.vanishingPoint.y * H;

      var maskPath = 'M0,0 H' + W + ' V' + H + ' H0 Z M' +
        vx.toFixed(1) + ',' + vy.toFixed(1) + ' V' + vy2.toFixed(1) +
        ' H' + vx2.toFixed(1) + ' V' + vy.toFixed(1) + ' Z';

      var rayTargets = [
        [vx, vy],
        [vx2, vy],
        [vx, vy + vh * 0.28],
        [vx2, vy + vh * 0.28],
        [vx, vy2],
        [vx2, vy2]
      ];
      var raysSvg = '';
      for (var r = 0; r < rayTargets.length; r++) {
        raysSvg += '<line x1="' + vpx.toFixed(1) + '" y1="' + vpy.toFixed(1) +
          '" x2="' + rayTargets[r][0].toFixed(1) + '" y2="' + rayTargets[r][1].toFixed(1) +
          '" stroke="#ff5e4d" stroke-width="2.2" stroke-dasharray="8 6" opacity="0.90" />';
      }

      var bLen = 22;
      var cornersSvg =
        '<path d="M' + vx.toFixed(1) + ',' + (vy + bLen).toFixed(1) + ' V' + vy.toFixed(1) + ' H' + (vx + bLen).toFixed(1) +
        ' M' + (vx2 - bLen).toFixed(1) + ',' + vy.toFixed(1) + ' H' + vx2.toFixed(1) + ' V' + (vy + bLen).toFixed(1) +
        ' M' + vx.toFixed(1) + ',' + (vy2 - bLen).toFixed(1) + ' V' + vy2.toFixed(1) + ' H' + (vx + bLen).toFixed(1) +
        ' M' + (vx2 - bLen).toFixed(1) + ',' + vy2.toFixed(1) + ' H' + vx2.toFixed(1) + ' V' + (vy2 - bLen).toFixed(1) +
        '" fill="none" stroke="#ffd98a" stroke-width="4.5" stroke-linecap="square" />';

      var spots = west.blindSpots || [];
      var pillLayouts = [
        { cx: 862, cy: 82, w: 244, h: 44 },
        { cx: 858, cy: 332, w: 252, h: 44 },
        { cx: 138, cy: 332, w: 244, h: 44 }
      ];
      var spotsSvg = '';
      for (var i = 0; i < spots.length; i++) {
        var bs = spots[i];
        var sx = bs.x * W;
        var sy = bs.y * H;
        var lay = pillLayouts[i] || { cx: sx, cy: Math.max(48, sy - 54), w: 244, h: 44 };
        var px = lay.cx - lay.w * 0.5;
        var py = lay.cy - lay.h * 0.5;
        var anchorX = lay.cx;
        var anchorY = lay.cy;
        if (i === 0) {
          anchorX = px;
          anchorY = lay.cy;
        } else if (i === 1) {
          anchorX = lay.cx - 32;
          anchorY = py + lay.h;
        } else {
          anchorX = lay.cx + 32;
          anchorY = py + lay.h;
        }
        spotsSvg +=
          '<g class="west-blind-spot">' +
            '<line x1="' + sx.toFixed(1) + '" y1="' + sy.toFixed(1) +
              '" x2="' + anchorX.toFixed(1) + '" y2="' + anchorY.toFixed(1) +
              '" stroke="#ff6c5c" stroke-width="2.6" stroke-dasharray="6 4" />' +
            '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) +
              '" r="14" fill="rgba(200, 60, 43, 0.30)" stroke="#ff7a6b" stroke-width="2.6" />' +
            '<path d="M' + (sx - 5).toFixed(1) + ',' + (sy - 5).toFixed(1) +
              ' L' + (sx + 5).toFixed(1) + ',' + (sy + 5).toFixed(1) +
              ' M' + (sx + 5).toFixed(1) + ',' + (sy - 5).toFixed(1) +
              ' L' + (sx - 5).toFixed(1) + ',' + (sy + 5).toFixed(1) +
              '" stroke="#fff4d6" stroke-width="2.6" stroke-linecap="round" />' +
            '<rect x="' + px.toFixed(1) + '" y="' + py.toFixed(1) +
              '" width="' + lay.w + '" height="' + lay.h + '" rx="22"' +
              ' fill="#b62c1e" stroke="#ffd98a" stroke-width="2.2" />' +
            '<text x="' + lay.cx.toFixed(1) + '" y="' + (lay.cy + 1).toFixed(1) +
              '" text-anchor="middle" dominant-baseline="central"' +
              ' fill="#fff7e8" font-size="20" font-weight="700" font-family="PingFang SC, Microsoft YaHei, sans-serif">' +
              '× ' + escapeXml(bs.label) + '</text>' +
          '</g>';
      }

      return [
        '<path d="', maskPath, '" fill="rgba(20, 22, 26, 0.66)" fill-rule="evenodd" />',
        '<rect x="', vx.toFixed(1), '" y="', vy.toFixed(1), '" width="', vw.toFixed(1), '" height="', vh.toFixed(1),
          '" fill="none" stroke="#e34534" stroke-width="3.6" />',
        cornersSvg,
        '<line x1="', vx.toFixed(1), '" y1="', hy.toFixed(1), '" x2="', vx2.toFixed(1), '" y2="', hy.toFixed(1),
          '" stroke="#ff6252" stroke-width="2.8" stroke-dasharray="10 6" />',
        raysSvg,
        '<rect x="', (vx + 10).toFixed(1), '" y="', (hy - 34).toFixed(1), '" width="88" height="28" rx="6" fill="rgba(182, 44, 30, 0.94)" stroke="#ffd98a" stroke-width="1.6" />',
        '<text x="', (vx + 54).toFixed(1), '" y="', (hy - 20).toFixed(1), '" text-anchor="middle" dominant-baseline="central" fill="#fff7e8" font-size="18" font-weight="700">视平线</text>',
        '<rect x="', (vpx - 102).toFixed(1), '" y="', (vy - 16).toFixed(1), '" width="204" height="32" rx="16" fill="#c83c2b" stroke="#ffd98a" stroke-width="2.0" />',
        '<text x="', vpx.toFixed(1), '" y="', vy.toFixed(1), '" text-anchor="middle" dominant-baseline="central" fill="#fff7e8" font-size="19" font-weight="700">固定相机取景框</text>',
        '<circle cx="', vpx.toFixed(1), '" cy="', vpy.toFixed(1), '" r="22" fill="rgba(227, 69, 52, 0.28)" />',
        '<circle cx="', vpx.toFixed(1), '" cy="', vpy.toFixed(1), '" r="14" fill="rgba(200, 60, 43, 0.9)" stroke="#ffd98a" stroke-width="2.8" />',
        '<line x1="', (vpx - 24).toFixed(1), '" y1="', vpy.toFixed(1), '" x2="', (vpx + 24).toFixed(1), '" y2="', vpy.toFixed(1), '" stroke="#fff4d6" stroke-width="2.2" />',
        '<line x1="', vpx.toFixed(1), '" y1="', (vpy - 24).toFixed(1), '" x2="', vpx.toFixed(1), '" y2="', (vpy + 24).toFixed(1), '" stroke="#fff4d6" stroke-width="2.2" />',
        '<circle cx="', vpx.toFixed(1), '" cy="', vpy.toFixed(1), '" r="5.5" fill="#fff4d6" />',
        '<rect x="', (vpx - 106).toFixed(1), '" y="', (vpy + 24).toFixed(1), '" width="212" height="34" rx="17" fill="rgba(182, 44, 30, 0.96)" stroke="#ffd98a" stroke-width="2.0" />',
        '<text x="', vpx.toFixed(1), '" y="', (vpy + 41).toFixed(1), '" text-anchor="middle" dominant-baseline="central" fill="#fff7e8" font-size="19" font-weight="700">唯一灭点（消失点）</text>',
        spotsSvg
      ].join('');
    }

    function buildChineseCompareSvg(east, prefix) {
      if (!east || !Array.isArray(east.viewpoints)) return '';
      var W = 1000;
      var H = 750;
      var defs = '<defs>';
      var groups = '';

      var pillSpecs = {
        gaoyuan: { cx: 846, cy: 86, w: 276, h: 44, tipX: 492, tipY: 108, leadFromX: 636, leadFromY: 86, leadToX: 708, leadToY: 86 },
        shenyuan: { cx: 868, cy: 364, w: 244, h: 44, tipX: 670, tipY: 396, leadFromX: 738, leadFromY: 364, leadToX: 746, leadToY: 364 },
        pingyuan: { cx: 128, cy: 330, w: 240, h: 44, tipX: 306, tipY: 360, leadFromX: 262, leadFromY: 330, leadToX: 248, leadToY: 330 }
      };

      for (var i = 0; i < east.viewpoints.length; i++) {
        var vp = east.viewpoints[i];
        var markerId = prefix + '-arrow-' + vp.id;
        defs +=
          '<marker id="' + markerId + '" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="strokeWidth">' +
            '<path d="M0,1 L8,4.5 L0,8 Z" fill="' + escapeXml(vp.color) + '" />' +
          '</marker>';

        var fx = vp.frame.x * W;
        var fy = vp.frame.y * H;
        var fw = vp.frame.w * W;
        var fh = vp.frame.h * H;
        var ex = vp.eyePos.x * W;
        var ey = vp.eyePos.y * H;
        var ps = pillSpecs[vp.id] || { cx: fx + fw * 0.5, cy: fy, w: 244, h: 44, tipX: fx + fw * 0.5, tipY: fy + fh * 0.5 };
        var px = ps.cx - ps.w * 0.5;
        var py = ps.cy - ps.h * 0.5;
        var numChar = CIRCLED_NUMS[i] || (vp.num + '.');

        // Start sightline slightly offset from eye icon circumference
        var dx = ps.tipX - ex;
        var dy = ps.tipY - ey;
        var dLen = Math.max(1, Math.hypot(dx, dy));
        var sx = ex + (dx / dLen) * 26;
        var sy = ey + (dy / dLen) * 26;

        var leadLine = (typeof ps.leadFromX === 'number')
          ? '<line x1="' + ps.leadFromX.toFixed(1) + '" y1="' + ps.leadFromY.toFixed(1) +
            '" x2="' + ps.leadToX.toFixed(1) + '" y2="' + ps.leadToY.toFixed(1) +
            '" stroke="' + escapeXml(vp.color) + '" stroke-width="2.4" stroke-dasharray="5 4" />'
          : '';

        groups +=
          '<g class="compare-hotspot" data-jump-sanyuan="' + escapeXml(vp.id) + '" tabindex="0" role="button" aria-label="点击切入3D ' + escapeXml(vp.label) + '">' +
            '<rect class="hotspot-rect" x="' + fx.toFixed(1) + '" y="' + fy.toFixed(1) +
              '" width="' + fw.toFixed(1) + '" height="' + fh.toFixed(1) +
              '" rx="12" fill="' + escapeXml(vp.color) + '" fill-opacity="0.06"' +
              ' stroke="' + escapeXml(vp.color) + '" stroke-width="3.6" />' +
            leadLine +
            '<line x1="' + sx.toFixed(1) + '" y1="' + sy.toFixed(1) +
              '" x2="' + ps.tipX.toFixed(1) + '" y2="' + ps.tipY.toFixed(1) +
              '" stroke="' + escapeXml(vp.color) + '" stroke-width="3.4"' +
              ' stroke-dasharray="8 5" marker-end="url(#' + markerId + ')" />' +
            '<g transform="translate(' + ex.toFixed(1) + ',' + ey.toFixed(1) + ')">' +
              '<circle cx="0" cy="0" r="22" fill="#fbf4e4" stroke="' + escapeXml(vp.color) + '" stroke-width="3.0" />' +
              '<circle cx="0" cy="-7" r="4" fill="' + escapeXml(vp.color) + '" />' +
              '<path d="M-7,10 L-1.5,-1.5 L1.5,-1.5 L6.5,10 M-5,3 L5,3" fill="none" stroke="' + escapeXml(vp.color) + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />' +
              '<ellipse cx="0" cy="1.5" rx="11" ry="5.5" fill="none" stroke="' + escapeXml(vp.color) + '" stroke-width="1.6" opacity="0.52" />' +
              '<circle cx="16" cy="-15" r="10" fill="' + escapeXml(vp.color) + '" stroke="#fbf4e4" stroke-width="1.8" />' +
              '<text x="16" y="-14.5" text-anchor="middle" dominant-baseline="central" fill="#fff7e8" font-size="13" font-weight="700">' + escapeXml(vp.num) + '</text>' +
            '</g>' +
            '<rect x="' + px.toFixed(1) + '" y="' + py.toFixed(1) +
              '" width="' + ps.w + '" height="' + ps.h + '" rx="22"' +
              ' fill="' + escapeXml(vp.color) + '" stroke="#fbf4e4" stroke-width="2.2" />' +
            '<text x="' + ps.cx.toFixed(1) + '" y="' + (ps.cy + 1).toFixed(1) +
              '" text-anchor="middle" dominant-baseline="central"' +
              ' fill="#fff7e8" font-size="19" font-weight="700" font-family="PingFang SC, Microsoft YaHei, sans-serif">' +
              numChar + ' ' + escapeXml(vp.label) + '</text>' +
          '</g>';
      }
      defs += '</defs>';
      return defs + groups;
    }

    function jumpFromCompareToSanyuan(modeId) {
      unlockAudio();
      setPerspectiveCompare(false);
      setSanyuanMode(modeId);
    }

    function bindCompareHotspots(svgEl) {
      if (!svgEl) return;
      var spots = svgEl.querySelectorAll('[data-jump-sanyuan]');
      for (var i = 0; i < spots.length; i++) {
        (function (el) {
          el.addEventListener('click', function (ev) {
            ev.stopPropagation();
            jumpFromCompareToSanyuan(el.getAttribute('data-jump-sanyuan'));
          });
          el.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              jumpFromCompareToSanyuan(el.getAttribute('data-jump-sanyuan'));
            }
          });
        })(spots[i]);
      }
    }

    function buildPerspectiveComparator() {
      var cmp = DATA.PERSPECTIVE_COMPARE_DATA;
      if (!cmp) return;

      var compositeSrc = assetMap[cmp.compositeAsset] || assetMap.compare_zaochuntu_composite || '';
      if (els.compareWestImg && compositeSrc) els.compareWestImg.src = compositeSrc;
      if (els.compareEastImg && compositeSrc) els.compareEastImg.src = compositeSrc;
      if (els.compareCurtainImg && compositeSrc) els.compareCurtainImg.src = compositeSrc;

      if (cmp.western) {
        if (els.compareWestTitle) els.compareWestTitle.textContent = '西方 · 单点焦点透视';
        if (els.compareWestBadge) els.compareWestBadge.textContent = '站定原地 · 单眼拍照';
        if (els.compareWestTakeaway) els.compareWestTakeaway.textContent = cmp.western.takeaway;
        if (els.compareWestLosses && Array.isArray(cmp.western.blindSpots)) {
          els.compareWestLosses.innerHTML = cmp.western.blindSpots.map(function (bs) {
            return '<span class="compare-loss-chip">× ' + escapeXml(bs.label) + '</span>';
          }).join('');
        }
        var westMarkup = buildWesternCompareSvg(cmp.western, 'split-west');
        if (els.compareWestSvg) els.compareWestSvg.innerHTML = westMarkup;
        if (els.compareCurtainWestSvg) els.compareCurtainWestSvg.innerHTML = buildWesternCompareSvg(cmp.western, 'curtain-west');
      }

      if (cmp.chinese) {
        if (els.compareEastTitle) els.compareEastTitle.textContent = '中国 · 三远散点透视';
        if (els.compareEastBadge) els.compareEastBadge.textContent = '边走边看 · 移步换景';
        if (els.compareEastTakeaway) els.compareEastTakeaway.textContent = cmp.chinese.takeaway;
        if (els.compareEastSvg) {
          els.compareEastSvg.innerHTML = buildChineseCompareSvg(cmp.chinese, 'split-east');
          bindCompareHotspots(els.compareEastSvg);
        }
        if (els.compareCurtainEastSvg) {
          els.compareCurtainEastSvg.innerHTML = buildChineseCompareSvg(cmp.chinese, 'curtain-east');
          bindCompareHotspots(els.compareCurtainEastSvg);
        }

        var jumpTargets = [els.compareJumpPills, els.compareCurtainJumpPills];
        var shortLabels = {
          gaoyuan: '① 切入3D高远',
          shenyuan: '② 切入3D深远',
          pingyuan: '③ 切入3D平远'
        };
        for (var j = 0; j < jumpTargets.length; j++) {
          var box = jumpTargets[j];
          if (!box) continue;
          box.innerHTML = '';
          for (var v = 0; v < cmp.chinese.viewpoints.length; v++) {
            var vp = cmp.chinese.viewpoints[v];
            var jBtn = document.createElement('button');
            jBtn.type = 'button';
            jBtn.className = 'compare-jump-btn is-' + vp.id;
            jBtn.setAttribute('data-jump-sanyuan', vp.id);
            jBtn.textContent = shortLabels[vp.id] || (vp.num + ' · ' + vp.label);
            (function (id) {
              jBtn.addEventListener('click', function () {
                jumpFromCompareToSanyuan(id);
              });
            })(vp.id);
            box.appendChild(jBtn);
          }
        }
      }
    }

    // -----------------------------------------------------------------------
    // Dynamic DOM Builders (driven from SHANSHUI_DATA)
    // -----------------------------------------------------------------------

    function buildDockButtons() {
      // Act 1 5-step walk-in trail
      if (els.woyouWalkTrail) {
        els.woyouWalkTrail.innerHTML = '';
        var walkSteps = DATA.WOYOU_WALK_STEPS || [];
        for (var w = 0; w < walkSteps.length; w++) {
          if (w > 0) {
            var conn = document.createElement('span');
            conn.className = 'walk-connector';
            conn.setAttribute('data-connector-index', String(w - 1));
            conn.setAttribute('aria-hidden', 'true');
            els.woyouWalkTrail.appendChild(conn);
          }
          var step = walkSteps[w];
          var sBtn = document.createElement('button');
          sBtn.type = 'button';
          sBtn.className = 'seal-btn walk-node-btn';
          sBtn.setAttribute('data-step-index', String(step.stepIndex));
          if (step.stopId) {
            sBtn.setAttribute('data-stop', step.stopId);
          }
          var numChar = CIRCLED_NUMS[w] || String(w + 1);
          sBtn.innerHTML =
            '<span class="walk-node-top">' +
              '<span class="walk-step-num">' + numChar + '</span>' +
              '<span class="btn-title">' + shortStepTitle(step.title) + '</span>' +
            '</span>' +
            '<span class="walk-seal-chip">[' + step.seal + ']</span>';
          (function (stepIndex) {
            sBtn.addEventListener('click', function () {
              unlockAudio();
              setWalkStep(stepIndex);
            });
          })(step.stepIndex);
          els.woyouWalkTrail.appendChild(sBtn);
        }
      }

      // Act 2 Sanyuan modes
      if (els.sanyuanModesGroup) {
        els.sanyuanModesGroup.innerHTML = '';
        for (var s = 0; s < DATA.SANYUAN_MODES.length; s++) {
          var mode = DATA.SANYUAN_MODES[s];
          var mBtn = document.createElement('button');
          mBtn.type = 'button';
          mBtn.className = 'dock-btn';
          mBtn.setAttribute('data-sanyuan', mode.id);
          mBtn.innerHTML =
            '<span class="btn-title">' + mode.name + '</span>' +
            '<span class="btn-sub">' + mode.badge + '</span>';
          (function (id) {
            mBtn.addEventListener('click', function () {
              unlockAudio();
              setSanyuanMode(id);
            });
          })(mode.id);
          els.sanyuanModesGroup.appendChild(mBtn);
        }
      }

      // Act 3 Cunfa buttons
      if (els.cunfaButtonsGroup) {
        els.cunfaButtonsGroup.innerHTML = '';
        for (var c = 0; c < DATA.CUNFA_LIST.length; c++) {
          var cunfa = DATA.CUNFA_LIST[c];
          var cBtn = document.createElement('button');
          cBtn.type = 'button';
          cBtn.className = 'cunfa-btn';
          cBtn.setAttribute('data-cunfa', cunfa.id);
          cBtn.innerHTML =
            '<span class="btn-title">' + cunfa.name + '</span>' +
            '<span class="btn-sub">' + shortMasterSubtitle(cunfa.master) + '</span>';
          (function (id) {
            cBtn.addEventListener('click', function () {
              unlockAudio();
              selectCunfa(id);
            });
          })(cunfa.id);
          els.cunfaButtonsGroup.appendChild(cBtn);
        }
      }

      // Act 4 Dynasty era buttons
      if (els.dynastyErasGroup) {
        els.dynastyErasGroup.innerHTML = '';
        for (var e = 0; e < DATA.DYNASTY_ERAS.length; e++) {
          var era = DATA.DYNASTY_ERAS[e];
          var eBtn = document.createElement('button');
          eBtn.type = 'button';
          eBtn.className = 'era-btn';
          eBtn.setAttribute('data-era', era.id);
          eBtn.innerHTML =
            '<span class="btn-title">' + era.era + '</span>' +
            '<span class="btn-sub">' + era.period + '</span>';
          (function (id) {
            eBtn.addEventListener('click', function () {
              unlockAudio();
              setDynastyEra(id);
            });
          })(era.id);
          els.dynastyErasGroup.appendChild(eBtn);
        }
      }

      // Act 4 Summary Roadmap cards
      if (els.summaryGrid) {
        els.summaryGrid.innerHTML = '';
        for (var r = 0; r < DATA.APPRECIATION_SUMMARY.length; r++) {
          var step = DATA.APPRECIATION_SUMMARY[r];
          var card = document.createElement('article');
          card.className = 'summary-step-card';
          card.innerHTML =
            '<div class="summary-step-top">' +
              '<span class="summary-step-num">' + step.step + '</span>' +
              '<span class="seal-mark summary-step-seal">' + step.seal + '</span>' +
            '</div>' +
            '<h3 class="summary-step-title">' + step.title + '</h3>' +
            '<p class="summary-step-body">' + step.takeaway + '</p>';
          els.summaryGrid.appendChild(card);
        }
      }
    }

    // -----------------------------------------------------------------------
    // UI Sync Helpers
    // -----------------------------------------------------------------------

    function syncTopBar() {
      var tabs = els.actTabs ? els.actTabs.querySelectorAll('.act-tab') : [];
      for (var i = 0; i < tabs.length; i++) {
        var tab = tabs[i];
        var isActive = tab.getAttribute('data-act') === appState.actId;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      }

      els.dockWoyou.hidden = appState.actId !== 'woyou';
      els.dockSanyuan.hidden = appState.actId !== 'sanyuan';
      els.dockCunfa.hidden = appState.actId !== 'cunfa';
      els.dockDynasty.hidden = appState.actId !== 'dynasty';
    }

    function syncAudioUI() {
      var muted = Audio ? Audio.isMuted() : appState.muted;
      appState.muted = muted;
      if (els.btnAudio) {
        els.btnAudio.classList.toggle('is-muted', muted);
        els.btnAudio.setAttribute('aria-pressed', muted ? 'false' : 'true');
      }
      if (els.audioLabel) {
        els.audioLabel.textContent = muted ? '已静音' : '古琴声效';
      }
      if (els.audioWave1) els.audioWave1.style.display = muted ? 'none' : '';
      if (els.audioWave2) els.audioWave2.style.display = muted ? 'none' : '';
    }

    function syncSongScrollMount() {
      var meta = DATA.WORK_METADATA || {};
      if (els.masterpieceTitle && meta.author && meta.title) {
        els.masterpieceTitle.textContent = meta.author + meta.title;
      }
      if (els.masterpiecePedigree && meta.year) {
        els.masterpiecePedigree.textContent = meta.year + ' · 台北故宫馆藏公版真迹';
      }
      if (els.masterpieceSubtitle && meta.subtitle) {
        els.masterpieceSubtitle.textContent = meta.subtitle;
      }
      if (els.songScrollMount) {
        var showExteriorScroll = appState.actId === 'woyou' && !appState.insidePainting;
        els.songScrollMount.classList.toggle('is-dissolved', !showExteriorScroll);
      }
    }

    function syncWoyouUI() {
      var walkSteps = DATA.WOYOU_WALK_STEPS || [];
      var curStepIdx = appState.walkStep;

      if (els.btnEnterPainting) {
        els.btnEnterPainting.classList.toggle('is-inside', appState.insidePainting);
        els.btnEnterPainting.classList.toggle('is-pulsing', !appState.insidePainting);
      }
      if (els.enterPaintingTitle) {
        els.enterPaintingTitle.textContent = appState.insidePainting ? '返回展轴' : '破壁入画 · 踏春寻径';
      }
      if (els.enterPaintingSub) {
        els.enterPaintingSub.textContent = appState.insidePainting ? '退回立轴' : '踏入北宋山水三维画境';
      }

      if (els.btnWalkPrev) {
        els.btnWalkPrev.hidden = !appState.insidePainting;
      }
      if (els.walkPrevSub) {
        els.walkPrevSub.textContent = curStepIdx <= 0 ? '退回展轴' : '回第 ' + curStepIdx + ' 站';
      }

      if (els.btnWalkNext) {
        els.btnWalkNext.hidden = !appState.insidePainting;
        var atEnd = appState.insidePainting && curStepIdx >= walkSteps.length - 1;
        els.btnWalkNext.classList.toggle('is-complete-loop', atEnd);
        if (els.walkNextTitle) {
          els.walkNextTitle.textContent = atEnd ? '已达深山古寺 · 重新踏春' : '向前漫步 →';
        }
        if (els.walkNextSub) {
          if (atEnd) {
            els.walkNextSub.textContent = '回到山门再走一遍';
          } else {
            var nextIdx = Math.max(0, curStepIdx) + 1;
            var nextStep = walkSteps[nextIdx] || walkSteps[0];
            els.walkNextSub.textContent = nextStep ? nextStep.actionLabel : '';
          }
        }
      }

      if (els.btnAutoCruise) {
        var cruising = Boolean(appState.autoCruising);
        els.btnAutoCruise.classList.toggle('is-active', cruising);
        els.btnAutoCruise.setAttribute('aria-pressed', cruising ? 'true' : 'false');
        if (els.autoCruiseTitle) {
          els.autoCruiseTitle.textContent = cruising ? '❚❚ 暂停巡游' : '▶ 影院巡游';
        }
        if (els.autoCruiseSub) {
          els.autoCruiseSub.textContent = cruising ? '全屏慢镜卧游中' : '一镜穿林入画';
        }
      }

      if (els.woyouScrubberWrap) {
        els.woyouScrubberWrap.hidden = !appState.insidePainting;
      }
      var pct = Math.max(20, Math.min(100, Math.round((appState.walkProgress || 0.25) * 100)));
      if (els.woyouWalkScrubber) {
        els.woyouWalkScrubber.value = String(pct);
      }
      if (els.woyouScrubberReadout) {
        els.woyouScrubberReadout.textContent = pct + '%';
      }

      var btns = els.woyouWalkTrail ? els.woyouWalkTrail.querySelectorAll('.walk-node-btn') : [];
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i];
        var stepIdx = parseInt(btn.getAttribute('data-step-index'), 10);
        var sid = btn.getAttribute('data-stop');
        var isActive = appState.insidePainting && stepIdx === curStepIdx;
        var isReached = appState.insidePainting && stepIdx <= curStepIdx;
        var isVisited = Boolean(sid) && appState.visitedStops.indexOf(sid) !== -1;
        btn.classList.toggle('is-active', isActive);
        btn.classList.toggle('is-reached', isReached);
        btn.classList.toggle('is-visited', isVisited);
      }

      var conns = els.woyouWalkTrail ? els.woyouWalkTrail.querySelectorAll('.walk-connector') : [];
      for (var c = 0; c < conns.length; c++) {
        var cIdx = parseInt(conns[c].getAttribute('data-connector-index'), 10);
        conns[c].classList.toggle('is-reached', appState.insidePainting && cIdx < curStepIdx);
      }

      if (els.woyouTally) {
        var count = appState.visitedStops.length;
        var total = DATA.WOYOU_STOPS.length;
        els.woyouTally.classList.toggle('is-complete', count >= total);
        els.woyouTally.innerHTML =
          '<span>已点亮 <strong>' + count + ' / ' + total + '</strong></span>' +
          '<span class="btn-sub">枚卧游印</span>';
      }
    }

    function syncSanyuanUI() {
      var btns = els.sanyuanModesGroup ? els.sanyuanModesGroup.querySelectorAll('.dock-btn') : [];
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i];
        var mid = btn.getAttribute('data-sanyuan');
        btn.classList.toggle('is-active', mid === appState.activeSanyuan);
      }
      if (els.btnPerspectiveCompare) {
        els.btnPerspectiveCompare.classList.toggle('is-compare-active', appState.perspectiveCompare);
        els.btnPerspectiveCompare.setAttribute('aria-pressed', appState.perspectiveCompare ? 'true' : 'false');
      }

      var curModeObj = findItemById(DATA.SANYUAN_MODES, appState.activeSanyuan);
      var hasContrastAlt = Boolean(curModeObj && curModeObj.contrastAlt);
      if (els.btnSanyuanContrastAlt) {
        els.btnSanyuanContrastAlt.hidden = !hasContrastAlt;
        els.btnSanyuanContrastAlt.classList.toggle('is-active', Boolean(appState.sanyuanContrastAlt));
        els.btnSanyuanContrastAlt.setAttribute('aria-pressed', appState.sanyuanContrastAlt ? 'true' : 'false');
      }
      if (els.sanyuanContrastTitle) {
        els.sanyuanContrastTitle.textContent = appState.sanyuanContrastAlt ? '切回三远意境' : '对比演示';
      }
      if (els.sanyuanContrastSub && curModeObj) {
        els.sanyuanContrastSub.textContent = curModeObj.contrastBtnLabel || '实景对照';
      }

      if (els.btnSanyuanTriptych) {
        els.btnSanyuanTriptych.classList.toggle('is-active', Boolean(appState.sanyuanTriptych));
        els.btnSanyuanTriptych.setAttribute('aria-pressed', appState.sanyuanTriptych ? 'true' : 'false');
      }
      if (els.sanyuanTriptychStage) {
        els.sanyuanTriptychStage.hidden = !(appState.actId === 'sanyuan' && appState.sanyuanTriptych);
      }

      var showComparator = appState.actId === 'sanyuan' && appState.perspectiveCompare;
      if (els.perspectiveCompareStage) {
        els.perspectiveCompareStage.hidden = !showComparator;
      }

      var isCurtain = appState.perspectiveCompareMode === 'curtain';
      if (els.btnCompareModeSplit) {
        els.btnCompareModeSplit.classList.toggle('is-active', !isCurtain);
        els.btnCompareModeSplit.setAttribute('aria-selected', !isCurtain ? 'true' : 'false');
      }
      if (els.btnCompareModeCurtain) {
        els.btnCompareModeCurtain.classList.toggle('is-active', isCurtain);
        els.btnCompareModeCurtain.setAttribute('aria-selected', isCurtain ? 'true' : 'false');
      }
      if (els.compareSplitView) {
        els.compareSplitView.hidden = isCurtain;
      }
      if (els.compareCurtainView) {
        els.compareCurtainView.hidden = !isCurtain;
      }

      var pct = Math.max(10, Math.min(90, Math.round(appState.perspectiveCurtainPct)));
      appState.perspectiveCurtainPct = pct;
      if (els.compareCurtainStage) {
        els.compareCurtainStage.style.setProperty('--curtain-pct', pct + '%');
      }
      if (els.compareCurtainDivider) {
        els.compareCurtainDivider.setAttribute('aria-valuenow', String(pct));
      }
      if (els.compareCurtainRange) {
        els.compareCurtainRange.value = String(pct);
      }
    }

    function syncCunfaStrokeBadge() {
      var count = cunfaStudio ? cunfaStudio.getStrokeCount() : appState.cunfaStrokeCount;
      appState.cunfaStrokeCount = count;
      if (els.cunfaStrokeCount) {
        els.cunfaStrokeCount.textContent = '已落笔 ' + count + ' 笔';
      }
    }

    function syncCunfaButtons() {
      var btns = els.cunfaButtonsGroup ? els.cunfaButtonsGroup.querySelectorAll('.cunfa-btn') : [];
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i];
        var cid = btn.getAttribute('data-cunfa');
        btn.classList.toggle('is-active', cid === appState.activeCunfa);
      }
    }

    function syncCunfaPanel() {
      var isCunfaAct = appState.actId === 'cunfa';
      if (els.cunfaPanel) {
        els.cunfaPanel.hidden = !isCunfaAct;
        els.cunfaPanel.classList.toggle('is-board-collapsed', !appState.cunfaBoardOpen);
      }
      if (els.btnCunfaBoardToggle) {
        els.btnCunfaBoardToggle.setAttribute('aria-pressed', appState.cunfaBoardOpen ? 'true' : 'false');
      }
      if (els.cunfaBoardToggleTitle) {
        els.cunfaBoardToggleTitle.textContent = appState.cunfaBoardOpen ? '收起画板赏主峰' : '展开研墨画板';
      }

      var item = findItemById(DATA.CUNFA_LIST, appState.activeCunfa) || DATA.CUNFA_LIST[0];
      if (!item) return;

      if (els.cunfaTitle) els.cunfaTitle.textContent = item.name;
      if (els.cunfaMaster) els.cunfaMaster.textContent = item.master + ' ' + item.masterpiece;
      if (els.cunfaObjectBadge) {
        els.cunfaObjectBadge.textContent = '适合画：' + (item.objectSubject || item.geology);
      }
      if (els.cunfaCharacter) els.cunfaCharacter.textContent = item.character;
      if (els.cunfaRule) els.cunfaRule.textContent = '用笔口诀：' + item.strokeRule;
      if (els.cunfaGeology) els.cunfaGeology.textContent = '对应地貌：' + item.geology;
      if (els.cunfaDiagramSvg) {
        var svgHtml = cunfaStudio
          ? cunfaStudio.getStrokeDiagramSvg(item.id)
          : (global.CunfaStudio && global.CunfaStudio.getStrokeDiagramSvg
            ? global.CunfaStudio.getStrokeDiagramSvg(item.id)
            : '');
        els.cunfaDiagramSvg.innerHTML = svgHtml;
      }

      var isImageTab = appState.cunfaDemoTab === 'image';
      if (els.btnCunfaTabAnim) {
        els.btnCunfaTabAnim.classList.toggle('is-active', !isImageTab);
        els.btnCunfaTabAnim.setAttribute('aria-selected', !isImageTab ? 'true' : 'false');
      }
      if (els.btnCunfaTabImage) {
        els.btnCunfaTabImage.classList.toggle('is-active', isImageTab);
        els.btnCunfaTabImage.setAttribute('aria-selected', isImageTab ? 'true' : 'false');
      }
      if (els.cunfaDemoCanvas) {
        els.cunfaDemoCanvas.hidden = isImageTab;
      }
      if (els.cunfaDemoRefImg) {
        els.cunfaDemoRefImg.hidden = !isImageTab;
        var imgSrc = (item.demoImageKey && assetMap[item.demoImageKey]) || assetMap['demo_cunfa_' + item.id] || '';
        if (imgSrc && els.cunfaDemoRefImg.getAttribute('src') !== imgSrc) {
          els.cunfaDemoRefImg.src = imgSrc;
        }
        els.cunfaDemoRefImg.alt = item.demoCaption || (item.name + '大师真迹局部：' + (item.masterpiece || ''));
      }
      if (els.btnCunfaDemoPause) {
        els.btnCunfaDemoPause.hidden = isImageTab;
        els.btnCunfaDemoPause.classList.toggle('is-paused', appState.cunfaDemoPaused);
        els.btnCunfaDemoPause.setAttribute('aria-pressed', appState.cunfaDemoPaused ? 'true' : 'false');
        els.btnCunfaDemoPause.textContent = appState.cunfaDemoPaused ? '继续' : '暂停';
      }
      if (els.cunfaDemoCaption) {
        els.cunfaDemoCaption.textContent = isImageTab
          ? (item.demoCaption || ('真迹局部 · ' + item.master + ' ' + item.masterpiece))
          : ('动态运笔 · ' + (item.objectSubject || item.geology) + '（' + item.character + '）');
      }
      if (els.cunfaDemoInsight) {
        els.cunfaDemoInsight.textContent = '笔墨要诀：' + (item.summary || '');
      }

      if (cunfaStudio && typeof cunfaStudio.setDemoPreviewPaused === 'function') {
        var shouldRunAnim = isCunfaAct && appState.cunfaBoardOpen && !isImageTab && !appState.cunfaDemoPaused;
        cunfaStudio.setDemoPreviewPaused(!shouldRunAnim);
      }
      if (isCunfaAct && appState.cunfaBoardOpen && cunfaStudio && typeof cunfaStudio._resize === 'function') {
        cunfaStudio._resize();
      }

      syncCunfaStrokeBadge();
      syncCunfaButtons();
    }

    function syncDynastyUI() {
      var eraIdx = findIndexById(DATA.DYNASTY_ERAS, appState.activeEra);
      if (eraIdx < 0) eraIdx = 2;
      var era = DATA.DYNASTY_ERAS[eraIdx];

      if (els.dynastySlider) {
        els.dynastySlider.value = String(eraIdx);
      }
      if (els.dynastyStepReadout && era) {
        els.dynastyStepReadout.textContent = era.era + ' · ' + (eraIdx + 1) + ' / ' + DATA.DYNASTY_ERAS.length;
      }

      var btns = els.dynastyErasGroup ? els.dynastyErasGroup.querySelectorAll('.era-btn') : [];
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i];
        var eid = btn.getAttribute('data-era');
        btn.classList.toggle('is-active', eid === appState.activeEra);
      }

      syncDynastyGuideOverlay();
    }

    function syncDynastyGuideOverlay() {
      if (!els.dynastyGuideOverlay) return;
      var show = appState.actId === 'dynasty' && appState.guideVisible;
      els.dynastyGuideOverlay.hidden = !show;
      els.dynastyGuideOverlay.setAttribute('aria-hidden', show ? 'false' : 'true');
      if (!show) return;

      var era = findItemById(DATA.DYNASTY_ERAS, appState.activeEra);
      var box = era && era.visualState && era.visualState.guideBox;
      if (!box) return;

      if (els.dynastyGuideBox) {
        els.dynastyGuideBox.style.left = (box.x * 100).toFixed(2) + '%';
        els.dynastyGuideBox.style.top = (box.y * 100).toFixed(2) + '%';
        els.dynastyGuideBox.style.width = (box.w * 100).toFixed(2) + '%';
        els.dynastyGuideBox.style.height = (box.h * 100).toFixed(2) + '%';
      }
      if (els.dynastyGuideLabel) {
        els.dynastyGuideLabel.textContent = box.label || '';
      }
      if (els.dynastyVoidBadge) {
        els.dynastyVoidBadge.textContent = '留白空间：' + (box.voidLabel || '');
      }
    }

    function syncPlaque() {
      if (!els.commentaryPlaque) return;

      // Act 3 uses left-center Cunfa studio info strip so right peak stays open
      if (appState.actId === 'cunfa') {
        els.commentaryPlaque.hidden = true;
        return;
      }

      if (appState.actId === 'woyou') {
        if (!appState.insidePainting) {
          els.commentaryPlaque.hidden = true;
          return;
        }
        els.commentaryPlaque.hidden = false;
        if (els.plaqueQuote) els.plaqueQuote.hidden = false;
        if (els.plaqueBody) els.plaqueBody.classList.remove('is-inquiry-prompt');
        var walkSteps = DATA.WOYOU_WALK_STEPS || [];
        var stepObj = (appState.walkStep >= 0 && walkSteps[appState.walkStep]) ? walkSteps[appState.walkStep] : null;
        if (stepObj) {
          els.plaqueBadge.textContent = '第 ' + (stepObj.stepIndex + 1) + ' / ' + walkSteps.length + ' 站 · ' + stepObj.seal;
          els.plaqueMeta.hidden = false;
          els.plaqueMeta.textContent = stepObj.stopId ? '早春四可' : '山径穿行';
          els.plaqueTitle.textContent = stepObj.title;
          els.plaqueQuote.textContent = '「' + stepObj.quote + '」';
          els.plaqueBody.textContent = stepObj.summary;
          els.plaqueExtra.hidden = true;
          els.plaqueExtra.innerHTML = '';
        } else if (appState.activeStop) {
          var stop = findItemById(DATA.WOYOU_STOPS, appState.activeStop);
          if (stop) {
            els.plaqueBadge.textContent = stop.seal + '驿站';
            els.plaqueMeta.hidden = false;
            els.plaqueMeta.textContent = '早春四可';
            els.plaqueTitle.textContent = stop.title;
            els.plaqueQuote.textContent = '「' + stop.quote + '」';
            els.plaqueBody.textContent = stop.summary;
            els.plaqueExtra.hidden = true;
            els.plaqueExtra.innerHTML = '';
          }
        } else {
          els.plaqueBadge.textContent = '第一幕 · 卧游入画';
          els.plaqueMeta.hidden = false;
          els.plaqueMeta.textContent = '郭熙《林泉高致》';
          els.plaqueTitle.textContent = '入画早春 · 步移景换';
          els.plaqueQuote.textContent = '「山水有可行者，有可望者，有可游者，有可居者。」';
          els.plaqueBody.textContent = '点击“向前漫步”或下方四重卧游驿站，沿真实《早春图》立体浮雕亲历“四可”境界。';
          els.plaqueExtra.hidden = true;
          els.plaqueExtra.innerHTML = '';
        }
      } else if (appState.actId === 'sanyuan') {
        els.commentaryPlaque.hidden = false;
        var mode = findItemById(DATA.SANYUAN_MODES, appState.activeSanyuan) || DATA.SANYUAN_MODES[0];
        var isRevealed = mode.id === 'all' || Boolean(appState.sanyuanRevealed);
        if (!isRevealed) {
          els.plaqueBadge.textContent = '沉浸观察 · 自己来总结';
          els.plaqueMeta.hidden = false;
          els.plaqueMeta.textContent = '先观画 · 后悟理';
          els.plaqueTitle.textContent = '视角悬念 · 请细观山势';
          if (els.plaqueQuote) els.plaqueQuote.hidden = true;
          if (els.plaqueBody) {
            els.plaqueBody.classList.add('is-inquiry-prompt');
            els.plaqueBody.textContent = mode.inquiryPrompt || mode.summary;
          }
          els.plaqueExtra.hidden = false;
          els.plaqueExtra.innerHTML =
            (appState.sanyuanContrastAlt && mode.contrastActiveNote
              ? '<div class="plaque-contrast-note">' + escapeXml(mode.contrastActiveNote) + '</div>'
              : '') +
            '<div class="plaque-observe-hint">' + escapeXml(mode.observeHint || '') + '</div>' +
            '<button type="button" id="btn-sanyuan-reveal" class="sanyuan-reveal-btn">揭晓郭熙画论 (G)</button>';
        } else {
          els.plaqueBadge.textContent = '三远透镜';
          els.plaqueMeta.hidden = false;
          els.plaqueMeta.textContent = mode.badge;
          els.plaqueTitle.textContent = mode.name;
          if (els.plaqueQuote) {
            els.plaqueQuote.hidden = false;
            els.plaqueQuote.textContent = '「' + mode.quote + '」';
          }
          if (els.plaqueBody) {
            els.plaqueBody.classList.remove('is-inquiry-prompt');
            els.plaqueBody.textContent = mode.revealSummary || mode.summary;
          }
          els.plaqueExtra.hidden = false;
          els.plaqueExtra.innerHTML =
            (appState.sanyuanContrastAlt && mode.contrastActiveNote
              ? '<div class="plaque-contrast-note">' + escapeXml(mode.contrastActiveNote) + '</div>'
              : '') +
            '<span class="plaque-mood-pill is-' + mode.id + '">' + escapeXml(mode.moodLabel) + '</span>' +
            '<span class="plaque-extra-pill">空间特征：' + escapeXml(mode.essence) + '</span>' +
            (mode.id !== 'all'
              ? '<button type="button" id="btn-sanyuan-rehide" class="sanyuan-rehide-btn">再设悬念 · 隐藏画论</button>'
              : '');
        }
      } else if (appState.actId === 'dynasty') {
        els.commentaryPlaque.hidden = false;
        if (els.plaqueQuote) els.plaqueQuote.hidden = false;
        if (els.plaqueBody) els.plaqueBody.classList.remove('is-inquiry-prompt');
        var era = findItemById(DATA.DYNASTY_ERAS, appState.activeEra) || DATA.DYNASTY_ERAS[2];
        els.plaqueBadge.textContent = era.era;
        els.plaqueMeta.hidden = false;
        els.plaqueMeta.textContent = era.period;
        els.plaqueTitle.textContent = era.philosophyTitle;
        els.plaqueQuote.textContent = era.styleTag;
        els.plaqueBody.textContent = era.philosophyText;
        els.plaqueExtra.hidden = false;
        els.plaqueExtra.innerHTML = '<span class="plaque-extra-pill">代表名家：' + era.masters + '</span>';
      }

      els.commentaryPlaque.classList.toggle('is-collapsed', appState.plaqueCollapsed);
      if (els.btnPlaqueCollapse) {
        els.btnPlaqueCollapse.setAttribute('aria-expanded', appState.plaqueCollapsed ? 'false' : 'true');
        els.btnPlaqueCollapse.textContent = appState.plaqueCollapsed ? '展开 ◂' : '收起 ▸';
      }
    }

    function syncTeacherConsole() {
      if (els.teacherToggle) {
        els.teacherToggle.classList.toggle('is-open', appState.teacherDrawerOpen);
        els.teacherToggle.setAttribute('aria-expanded', appState.teacherDrawerOpen ? 'true' : 'false');
      }
      if (els.teacherDrawer) {
        els.teacherDrawer.hidden = !appState.teacherDrawerOpen;
      }
      if (els.btnTeacherGuide) {
        els.btnTeacherGuide.classList.toggle('is-active', appState.guideVisible);
        els.btnTeacherGuide.setAttribute('aria-pressed', appState.guideVisible ? 'true' : 'false');
      }
      if (els.btnTeacherPrompt) {
        els.btnTeacherPrompt.classList.toggle('is-active', appState.promptOpen);
        els.btnTeacherPrompt.setAttribute('aria-pressed', appState.promptOpen ? 'true' : 'false');
      }
      if (els.btnTeacherAmbience) {
        els.btnTeacherAmbience.classList.toggle('is-active', appState.ambienceOn);
        els.btnTeacherAmbience.setAttribute('aria-pressed', appState.ambienceOn ? 'true' : 'false');
      }
      if (els.ambienceStatusChip) {
        els.ambienceStatusChip.textContent = appState.ambienceOn ? '开' : '关';
      }
    }

    function syncPromptModal() {
      if (!els.promptModal) return;
      els.promptModal.hidden = !appState.promptOpen;
      if (!appState.promptOpen) return;

      var act = findItemById(DATA.ACTS, appState.actId) || DATA.ACTS[0];
      var prompts = (DATA.TEACHER_PROMPTS && DATA.TEACHER_PROMPTS[appState.actId]) || [];
      var idx = prompts.length > 0 ? (appState.promptIndex % prompts.length) : 0;
      var item = prompts[idx] || { question: '', tip: '' };

      if (els.promptActBadge && act) {
        els.promptActBadge.textContent = act.indexLabel + ' · ' + act.title;
      }
      if (els.promptCounter) {
        els.promptCounter.textContent = '追问 ' + (idx + 1) + ' / ' + Math.max(1, prompts.length);
      }
      if (els.promptQuestion) {
        els.promptQuestion.textContent = item.question;
      }
      if (els.promptTipBox) {
        els.promptTipBox.textContent = '点拨思路：' + item.tip;
        els.promptTipBox.hidden = !appState.promptTipVisible;
      }
      if (els.btnPromptTip) {
        els.btnPromptTip.textContent = appState.promptTipVisible ? '隐藏点拨' : '显示点拨';
      }
    }

    function syncSummaryModal() {
      if (!els.summaryModal) return;
      els.summaryModal.hidden = !appState.summaryOpen;
    }

    function syncDockCollapse() {
      if (els.bottomDockWrap) {
        els.bottomDockWrap.classList.toggle('is-dock-collapsed', appState.dockCollapsed);
      }
      if (els.btnDockToggle) {
        els.btnDockToggle.setAttribute('aria-expanded', appState.dockCollapsed ? 'false' : 'true');
        els.btnDockToggle.textContent = appState.dockCollapsed ? '展开互动栏 ▴' : '收起互动栏 ▾';
      }
    }

    // -----------------------------------------------------------------------
    // Core Actions (Shared by UI Events & window.__SHANSHUI_APP__)
    // -----------------------------------------------------------------------

    function setAct(actId) {
      var targetAct = findItemById(DATA.ACTS, actId) ? actId : 'woyou';
      var actIdx = Math.max(0, findIndexById(DATA.ACTS, targetAct));
      appState.actId = targetAct;

      if (appState.summaryOpen) {
        appState.summaryOpen = false;
      }
      syncSummaryModal();

      if (targetAct !== 'sanyuan' && appState.perspectiveCompare) {
        appState.perspectiveCompare = false;
        if (world) {
          world.setPerspectiveCompare(false);
        }
      }
      if (targetAct !== 'sanyuan' && appState.sanyuanTriptych) {
        appState.sanyuanTriptych = false;
      }

      if (targetAct !== 'cunfa') {
        hideCunfaToast();
      }

      if (world) {
        world.setAct(targetAct);
      }

      if (cunfaStudio) {
        if (targetAct === 'cunfa') {
          if (els.cunfaPanel) els.cunfaPanel.hidden = false;
          cunfaStudio.show();
          if (typeof global.requestAnimationFrame === 'function') {
            global.requestAnimationFrame(function () {
              if (cunfaStudio && typeof cunfaStudio._resize === 'function') {
                cunfaStudio._resize();
              }
            });
          }
        } else {
          cunfaStudio.hide();
        }
      }

      appState.plaqueCollapsed = false;
      playAudioPluck(actIdx, 0.55);

      syncTopBar();
      syncSongScrollMount();
      syncWoyouUI();
      syncSanyuanUI();
      syncCunfaPanel();
      syncDynastyUI();
      syncPlaque();
      syncPromptModal();
      syncTeacherConsole();
    }

    function setWalkStep(stepIndex) {
      var walkSteps = DATA.WOYOU_WALK_STEPS || [];
      if (!walkSteps.length) return -1;
      var clampedIdx = Math.max(0, Math.min(walkSteps.length - 1, Math.round(Number(stepIndex) || 0)));
      var step = walkSteps[clampedIdx];

      if (appState.actId !== 'woyou') {
        setAct('woyou');
      }
      appState.insidePainting = true;
      appState.walkStep = clampedIdx;
      appState.walkProgress = typeof step.splineT === 'number' ? step.splineT : ((clampedIdx + 1) / walkSteps.length);
      appState.activeStop = step.stopId || null;
      appState.plaqueCollapsed = false;

      if (step.stopId) {
        if (appState.visitedStops.indexOf(step.stopId) === -1) {
          appState.visitedStops.push(step.stopId);
        }
        var stopIdx = findIndexById(DATA.WOYOU_STOPS, step.stopId);
        playAudioSealChord(stopIdx >= 0 ? stopIdx : clampedIdx);
      } else {
        playAudioPluck(clampedIdx + 1, 0.52);
      }

      if (world && typeof world.setWalkStep === 'function') {
        world.setWalkStep(clampedIdx);
      }

      syncSongScrollMount();
      syncWoyouUI();
      syncPlaque();
      return clampedIdx;
    }

    function setWalkProgress(t) {
      var walkSteps = DATA.WOYOU_WALK_STEPS || [];
      var clamped = Math.max(0.0, Math.min(1.0, Number(t) || 0));
      if (appState.actId !== 'woyou') {
        setAct('woyou');
      }
      appState.walkProgress = clamped;

      if (world && typeof world.setWalkProgress === 'function') {
        world.setWalkProgress(clamped);
      }

      if (clamped <= 0.04) {
        appState.insidePainting = false;
        appState.walkStep = -1;
        appState.activeStop = null;
      } else {
        appState.insidePainting = true;
        var bestIdx = 0;
        var bestDist = Infinity;
        for (var i = 0; i < walkSteps.length; i++) {
          var stT = typeof walkSteps[i].splineT === 'number' ? walkSteps[i].splineT : ((i + 1) / Math.max(1, walkSteps.length));
          var d = Math.abs(clamped - stT);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        appState.walkStep = bestIdx;
        var matchedStep = walkSteps[bestIdx];
        appState.activeStop = (matchedStep && matchedStep.stopId) || null;
        if (appState.activeStop && appState.visitedStops.indexOf(appState.activeStop) === -1) {
          appState.visitedStops.push(appState.activeStop);
        }
      }

      syncSongScrollMount();
      syncWoyouUI();
      syncPlaque();
      return clamped;
    }

    function stepForward() {
      var walkSteps = DATA.WOYOU_WALK_STEPS || [];
      if (!walkSteps.length) return -1;
      if (!appState.insidePainting || appState.walkStep < 0) {
        return setWalkStep(0);
      }
      return setWalkStep(Math.min(walkSteps.length - 1, appState.walkStep + 1));
    }

    function stepBackward() {
      if (!appState.insidePainting || appState.walkStep <= 0) {
        enterPainting(false);
        return -1;
      }
      return setWalkStep(appState.walkStep - 1);
    }

    function toggleAutoCruise(forceState) {
      var next = typeof forceState === 'boolean' ? forceState : !appState.autoCruising;
      if (next) {
        if (appState.actId !== 'woyou') setAct('woyou');
        appState.insidePainting = true;
        appState.autoCruising = true;
        appState.plaqueCollapsed = true;
        if (appState.walkStep < 0) appState.walkStep = 0;
        if (world && typeof world.startAutoCruise === 'function') {
          world.startAutoCruise();
        }
        playAudioPluck(0, 0.56);
      } else {
        appState.autoCruising = false;
        appState.plaqueCollapsed = false;
        if (world && typeof world.stopAutoCruise === 'function') {
          world.stopAutoCruise(true);
        }
      }
      syncSongScrollMount();
      syncWoyouUI();
      syncPlaque();
    }

    function enterPainting(inside) {
      if (appState.actId !== 'woyou') {
        setAct('woyou');
      }
      appState.autoCruising = false;
      var nextInside = Boolean(inside);
      if (nextInside) {
        setWalkStep(0);
        return;
      }
      appState.insidePainting = false;
      appState.walkStep = -1;
      appState.walkProgress = 0.0;
      appState.activeStop = null;
      if (world) {
        world.enterPainting(false);
      }
      playAudioPluck(0, 0.58);
      syncSongScrollMount();
      syncWoyouUI();
      syncPlaque();
    }

    function handleSelectStop(stopId, fromWorldRaycast) {
      var stopIdx = findIndexById(DATA.WOYOU_STOPS, stopId);
      if (stopIdx < 0) return;
      var stop = DATA.WOYOU_STOPS[stopIdx];
      var walkSteps = DATA.WOYOU_WALK_STEPS || [];

      if (appState.actId !== 'woyou') {
        setAct('woyou');
      }
      appState.insidePainting = true;
      appState.activeStop = stopId;
      appState.walkStep = (stop && typeof stop.walkStepIndex === 'number') ? stop.walkStepIndex : stopIdx;
      if (walkSteps[appState.walkStep] && typeof walkSteps[appState.walkStep].splineT === 'number') {
        appState.walkProgress = walkSteps[appState.walkStep].splineT;
      }
      if (appState.visitedStops.indexOf(stopId) === -1) {
        appState.visitedStops.push(stopId);
      }
      if (!fromWorldRaycast && world) {
        world.focusWoyouStop(stopId);
      }
      appState.plaqueCollapsed = false;
      playAudioSealChord(stopIdx);
      syncSongScrollMount();
      syncWoyouUI();
      syncPlaque();
    }

    function focusWoyouStop(stopId) {
      handleSelectStop(stopId, false);
    }

    function setSanyuanMode(modeId) {
      var modeIdx = findIndexById(DATA.SANYUAN_MODES, modeId);
      if (modeIdx < 0) return;

      var switchedAct = appState.actId !== 'sanyuan';
      appState.activeSanyuan = modeId;
      appState.sanyuanRevealed = (modeId === 'all');
      appState.sanyuanContrastAlt = false;
      if (switchedAct) {
        setAct('sanyuan');
      }
      if (world) {
        world.setSanyuanMode(modeId);
      }
      appState.plaqueCollapsed = false;
      if (!switchedAct) {
        playAudioPluck(modeIdx + 1, 0.52);
      }
      syncSanyuanUI();
      syncPlaque();
    }

    function revealSanyuanTheory(force) {
      if (appState.actId !== 'sanyuan') {
        setAct('sanyuan');
      }
      var next = typeof force === 'boolean' ? force : true;
      if (appState.activeSanyuan === 'all') {
        next = true;
      }
      appState.sanyuanRevealed = next;
      playAudioPluck(next ? 4 : 2, 0.48);
      syncPlaque();
      return appState.sanyuanRevealed;
    }

    function setCunfaDemoTab(tab) {
      appState.cunfaDemoTab = (tab === 'image') ? 'image' : 'anim';
      playAudioPluck(appState.cunfaDemoTab === 'anim' ? 2 : 3, 0.42);
      syncCunfaPanel();
      return appState.cunfaDemoTab;
    }

    function toggleCunfaDemoPause(force) {
      appState.cunfaDemoPaused = typeof force === 'boolean' ? force : !appState.cunfaDemoPaused;
      playAudioPluck(appState.cunfaDemoPaused ? 1 : 2, 0.36);
      syncCunfaPanel();
      return appState.cunfaDemoPaused;
    }

    function replaySanyuanSweep() {
      if (appState.actId !== 'sanyuan') {
        setAct('sanyuan');
      }
      var modeIdx = Math.max(0, findIndexById(DATA.SANYUAN_MODES, appState.activeSanyuan));
      if (world && typeof world.replaySanyuanSweep === 'function') {
        world.replaySanyuanSweep();
      } else if (world) {
        world.setSanyuanMode(appState.activeSanyuan);
      }
      playAudioPluck(modeIdx + 1, 0.54);
    }

    function toggleSanyuanContrastAlt(force) {
      if (appState.actId !== 'sanyuan') {
        setAct('sanyuan');
      }
      var curMode = findItemById(DATA.SANYUAN_MODES, appState.activeSanyuan);
      if (!curMode || !curMode.contrastAlt) return false;
      var next = typeof force === 'boolean' ? force : !appState.sanyuanContrastAlt;
      appState.sanyuanContrastAlt = next;
      if (world && typeof world.setSanyuanContrastAlt === 'function') {
        world.setSanyuanContrastAlt(next);
      }
      playAudioPluck(next ? 4 : 1, 0.46);
      syncSanyuanUI();
      syncPlaque();
      return next;
    }

    function setSanyuanTriptych(open) {
      var next = Boolean(open);
      if (next && appState.actId !== 'sanyuan') {
        setAct('sanyuan');
      }
      if (next && appState.perspectiveCompare) {
        appState.perspectiveCompare = false;
        if (world) world.setPerspectiveCompare(false);
      }
      appState.sanyuanTriptych = next;
      playAudioPluck(next ? 3 : 1, 0.44);
      syncSanyuanUI();
      return next;
    }

    function buildSanyuanTriptych() {
      if (!els.sanyuanTriptychGrid) return;
      var items = DATA.SANYUAN_CONTRAST_TRIPTYCH || [];
      els.sanyuanTriptychGrid.innerHTML = '';
      for (var i = 0; i < items.length; i++) {
        (function (item) {
          var card = document.createElement('article');
          card.className = 'triptych-card is-' + item.id;
          var imgSrc = assetMap[item.asset] || '';
          card.innerHTML =
            '<div class="triptych-card-head">' +
              '<h3 class="triptych-card-title">' + escapeXml(item.name) + '</h3>' +
              '<span class="triptych-card-badge">' + escapeXml(item.badge) + '</span>' +
            '</div>' +
            '<div class="triptych-media-wrap">' +
              '<img class="triptych-img" src="' + escapeXml(imgSrc) + '" alt="' + escapeXml(item.name) + '">' +
            '</div>' +
            '<p class="triptych-quote">「' + escapeXml(item.quote) + '」</p>' +
            '<p class="triptych-contrast-line">' + escapeXml(item.contrastMethod) + '</p>' +
            '<p class="triptych-mood-line">' + escapeXml(item.toneMood) + '</p>' +
            '<button type="button" class="triptych-jump-btn" data-triptych-jump="' + escapeXml(item.id) + '">' +
              escapeXml(item.actionLabel) +
            '</button>';
          var jumpBtn = card.querySelector('[data-triptych-jump]');
          if (jumpBtn) {
            jumpBtn.addEventListener('click', function () {
              unlockAudio();
              setSanyuanTriptych(false);
              setSanyuanMode(item.id);
            });
          }
          els.sanyuanTriptychGrid.appendChild(card);
        })(items[i]);
      }
    }

    function setPerspectiveCompare(enabled) {
      var next = Boolean(enabled);
      if (next && appState.actId !== 'sanyuan') {
        setAct('sanyuan');
      }
      if (next && appState.sanyuanTriptych) {
        appState.sanyuanTriptych = false;
      }
      appState.perspectiveCompare = next;
      if (world) {
        world.setPerspectiveCompare(next);
      }
      playAudioPluck(next ? 5 : 2, 0.45);
      syncSanyuanUI();
    }

    function setPerspectiveCompareMode(mode) {
      appState.perspectiveCompareMode = mode === 'curtain' ? 'curtain' : 'split';
      playAudioPluck(appState.perspectiveCompareMode === 'curtain' ? 4 : 2, 0.42);
      syncSanyuanUI();
    }

    function setPerspectiveCurtain(pct) {
      var num = Number(pct);
      if (!isNaN(num)) {
        appState.perspectiveCurtainPct = Math.max(10, Math.min(90, Math.round(num)));
        syncSanyuanUI();
      }
    }

    function selectCunfa(cunfaId) {
      var idx = findIndexById(DATA.CUNFA_LIST, cunfaId);
      if (idx < 0) return;
      appState.activeCunfa = cunfaId;
      if (cunfaStudio) {
        cunfaStudio.selectCunfa(cunfaId);
      }
      playAudioPluck(idx + 1, 0.48);
      syncCunfaPanel();
      syncCunfaButtons();
    }

    function playCunfaDemo(cunfaId, opts) {
      var targetId = (typeof cunfaId === 'string' && findItemById(DATA.CUNFA_LIST, cunfaId))
        ? cunfaId
        : appState.activeCunfa;

      if (appState.actId !== 'cunfa') {
        appState.activeCunfa = targetId;
        setAct('cunfa');
      } else {
        appState.activeCunfa = targetId;
        syncCunfaPanel();
      }

      if (!appState.cunfaBoardOpen) {
        toggleCunfaBoard(true);
      }

      if (!cunfaStudio) return Promise.resolve();
      return cunfaStudio.playMasterDemo(targetId, opts).then(function () {
        appState.cunfaStrokeCount = cunfaStudio.getStrokeCount();
        syncCunfaStrokeBadge();
      });
    }

    function clearCunfaCanvas() {
      if (cunfaStudio) {
        cunfaStudio.clear();
      }
      appState.cunfaStrokeCount = 0;
      appState.cunfaApplied = false;
      if (world) {
        world.resetMainPeakCunfa();
      }
      hideCunfaToast();
      playAudioPluck(0, 0.42);
      syncCunfaStrokeBadge();
    }

    function applyCunfaToPeak() {
      var item = findItemById(DATA.CUNFA_LIST, appState.activeCunfa) || DATA.CUNFA_LIST[0];
      var dataUrl = (cunfaStudio && cunfaStudio.getStrokeCount() > 0)
        ? cunfaStudio.exportTextureDataUrl()
        : undefined;
      if (world) {
        world.applyCunfaToMainPeak(appState.activeCunfa, dataUrl);
      }
      appState.cunfaApplied = true;
      playAudioSealChord(2);
      if (item) {
        showCunfaToast('已将【' + item.name + '】拓印至主峰！');
      }
    }

    function toggleCunfaBoard(force) {
      appState.cunfaBoardOpen = typeof force === 'boolean' ? force : !appState.cunfaBoardOpen;
      syncCunfaPanel();
      if (appState.actId === 'cunfa' && appState.cunfaBoardOpen && cunfaStudio && typeof global.requestAnimationFrame === 'function') {
        global.requestAnimationFrame(function () {
          if (cunfaStudio && typeof cunfaStudio._resize === 'function') {
            cunfaStudio._resize();
          }
        });
      }
    }

    function setDynastyEra(eraId) {
      var eraIdx = findIndexById(DATA.DYNASTY_ERAS, eraId);
      if (eraIdx < 0) return;

      var switchedAct = appState.actId !== 'dynasty';
      appState.activeEra = eraId;
      if (switchedAct) {
        setAct('dynasty');
      }
      if (world) {
        world.setDynastyEra(eraId);
      }
      appState.plaqueCollapsed = false;
      playAudioEraShift(eraIdx);
      syncDynastyUI();
      syncPlaque();
    }

    function toggleGuide(force) {
      appState.guideVisible = typeof force === 'boolean' ? force : !appState.guideVisible;
      if (world) {
        world.setGuideVisible(appState.guideVisible);
      }
      if (appState.actId === 'sanyuan' && appState.guideVisible && !appState.sanyuanRevealed && appState.activeSanyuan !== 'all') {
        appState.sanyuanRevealed = true;
        syncPlaque();
      }
      playAudioPluck(appState.guideVisible ? 5 : 1, 0.4);
      syncDynastyGuideOverlay();
      syncTeacherConsole();
    }

    function togglePrompt(force) {
      var next = typeof force === 'boolean' ? force : !appState.promptOpen;
      appState.promptOpen = next;
      if (next) {
        appState.promptTipVisible = false;
        playAudioPluck(4, 0.45);
      }
      syncPromptModal();
      syncTeacherConsole();
    }

    function toggleSummary(force) {
      var next = typeof force === 'boolean' ? force : !appState.summaryOpen;
      appState.summaryOpen = next;
      if (next) {
        playAudioEraShift(2);
      }
      syncSummaryModal();
    }

    function resetView() {
      if (world) {
        world.resetView();
      }
      playAudioPluck(0, 0.4);
    }

    function snapTransitions() {
      if (world) {
        world.snapTransitions();
      }
    }

    function toggleFullscreen() {
      try {
        if (!document.fullscreenElement) {
          if (document.documentElement && typeof document.documentElement.requestFullscreen === 'function') {
            var p = document.documentElement.requestFullscreen();
            if (p && typeof p.catch === 'function') p.catch(function () {});
          }
        } else if (typeof document.exitFullscreen === 'function') {
          var ep = document.exitFullscreen();
          if (ep && typeof ep.catch === 'function') ep.catch(function () {});
        }
      } catch (_) {}
    }

    function syncFullscreenUI() {
      var isFs = Boolean(document.fullscreenElement);
      if (els.btnFullscreen) {
        els.btnFullscreen.setAttribute('aria-pressed', isFs ? 'true' : 'false');
      }
      if (els.fullscreenLabel) {
        els.fullscreenLabel.textContent = isFs ? '退出全屏' : '全屏';
      }
    }

    // -----------------------------------------------------------------------
    // Initialize Engines & Wire DOM Listeners
    // -----------------------------------------------------------------------

    buildDockButtons();
    buildPerspectiveComparator();
    buildSanyuanTriptych();

    var worldReady = false;
    world = new global.ShanshuiWorld(els.stageContainer, assetMap, DATA, {
      onSelectStop: function (stopId) {
        unlockAudio();
        handleSelectStop(stopId, true);
      },
      onAutoCruiseChange: function (active) {
        appState.autoCruising = Boolean(active);
        if (!active) appState.plaqueCollapsed = false;
        syncWoyouUI();
        syncPlaque();
      },
      onWalkStepChange: function (stepIdx, stepObj) {
        if (!appState.autoCruising) return;
        appState.walkStep = stepIdx;
        appState.activeStop = (stepObj && stepObj.stopId) || null;
        if (appState.activeStop && appState.visitedStops.indexOf(appState.activeStop) === -1) {
          appState.visitedStops.push(appState.activeStop);
        }
        playAudioPluck(stepIdx + 1, 0.42);
        syncWoyouUI();
        syncPlaque();
      },
      onReady: function () {
        worldReady = true;
        setTimeout(hideLoader, 40);
      }
    });
    if (typeof world.setDynastyGuideMode === 'function') {
      world.setDynastyGuideMode('dom');
    }

    if (els.fallbackBadge) {
      var initDbg = world.getDebugState();
      els.fallbackBadge.hidden = Boolean(initDbg.webglActive);
    }

    if (typeof global.CunfaStudio === 'function' && els.cunfaMount) {
      cunfaStudio = new global.CunfaStudio(els.cunfaMount, assetMap, DATA.CUNFA_LIST, {
        onSelectCunfa: function (item) {
          if (item && item.id) {
            appState.activeCunfa = item.id;
            syncCunfaPanel();
          }
        },
        onStrokeChange: function (count) {
          appState.cunfaStrokeCount = count || 0;
          syncCunfaStrokeBadge();
        }
      });
      if (els.cunfaDemoCanvas && typeof cunfaStudio.attachDemoPreview === 'function') {
        cunfaStudio.attachDemoPreview(els.cunfaDemoCanvas);
      }
      cunfaStudio.hide();
    }

    setTimeout(function () {
      if (!worldReady) hideLoader();
    }, 1600);

    // Unlock audio cleanly on first real user gesture
    function onFirstGesture() {
      unlockAudio();
    }
    global.addEventListener('pointerdown', onFirstGesture, { once: true });
    global.addEventListener('keydown', onFirstGesture, { once: true });

    // Top bar act tabs
    if (els.actTabs) {
      var actBtns = els.actTabs.querySelectorAll('.act-tab');
      for (var t = 0; t < actBtns.length; t++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            unlockAudio();
            setAct(btn.getAttribute('data-act'));
          });
        })(actBtns[t]);
      }
    }

    if (els.btnAudio) {
      els.btnAudio.addEventListener('click', function () {
        unlockAudio();
        if (Audio) {
          Audio.setMuted(!Audio.isMuted());
        }
        syncAudioUI();
      });
    }

    if (els.btnFullscreen) {
      els.btnFullscreen.addEventListener('click', function () {
        unlockAudio();
        toggleFullscreen();
      });
    }
    document.addEventListener('fullscreenchange', syncFullscreenUI);

    if (els.btnPlaqueCollapse) {
      els.btnPlaqueCollapse.addEventListener('click', function () {
        unlockAudio();
        appState.plaqueCollapsed = !appState.plaqueCollapsed;
        syncPlaque();
      });
    }

    if (els.btnDockToggle) {
      els.btnDockToggle.addEventListener('click', function () {
        unlockAudio();
        appState.dockCollapsed = !appState.dockCollapsed;
        syncDockCollapse();
      });
    }

    // Act 1 Enter/Exit CTA & 5-Step Walk-In Buttons
    if (els.btnEnterPainting) {
      els.btnEnterPainting.addEventListener('click', function () {
        unlockAudio();
        enterPainting(!appState.insidePainting);
      });
    }
    if (els.btnAutoCruise) {
      els.btnAutoCruise.addEventListener('click', function () {
        unlockAudio();
        toggleAutoCruise();
      });
    }
    if (els.btnWalkPrev) {
      els.btnWalkPrev.addEventListener('click', function () {
        unlockAudio();
        stepBackward();
      });
    }
    if (els.btnWalkNext) {
      els.btnWalkNext.addEventListener('click', function () {
        unlockAudio();
        var walkSteps = DATA.WOYOU_WALK_STEPS || [];
        if (appState.insidePainting && appState.walkStep >= walkSteps.length - 1) {
          setWalkStep(0);
        } else {
          stepForward();
        }
      });
    }
    if (els.woyouWalkScrubber) {
      els.woyouWalkScrubber.addEventListener('input', function () {
        unlockAudio();
        var pct = parseFloat(els.woyouWalkScrubber.value);
        if (!isNaN(pct)) {
          setWalkProgress(pct / 100);
        }
      });
    }

    // Act 2 Inquiry-First Reveal & Re-hide buttons inside plaqueExtra
    if (els.plaqueExtra) {
      els.plaqueExtra.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.id) return;
        if (t.id === 'btn-sanyuan-reveal') {
          unlockAudio();
          revealSanyuanTheory(true);
        } else if (t.id === 'btn-sanyuan-rehide') {
          unlockAudio();
          revealSanyuanTheory(false);
        }
      });
    }

    // Act 2 Contrast Toggle, Triptych Modal, Replay Sweep & Perspective Compare Controls
    if (els.btnSanyuanContrastAlt) {
      els.btnSanyuanContrastAlt.addEventListener('click', function () {
        unlockAudio();
        toggleSanyuanContrastAlt();
      });
    }
    if (els.btnSanyuanTriptych) {
      els.btnSanyuanTriptych.addEventListener('click', function () {
        unlockAudio();
        setSanyuanTriptych(!appState.sanyuanTriptych);
      });
    }
    if (els.btnTriptychClose) {
      els.btnTriptychClose.addEventListener('click', function () {
        unlockAudio();
        setSanyuanTriptych(false);
      });
    }
    if (els.sanyuanTriptychStage) {
      els.sanyuanTriptychStage.addEventListener('click', function (ev) {
        if (ev.target === els.sanyuanTriptychStage) {
          setSanyuanTriptych(false);
        }
      });
    }
    if (els.btnSanyuanReplay) {
      els.btnSanyuanReplay.addEventListener('click', function () {
        unlockAudio();
        replaySanyuanSweep();
      });
    }
    if (els.btnPerspectiveCompare) {
      els.btnPerspectiveCompare.addEventListener('click', function () {
        unlockAudio();
        setPerspectiveCompare(!appState.perspectiveCompare);
      });
    }
    if (els.btnCompareModeSplit) {
      els.btnCompareModeSplit.addEventListener('click', function () {
        unlockAudio();
        setPerspectiveCompareMode('split');
      });
    }
    if (els.btnCompareModeCurtain) {
      els.btnCompareModeCurtain.addEventListener('click', function () {
        unlockAudio();
        setPerspectiveCompareMode('curtain');
      });
    }
    if (els.btnCompareClose) {
      els.btnCompareClose.addEventListener('click', function () {
        unlockAudio();
        setPerspectiveCompare(false);
      });
    }
    if (els.perspectiveCompareStage) {
      els.perspectiveCompareStage.addEventListener('click', function (ev) {
        if (ev.target === els.perspectiveCompareStage) {
          setPerspectiveCompare(false);
        }
      });
    }
    if (els.compareCurtainRange) {
      els.compareCurtainRange.addEventListener('input', function () {
        setPerspectiveCurtain(els.compareCurtainRange.value);
      });
    }
    if (els.compareCurtainDivider && els.compareCurtainStage) {
      var draggingCurtain = false;
      function updateCurtainFromClientX(clientX) {
        var rect = els.compareCurtainStage.getBoundingClientRect();
        if (rect.width <= 0) return;
        var pct = ((clientX - rect.left) / rect.width) * 100;
        setPerspectiveCurtain(pct);
      }
      els.compareCurtainDivider.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        unlockAudio();
        draggingCurtain = true;
        updateCurtainFromClientX(ev.clientX);
      });
      global.addEventListener('pointermove', function (ev) {
        if (!draggingCurtain) return;
        updateCurtainFromClientX(ev.clientX);
      });
      global.addEventListener('pointerup', function () {
        draggingCurtain = false;
      });
      global.addEventListener('pointercancel', function () {
        draggingCurtain = false;
      });
      els.compareCurtainDivider.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          setPerspectiveCurtain(appState.perspectiveCurtainPct - 5);
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          setPerspectiveCurtain(appState.perspectiveCurtainPct + 5);
        }
      });
    }

    // Act 3 Action buttons
    if (els.btnCunfaDemo) {
      els.btnCunfaDemo.addEventListener('click', function () {
        unlockAudio();
        playCunfaDemo(appState.activeCunfa);
      });
    }
    if (els.btnCunfaClear) {
      els.btnCunfaClear.addEventListener('click', function () {
        unlockAudio();
        clearCunfaCanvas();
      });
    }
    if (els.btnCunfaApply) {
      els.btnCunfaApply.addEventListener('click', function () {
        unlockAudio();
        applyCunfaToPeak();
      });
    }
    if (els.btnCunfaBoardToggle) {
      els.btnCunfaBoardToggle.addEventListener('click', function () {
        unlockAudio();
        toggleCunfaBoard();
      });
    }
    if (els.btnCunfaTabAnim) {
      els.btnCunfaTabAnim.addEventListener('click', function () {
        unlockAudio();
        setCunfaDemoTab('anim');
      });
    }
    if (els.btnCunfaTabImage) {
      els.btnCunfaTabImage.addEventListener('click', function () {
        unlockAudio();
        setCunfaDemoTab('image');
      });
    }
    if (els.btnCunfaDemoPause) {
      els.btnCunfaDemoPause.addEventListener('click', function () {
        unlockAudio();
        toggleCunfaDemoPause();
      });
    }

    // Act 4 Timeline slider & summary button
    if (els.dynastySlider) {
      els.dynastySlider.addEventListener('input', function () {
        unlockAudio();
        var idx = parseInt(els.dynastySlider.value, 10);
        if (!isNaN(idx) && DATA.DYNASTY_ERAS[idx]) {
          var targetEraId = DATA.DYNASTY_ERAS[idx].id;
          if (targetEraId !== appState.activeEra) {
            setDynastyEra(targetEraId);
          }
        }
      });
    }
    if (els.btnOpenSummary) {
      els.btnOpenSummary.addEventListener('click', function () {
        unlockAudio();
        toggleSummary(true);
      });
    }

    // Teacher Stealth Console buttons
    if (els.teacherToggle) {
      els.teacherToggle.addEventListener('click', function () {
        unlockAudio();
        appState.teacherDrawerOpen = !appState.teacherDrawerOpen;
        syncTeacherConsole();
      });
    }
    if (els.btnTeacherGuide) {
      els.btnTeacherGuide.addEventListener('click', function () {
        unlockAudio();
        toggleGuide();
      });
    }
    if (els.btnTeacherPrompt) {
      els.btnTeacherPrompt.addEventListener('click', function () {
        unlockAudio();
        togglePrompt();
      });
    }
    if (els.btnTeacherReset) {
      els.btnTeacherReset.addEventListener('click', function () {
        unlockAudio();
        resetView();
      });
    }
    if (els.btnTeacherAmbience) {
      els.btnTeacherAmbience.addEventListener('click', function () {
        unlockAudio();
        appState.ambienceOn = !appState.ambienceOn;
        if (Audio) {
          Audio.toggleAmbience(appState.ambienceOn);
        }
        syncTeacherConsole();
      });
    }

    // Prompt Modal buttons & backdrop click
    if (els.btnPromptNext) {
      els.btnPromptNext.addEventListener('click', function () {
        unlockAudio();
        var prompts = (DATA.TEACHER_PROMPTS && DATA.TEACHER_PROMPTS[appState.actId]) || [];
        appState.promptIndex = (appState.promptIndex + 1) % Math.max(1, prompts.length);
        appState.promptTipVisible = false;
        playAudioPluck(3, 0.42);
        syncPromptModal();
      });
    }
    if (els.btnPromptTip) {
      els.btnPromptTip.addEventListener('click', function () {
        unlockAudio();
        appState.promptTipVisible = !appState.promptTipVisible;
        syncPromptModal();
      });
    }
    if (els.btnPromptClose) {
      els.btnPromptClose.addEventListener('click', function () {
        togglePrompt(false);
      });
    }
    if (els.promptModal) {
      els.promptModal.addEventListener('click', function (ev) {
        if (ev.target === els.promptModal) {
          togglePrompt(false);
        }
      });
    }

    // Summary Modal close & backdrop click
    if (els.btnSummaryClose) {
      els.btnSummaryClose.addEventListener('click', function () {
        toggleSummary(false);
      });
    }
    if (els.summaryModal) {
      els.summaryModal.addEventListener('click', function (ev) {
        if (ev.target === els.summaryModal) {
          toggleSummary(false);
        }
      });
    }

    // Global Keyboard Shortcuts (1-4, G, Q, R, F, Escape)
    global.addEventListener('keydown', function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var target = ev.target;
      if (target && target.tagName) {
        var tag = target.tagName.toUpperCase();
        if (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && target.type !== 'range')) {
          return;
        }
      }

      var key = ev.key;
      if (key === '1') {
        setAct('woyou');
      } else if (key === '2') {
        setAct('sanyuan');
      } else if (key === '3') {
        setAct('cunfa');
      } else if (key === '4') {
        setAct('dynasty');
      } else if (key === 'g' || key === 'G') {
        if (appState.actId === 'sanyuan' && appState.activeSanyuan !== 'all' && !appState.sanyuanRevealed) {
          revealSanyuanTheory(true);
          if (!appState.guideVisible) {
            toggleGuide(true);
          }
        } else {
          toggleGuide();
        }
      } else if (key === 'q' || key === 'Q') {
        togglePrompt();
      } else if (key === 'r' || key === 'R') {
        resetView();
      } else if (key === 'f' || key === 'F') {
        toggleFullscreen();
      } else if (key === 'Escape') {
        var closedOverlay = false;
        if (appState.sanyuanTriptych) {
          setSanyuanTriptych(false);
          closedOverlay = true;
        }
        if (appState.perspectiveCompare) {
          setPerspectiveCompare(false);
          closedOverlay = true;
        }
        if (appState.promptOpen) {
          togglePrompt(false);
          closedOverlay = true;
        }
        if (appState.summaryOpen) {
          toggleSummary(false);
          closedOverlay = true;
        }
        if (!closedOverlay && appState.teacherDrawerOpen) {
          appState.teacherDrawerOpen = false;
          syncTeacherConsole();
        }
      }
    });

    // Initial full UI sync (Act 1 outside scroll framing)
    syncTopBar();
    syncSongScrollMount();
    syncAudioUI();
    syncFullscreenUI();
    syncWoyouUI();
    syncSanyuanUI();
    syncCunfaPanel();
    syncDynastyUI();
    syncPlaque();
    syncTeacherConsole();
    syncPromptModal();
    syncSummaryModal();
    syncDockCollapse();

    // Deterministic QA Hook
    global.__SHANSHUI_APP__ = {
      setAct: setAct,
      enterPainting: enterPainting,
      toggleAutoCruise: toggleAutoCruise,
      setWalkStep: setWalkStep,
      setWalkProgress: setWalkProgress,
      stepForward: stepForward,
      stepBackward: stepBackward,
      focusWoyouStop: focusWoyouStop,
      setSanyuanMode: setSanyuanMode,
      toggleSanyuanContrastAlt: toggleSanyuanContrastAlt,
      setSanyuanTriptych: setSanyuanTriptych,
      revealSanyuanTheory: revealSanyuanTheory,
      replaySanyuanSweep: replaySanyuanSweep,
      setPerspectiveCompare: setPerspectiveCompare,
      setPerspectiveCompareMode: setPerspectiveCompareMode,
      setPerspectiveCurtain: setPerspectiveCurtain,
      selectCunfa: selectCunfa,
      playCunfaDemo: playCunfaDemo,
      setCunfaDemoTab: setCunfaDemoTab,
      applyCunfaToPeak: applyCunfaToPeak,
      toggleCunfaBoard: toggleCunfaBoard,
      setDynastyEra: setDynastyEra,
      toggleGuide: toggleGuide,
      togglePrompt: togglePrompt,
      toggleSummary: toggleSummary,
      resetView: resetView,
      snapTransitions: snapTransitions,
      getState: function () {
        var dbg = world ? world.getDebugState() : {};
        return {
          actId: appState.actId,
          insidePainting: appState.insidePainting,
          walkStep: appState.walkStep,
          walkProgress: Math.round((typeof dbg.walkProgress === 'number' ? dbg.walkProgress : appState.walkProgress) * 1000) / 1000,
          autoCruising: Boolean(dbg.autoCruising),
          unfoldT: typeof dbg.unfoldT === 'number' ? dbg.unfoldT : 0,
          dioramaLayerCount: typeof dbg.dioramaLayerCount === 'number' ? dbg.dioramaLayerCount : 0,
          activeStop: appState.activeStop,
          visitedStops: appState.visitedStops.slice(),
          activeSanyuan: appState.activeSanyuan,
          sanyuanRevealed: appState.activeSanyuan === 'all' ? true : Boolean(appState.sanyuanRevealed),
          sanyuanContrastAlt: Boolean(appState.sanyuanContrastAlt),
          sanyuanTriptych: Boolean(appState.sanyuanTriptych),
          perspectiveCompare: appState.perspectiveCompare,
          perspectiveCompareMode: appState.perspectiveCompareMode,
          perspectiveCurtainPct: appState.perspectiveCurtainPct,
          activeCunfa: appState.activeCunfa,
          cunfaDemoTab: appState.cunfaDemoTab,
          cunfaApplied: appState.cunfaApplied,
          cunfaBoardOpen: appState.cunfaBoardOpen,
          cunfaStrokeCount: cunfaStudio ? cunfaStudio.getStrokeCount() : appState.cunfaStrokeCount,
          activeEra: appState.activeEra,
          guideVisible: appState.guideVisible,
          promptOpen: appState.promptOpen,
          summaryOpen: appState.summaryOpen,
          muted: Audio ? Audio.isMuted() : appState.muted,
          ambienceOn: appState.ambienceOn,
          webglActive: Boolean(dbg.webglActive),
          triangleCount: typeof dbg.triangleCount === 'number' ? dbg.triangleCount : 0,
          worldWalkStep: typeof dbg.walkStep === 'number' ? dbg.walkStep : -1,
          worldActiveSanyuan: dbg.activeSanyuan || null,
          worldActiveEra: dbg.activeEra || null,
          worldCameraPos: Array.isArray(dbg.cameraPos) ? dbg.cameraPos.slice() : null,
          worldCunfaStrength: typeof dbg.cunfaStrength === 'number' ? dbg.cunfaStrength : 0
        };
      }
    };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootApp);
    } else {
      bootApp();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);

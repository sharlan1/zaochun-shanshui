(function (global) {
  'use strict';

  var LOGICAL_WIDTH = 1024;
  var LOGICAL_HEIGHT = 768;
  var DEMO_PREVIEW_WIDTH = 480;
  var DEMO_PREVIEW_HEIGHT = 360;
  var DEMO_DURATION_MS = 1350;
  var PREVIEW_DRAW_MS = 3400;
  var PREVIEW_HOLD_MS = 1400;
  var PREVIEW_FADE_MS = 450;
  var PREVIEW_CYCLE_MS = PREVIEW_DRAW_MS + PREVIEW_HOLD_MS + PREVIEW_FADE_MS;
  var ASSET_WAIT_TIMEOUT_MS = 1500;

  var DEFAULT_CUNFA_LIST = [
    {
      id: 'juanyun',
      name: '卷云皴',
      master: '北宋 · 郭熙',
      masterpiece: '《早春图》',
      objectSubject: '北方风化翻涌的云头奇峰',
      rockShapeId: 'juanyun',
      demoImageKey: 'demo_cunfa_juanyun',
      strokeRule: '弧线盘旋卷曲，外缘浓墨积染、内腹留白虚化',
      geology: '华北浑厚风化的花岗岩与凝灰岩山体',
      character: '云涌千峰・灵动雄浑',
      summary: '笔锋如春云翻卷盘绕山骨，最能表现冰雪初融、万物苏醒的生机律动。',
      peakStyle: { tint: '#2e2b26', contrast: 1.12, opacity: 1.0 },
      brush: { type: 'juanyun', width: 16, alpha: 0.42, density: 1.0 }
    },
    {
      id: 'yudian',
      name: '雨点皴',
      master: '北宋 · 范宽',
      masterpiece: '《溪山行旅图》',
      objectSubject: '北方坚硬厚重的花岗岩巨壁',
      rockShapeId: 'yudian',
      demoImageKey: 'demo_cunfa_yudian',
      strokeRule: '中锋垂直短点密集排布，顿笔有力如雨脚落石',
      geology: '黄土高原与陕北坚硬厚层砂岩绝壁',
      character: '铁壁铜墙・沉雄厚重',
      summary: '密如骤雨的垂直短点层层叩击山石，瞬间筑出北方大山顶天立地的硬朗骨力。',
      peakStyle: { tint: '#1f1d1a', contrast: 1.32, opacity: 1.0 },
      brush: { type: 'yudian', width: 7, alpha: 0.65, density: 1.4 }
    },
    {
      id: 'pima',
      name: '披麻皴',
      master: '五代 · 董源 / 元 · 黄公望',
      masterpiece: '《潇湘图》《富春山居图》',
      objectSubject: '江南圆润舒缓的土山丘陵',
      rockShapeId: 'pima',
      demoImageKey: 'demo_cunfa_pima',
      strokeRule: '多股柔韧长曲线顺山坡并行披散，淡墨层层积染',
      geology: '江南丘陵草木丰茂的土质缓坡',
      character: '温润平淡・舒缓含蓄',
      summary: '线条像梳理散开的麻丝顺坡披落，柔软透气，最适合描绘江南温润土山。',
      peakStyle: { tint: '#4e493e', contrast: 0.94, opacity: 0.96 },
      brush: { type: 'pima', width: 12, alpha: 0.34, density: 1.1 }
    },
    {
      id: 'fupi',
      name: '斧劈皴',
      master: '南宋 · 李唐 / 马远 / 夏圭',
      masterpiece: '《万壑松风图》《踏歌图》',
      objectSubject: '刀削斧砍般的峭拔悬崖绝壁',
      rockShapeId: 'fupi',
      demoImageKey: 'demo_cunfa_fupi',
      strokeRule: '侧锋卧笔斜向顿扫，头重尾虚并拉出干笔飞白',
      geology: '断层节理分明的陡峭花岗岩棱壁',
      character: '斩钉截铁・峭拔凌厉',
      summary: '毛笔侧倒像板斧劈砍岩石，留下一道道明快棱面与飞白，险峻感瞬间拉满。',
      peakStyle: { tint: '#262a2e', contrast: 1.38, opacity: 1.0 },
      brush: { type: 'fupi', width: 32, alpha: 0.56, density: 0.9 }
    },
    {
      id: 'zhedai',
      name: '折带皴',
      master: '元 · 倪瓒',
      masterpiece: '《渔庄秋霁图》',
      objectSubject: '平顶方折的太湖石矶岩台',
      rockShapeId: 'zhedai',
      demoImageKey: 'demo_cunfa_zhedai',
      strokeRule: '侧锋干墨先横扫再陡直方折下转，折角硬朗枯涩',
      geology: '太湖沿岸水平层理发育的石灰岩坡坎',
      character: '清癯高洁・疏朗荒寒',
      summary: '先横后折像折叠的素白衣带，枯墨少水留出清透纸地，透出君子般的高洁简淡。',
      peakStyle: { tint: '#5c574d', contrast: 1.18, opacity: 0.92 },
      brush: { type: 'zhedai', width: 14, alpha: 0.48, density: 0.85 }
    },
    {
      id: 'midian',
      name: '米点皴',
      master: '北宋 · 米芾 / 米友仁',
      masterpiece: '《春山瑞松图》《潇湘奇观图》',
      objectSubject: '烟雨迷蒙的江南圆润云山',
      rockShapeId: 'midian',
      demoImageKey: 'demo_cunfa_midian',
      strokeRule: '饱满湿墨横向椭圆卧点层叠晕染，点与水气相融',
      geology: '水汽充沛、烟雨笼罩的江南云山',
      character: '烟雨迷离・浑厚华滋',
      summary: '不用线条勾勒，改用一排排湿润横点落纸化开，仿佛把江南春雨都揉进了墨里。',
      peakStyle: { tint: '#3c4347', contrast: 0.98, opacity: 0.94 },
      brush: { type: 'midian', width: 24, alpha: 0.36, density: 1.25 }
    }
  ];

  // Canonical classroom diagram SVGs (viewBox 0 0 120 64)
  var STROKE_DIAGRAMS = {
    juanyun: [
      '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">',
      '<path d="M22 46 C18 24, 42 12, 58 26 C68 35, 58 48, 44 43 C35 39, 36 28, 46 27" fill="none" stroke="#1b1a18" stroke-width="4.2" stroke-linecap="round"/>',
      '<path d="M56 49 C58 26, 84 14, 98 28 C107 37, 96 50, 82 44 C73 40, 75 29, 85 28" fill="none" stroke="#32302b" stroke-width="3.4" stroke-linecap="round"/>',
      '<path d="M26 42 C24 28, 40 20, 52 28" fill="none" stroke="#565249" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>',
      '<path d="M32 13 C52 6, 74 8, 90 16" fill="none" stroke="#a83226" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>',
      '<polygon points="94,18 84,19 88,11" fill="#a83226"/>',
      '</svg>'
    ].join(''),
    yudian: [
      '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">',
      '<g fill="#1b1a18">',
      '<ellipse cx="22" cy="19" rx="2.4" ry="7.2" transform="rotate(-6 22 19)"/>',
      '<ellipse cx="35" cy="25" rx="2.2" ry="6.8" transform="rotate(4 35 25)"/>',
      '<ellipse cx="48" cy="17" rx="2.5" ry="7.6" transform="rotate(-4 48 17)"/>',
      '<ellipse cx="61" cy="24" rx="2.2" ry="6.6" transform="rotate(5 61 24)"/>',
      '<ellipse cx="75" cy="18" rx="2.6" ry="7.8" transform="rotate(-3 75 18)"/>',
      '<ellipse cx="88" cy="26" rx="2.1" ry="6.5" transform="rotate(6 88 26)"/>',
      '<ellipse cx="28" cy="40" rx="2.4" ry="7.4" transform="rotate(3 28 40)"/>',
      '<ellipse cx="42" cy="46" rx="2.3" ry="7.0" transform="rotate(-5 42 46)"/>',
      '<ellipse cx="55" cy="39" rx="2.6" ry="7.8" transform="rotate(2 55 39)"/>',
      '<ellipse cx="68" cy="47" rx="2.2" ry="6.8" transform="rotate(-4 68 47)"/>',
      '<ellipse cx="82" cy="41" rx="2.5" ry="7.5" transform="rotate(4 82 41)"/>',
      '<ellipse cx="95" cy="48" rx="2.1" ry="6.4" transform="rotate(-3 95 48)"/>',
      '</g>',
      '<path d="M105 14 L105 46" stroke="#a83226" stroke-width="2.2" stroke-linecap="round"/>',
      '<polygon points="105,53 100,44 110,44" fill="#a83226"/>',
      '</svg>'
    ].join(''),
    pima: [
      '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">',
      '<g fill="none" stroke-linecap="round">',
      '<path d="M16 50 C36 32, 62 20, 96 12" stroke="#1b1a18" stroke-width="2.6"/>',
      '<path d="M22 54 C43 36, 70 25, 102 18" stroke="#32302b" stroke-width="2.2"/>',
      '<path d="M14 42 C34 25, 58 15, 88 9" stroke="#4a453c" stroke-width="2.0"/>',
      '<path d="M30 56 C52 40, 78 30, 106 25" stroke="#565249" stroke-width="1.8" opacity="0.82"/>',
      '<path d="M38 58 C58 44, 82 36, 108 32" stroke="#6d675c" stroke-width="1.6" opacity="0.7"/>',
      '</g>',
      '<path d="M84 44 C68 48, 52 52, 34 56" fill="none" stroke="#a83226" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>',
      '<polygon points="27,57 36,51 37,59" fill="#a83226"/>',
      '</svg>'
    ].join(''),
    fupi: [
      '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">',
      '<polygon points="22,42 74,12 88,24 38,52" fill="#2c2924" opacity="0.22"/>',
      '<path d="M22 42 L74 12" stroke="#1b1a18" stroke-width="4.4" stroke-linecap="round"/>',
      '<path d="M27 45 L77 16" stroke="#32302b" stroke-width="2.4" stroke-linecap="round"/>',
      '<path d="M33 48 L64 30 M70 26 L82 19" stroke="#4a453c" stroke-width="1.9" stroke-linecap="round"/>',
      '<path d="M40 52 L60 40 M74 32 L88 24" stroke="#6c665b" stroke-width="1.6" stroke-linecap="round"/>',
      '<path d="M86 38 L44 57" stroke="#a83226" stroke-width="2.2" stroke-linecap="round"/>',
      '<polygon points="37,59 44,51 47,59" fill="#a83226"/>',
      '</svg>'
    ].join(''),
    zhedai: [
      '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">',
      '<g fill="none" stroke-linecap="square" stroke-linejoin="miter">',
      '<path d="M16 18 L54 18 L54 44" stroke="#1b1a18" stroke-width="3.6"/>',
      '<path d="M22 23 L48 23 L48 45" stroke="#4a453c" stroke-width="1.8" stroke-dasharray="10 3 6 3"/>',
      '<path d="M54 32 L92 32 L92 54" stroke="#1b1a18" stroke-width="3.4"/>',
      '<path d="M59 37 L86 37 L86 55" stroke="#565249" stroke-width="1.7" stroke-dasharray="8 3 5 3"/>',
      '</g>',
      '<path d="M68 15 L100 15 L100 38" fill="none" stroke="#a83226" stroke-width="2.1"/>',
      '<polygon points="100,45 95,36 105,36" fill="#a83226"/>',
      '</svg>'
    ].join(''),
    midian: [
      '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">',
      '<g opacity="0.24" fill="#3c4347">',
      '<ellipse cx="32" cy="24" rx="18" ry="8"/>',
      '<ellipse cx="64" cy="20" rx="20" ry="8.5"/>',
      '<ellipse cx="46" cy="40" rx="21" ry="9"/>',
      '<ellipse cx="82" cy="38" rx="19" ry="8.5"/>',
      '</g>',
      '<g fill="#232628" opacity="0.84">',
      '<ellipse cx="32" cy="24" rx="13" ry="4.8"/>',
      '<ellipse cx="64" cy="20" rx="14" ry="5.0"/>',
      '<ellipse cx="46" cy="40" rx="15" ry="5.2"/>',
      '<ellipse cx="82" cy="38" rx="13.5" ry="4.9"/>',
      '</g>',
      '<path d="M26 54 L88 54" stroke="#a83226" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>',
      '<polygon points="95,54 86,49 86,59" fill="#a83226"/>',
      '</svg>'
    ].join('')
  };

  // =========================================================================
  // 6 Distinct Geological Baimiao Rock Archetypes (1024x768)
  // =========================================================================

  var ROCK_ARCHETYPES = {
    // Procedural fallback for juanyun before PNG finishes decoding (replaced seamlessly by cunfa_rock_outline/mask.png)
    juanyun: {
      smooth: true,
      softMisty: false,
      jitter: 1.4,
      polygons: [
        [[186, 590], [202, 412], [268, 266], [344, 286], [428, 434], [462, 608], [220, 608]],
        [[568, 590], [656, 368], [744, 308], [818, 410], [798, 596], [610, 606]],
        [[376, 480], [412, 275], [472, 134], [528, 126], [608, 210], [672, 392], [690, 595], [440, 610]]
      ],
      ridges: [
        [[498, 132], [536, 208], [568, 306], [616, 424]],
        [[278, 276], [326, 354], [386, 482]],
        [[738, 316], [708, 412], [684, 534]]
      ]
    },
    // 北方坚硬厚重的花岗岩巨壁 (Fan Kuan towering weathered granite monolith + cleft cliff wall)
    yudian: {
      smooth: false,
      softMisty: false,
      jitter: 2.2,
      polygons: [
        [[714, 618], [716, 420], [724, 224], [748, 192], [786, 174], [818, 194], [836, 256], [844, 424], [836, 580], [824, 620], [768, 624]],
        [[214, 622], [208, 482], [218, 312], [234, 210], [274, 152], [324, 126], [382, 98], [446, 86], [516, 92], [584, 88], [638, 118], [666, 208], [682, 376], [684, 540], [666, 628], [562, 634], [434, 628], [312, 634]]
      ],
      ridges: [
        [[382, 98], [372, 226], [362, 378], [352, 560]],
        [[516, 92], [522, 232], [528, 398], [530, 588]],
        [[616, 112], [626, 252], [634, 412], [630, 594]],
        [[286, 162], [278, 318], [270, 486], [268, 608]],
        [[254, 252], [316, 240], [368, 254]],
        [[524, 234], [582, 224], [648, 240]],
        [[364, 384], [436, 372], [516, 388]],
        [[224, 438], [286, 428], [346, 442]],
        [[776, 184], [782, 368], [780, 590]],
        [[724, 336], [776, 326], [832, 340]]
      ]
    },
    // 江南圆润舒缓的土山丘陵 (Dong Yuan / Huang Gongwang back-to-front occluded gentle domes)
    pima: {
      smooth: true,
      softMisty: false,
      jitter: 0.9,
      polygons: [
        // Back-center main dome drawn first
        [[234, 622], [304, 452], [398, 312], [512, 262], [628, 312], [720, 448], [786, 624], [512, 632]],
        // Front-left overlapping earthen hillock occludes rear flank cleanly
        [[112, 614], [166, 474], [254, 384], [352, 404], [442, 504], [502, 622], [286, 626]],
        // Front-right overlapping earthen hillock occludes rear flank cleanly
        [[534, 622], [626, 472], [732, 398], [832, 426], [902, 542], [908, 616], [712, 626]]
      ],
      openCrests: [
        [[248, 564], [304, 452], [398, 312], [512, 262], [628, 312], [720, 448], [774, 572]],
        [[114, 614], [166, 474], [254, 384], [352, 404], [442, 504], [496, 616]],
        [[538, 616], [626, 472], [732, 398], [832, 426], [902, 542], [906, 614]],
        [[116, 618], [320, 624], [512, 626], [720, 622], [904, 616]]
      ],
      ridges: [
        [[512, 266], [478, 358], [446, 444]],
        [[538, 276], [582, 368], [616, 446]],
        [[386, 338], [362, 386]],
        [[254, 388], [224, 478], [198, 586]],
        [[286, 396], [318, 494], [342, 598]],
        [[734, 404], [708, 494], [692, 596]],
        [[772, 416], [818, 498], [848, 598]]
      ]
    },
    // 刀削斧砍般的峭拔悬崖绝壁 (Ma Yuan / Xia Gui razor-angular diagonal cliff)
    fupi: {
      smooth: false,
      softMisty: false,
      jitter: 1.9,
      polygons: [
        [[164, 630], [284, 520], [374, 412], [520, 246], [666, 118], [780, 128], [816, 260], [768, 398], [852, 536], [832, 634], [486, 636]],
        [[164, 630], [218, 464], [322, 422], [390, 564], [424, 634]]
      ],
      ridges: [
        [[666, 118], [608, 224], [534, 336], [456, 446], [378, 558]],
        [[780, 128], [712, 226], [642, 328], [568, 434], [488, 542]],
        [[608, 224], [728, 242], [812, 260]],
        [[534, 336], [666, 368], [768, 398]],
        [[456, 446], [628, 488], [778, 514], [850, 536]],
        [[374, 412], [456, 446]],
        [[278, 444], [244, 532], [216, 616]]
      ]
    },
    // 平顶方折的太湖石矶岩台 (Ni Zan flat-topped stepped limestone ledges with 90-degree drops)
    zhedai: {
      smooth: false,
      softMisty: false,
      jitter: 1.7,
      polygons: [
        [[142, 616], [148, 462], [248, 458], [312, 466], [318, 342], [452, 338], [558, 346], [566, 228], [710, 230], [826, 236], [836, 410], [884, 420], [876, 618], [508, 622]]
      ],
      ridges: [
        [[564, 232], [558, 346], [552, 476], [546, 614]],
        [[316, 344], [310, 468], [306, 610]],
        [[564, 294], [692, 296], [798, 304]],
        [[558, 404], [748, 408], [880, 420]],
        [[316, 410], [442, 412], [552, 418]],
        [[148, 532], [268, 536], [372, 542]],
        [[552, 502], [724, 506], [866, 512]],
        [[698, 234], [692, 332]],
        [[442, 340], [438, 444]]
      ]
    },
    // 烟雨迷蒙的江南圆润云山 (Mi Fu twin misty cloud domes split by an open-bottom misty waist)
    midian: {
      smooth: true,
      softMisty: true,
      jitter: 1.2,
      openCrestOnly: true,
      polygons: [
        [[214, 388], [268, 282], [336, 250], [418, 284], [498, 174], [586, 162], [686, 226], [768, 306], [812, 384], [620, 394], [410, 392]],
        [[146, 622], [198, 506], [294, 456], [414, 474], [528, 486], [662, 458], [780, 464], [854, 538], [876, 624], [512, 628]]
      ],
      // Open upper mountain crests drawn visibly while misty waist/bases dissolve softly
      openCrests: [
        [[218, 378], [268, 282], [336, 250], [418, 284], [498, 174], [586, 162], [686, 226], [768, 306], [808, 376]],
        [[152, 608], [198, 506], [294, 456], [414, 474], [528, 486], [662, 458], [780, 464], [854, 538], [872, 608]]
      ],
      ridges: [
        [[418, 284], [462, 326], [516, 368]],
        [[586, 164], [628, 238], [676, 322]],
        [[296, 458], [362, 514], [428, 578]],
        [[662, 460], [608, 526], [568, 588]]
      ]
    }
  };

  // Choreographed master demo paths mapped squarely INSIDE each of the 6 geological silhouettes (1024x768)
  var MASTER_DEMO_PATHS = {
    juanyun: [
      [[492, 152], [456, 204], [442, 272], [428, 354]],
      [[548, 170], [588, 224], [612, 294], [634, 372]],
      [[522, 222], [486, 278], [506, 338], [546, 392]],
      [[564, 248], [596, 310], [568, 376], [526, 416]],
      [[446, 304], [474, 362], [496, 416]],
      [[286, 286], [244, 344], [218, 418], [202, 496]],
      [[326, 308], [362, 370], [392, 438]],
      [[312, 404], [272, 464], [272, 538], [292, 594]],
      [[480, 442], [448, 508], [468, 582]],
      [[542, 462], [590, 526], [626, 590]],
      [[732, 354], [674, 404], [632, 468], [618, 534]],
      [[766, 348], [800, 424], [794, 508], [762, 580]]
    ],
    yudian: [
      [[314, 152], [306, 272], [300, 388]],
      [[414, 126], [408, 256], [402, 382]],
      [[466, 122], [464, 256], [462, 386]],
      [[556, 124], [560, 258], [564, 392]],
      [[628, 148], [636, 274], [642, 398]],
      [[260, 256], [254, 402], [250, 568]],
      [[336, 356], [330, 474], [326, 592]],
      [[438, 360], [438, 478], [436, 594]],
      [[542, 366], [546, 482], [548, 592]],
      [[632, 382], [636, 492], [634, 590]],
      [[756, 226], [758, 372], [754, 548]],
      [[804, 236], [808, 388], [802, 566]]
    ],
    pima: [
      [[502, 304], [452, 378], [412, 468], [382, 566]],
      [[528, 310], [496, 396], [476, 488], [462, 578]],
      [[552, 318], [588, 398], [622, 486], [648, 574]],
      [[586, 352], [634, 434], [678, 524], [708, 588]],
      [[458, 348], [404, 424], [358, 512], [326, 584]],
      [[524, 430], [528, 510], [534, 586]],
      [[266, 424], [218, 486], [182, 558]],
      [[298, 426], [268, 498], [248, 578]],
      [[332, 444], [344, 516], [358, 586]],
      [[732, 432], [684, 496], [648, 572]],
      [[766, 442], [748, 514], [734, 586]],
      [[798, 460], [828, 526], [848, 584]]
    ],
    fupi: [
      [[738, 158], [662, 224], [592, 286]],
      [[768, 228], [686, 298], [608, 366]],
      [[732, 314], [648, 388], [568, 456]],
      [[642, 204], [562, 274], [486, 342]],
      [[564, 308], [486, 378], [412, 446]],
      [[614, 386], [534, 458], [456, 526]],
      [[768, 446], [690, 514], [616, 582]],
      [[808, 522], [732, 580], [668, 608]],
      [[558, 502], [488, 562], [434, 604]],
      [[452, 420], [386, 482], [332, 540]],
      [[308, 462], [254, 520], [214, 578]],
      [[346, 518], [292, 572], [254, 608]]
    ],
    zhedai: [
      [[592, 260], [728, 264], [722, 336]],
      [[604, 312], [776, 318], [768, 396]],
      [[348, 374], [492, 380], [486, 452]],
      [[362, 428], [546, 434], [538, 508]],
      [[178, 492], [308, 498], [302, 580]],
      [[196, 550], [354, 556], [348, 602]],
      [[418, 496], [578, 502], [570, 586]],
      [[614, 438], [798, 444], [790, 526]],
      [[634, 520], [824, 528], [816, 594]],
      [[454, 560], [608, 566], [604, 604]]
    ],
    midian: [
      [[498, 206], [568, 200], [628, 224]],
      [[454, 254], [548, 244], [662, 266]],
      [[284, 294], [342, 286], [392, 308]],
      [[428, 306], [542, 296], [712, 314]],
      [[254, 348], [386, 340], [520, 344]],
      [[538, 354], [656, 348], [762, 360]],
      [[236, 502], [312, 490], [386, 508]],
      [[204, 558], [306, 546], [420, 562]],
      [[436, 526], [534, 520], [626, 528]],
      [[642, 496], [734, 488], [802, 508]],
      [[598, 560], [716, 550], [826, 568]],
      [[264, 594], [434, 590], [592, 594]]
    ]
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function createSeededRng(seedStr) {
    var h = 2166136261;
    var s = String(seedStr || 'cunfa');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function () {
      h += 0x6D2B79F5;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function normalizeCunfaList(inputList) {
    var src = (Array.isArray(inputList) && inputList.length > 0)
      ? inputList
      : (global.SHANSHUI_DATA && Array.isArray(global.SHANSHUI_DATA.CUNFA_LIST)
        ? global.SHANSHUI_DATA.CUNFA_LIST
        : DEFAULT_CUNFA_LIST);
    var list = [];
    var byId = {};
    for (var i = 0; i < src.length; i++) {
      var item = src[i];
      if (item && item.id) {
        list.push(item);
        byId[item.id] = item;
      }
    }
    for (var j = 0; j < DEFAULT_CUNFA_LIST.length; j++) {
      var def = DEFAULT_CUNFA_LIST[j];
      if (!byId[def.id]) {
        list.push(def);
        byId[def.id] = def;
      }
    }
    return { list: list, byId: byId };
  }

  function resolveAssetSource(entry) {
    if (!entry) return null;
    if (typeof entry === 'string') return { type: 'url', src: entry };
    if (typeof entry === 'object') {
      if (typeof entry.nodeName === 'string') {
        if (entry.complete && entry.width > 0) {
          return { type: 'element', el: entry };
        }
        if (typeof entry.src === 'string' && entry.src) {
          return { type: 'url', src: entry.src };
        }
      }
      if (typeof entry.src === 'string') return { type: 'url', src: entry.src };
      if (typeof entry.url === 'string') return { type: 'url', src: entry.url };
    }
    return null;
  }

  function createOffscreenCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function samplePolylineWithTangent(pts, t) {
    if (!pts || pts.length === 0) return { x: 0, y: 0, angle: 0 };
    if (pts.length === 1) return { x: pts[0][0], y: pts[0][1], angle: 0 };
    var firstAngle = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]);
    if (t <= 0) return { x: pts[0][0], y: pts[0][1], angle: firstAngle };
    var n = pts.length;
    var lastAngle = Math.atan2(pts[n - 1][1] - pts[n - 2][1], pts[n - 1][0] - pts[n - 2][0]);
    if (t >= 1) {
      return { x: pts[n - 1][0], y: pts[n - 1][1], angle: lastAngle };
    }
    var segLens = [];
    var total = 0;
    var i;
    for (i = 0; i < n - 1; i++) {
      var len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segLens.push(len);
      total += len;
    }
    if (total <= 0.001) return { x: pts[0][0], y: pts[0][1], angle: firstAngle };
    var target = total * t;
    var acc = 0;
    for (i = 0; i < segLens.length; i++) {
      var sl = segLens[i];
      if (acc + sl >= target || i === segLens.length - 1) {
        var frac = sl > 0.0001 ? clamp((target - acc) / sl, 0, 1) : 0;
        var dx = pts[i + 1][0] - pts[i][0];
        var dy = pts[i + 1][1] - pts[i][1];
        return {
          x: pts[i][0] + dx * frac,
          y: pts[i][1] + dy * frac,
          angle: Math.atan2(dy, dx)
        };
      }
      acc += sl;
    }
    return { x: pts[n - 1][0], y: pts[n - 1][1], angle: lastAngle };
  }

  function samplePolylineAt(pts, t) {
    var pt = samplePolylineWithTangent(pts, t);
    return { x: pt.x, y: pt.y };
  }

  function playBrushSound(cunfaId) {
    try {
      if (global.GuqinAudio && typeof global.GuqinAudio.playBrushTick === 'function') {
        global.GuqinAudio.playBrushTick(cunfaId);
      }
    } catch (_) {}
  }

  // =========================================================================
  // Geological Baimiao Rock Generator & Cache (1024x768)
  // =========================================================================

  var proceduralRockCache = {};

  function traceClosedPolyPath(ctx, pts, smooth) {
    if (!pts || pts.length < 3) return;
    ctx.beginPath();
    if (!smooth) {
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.closePath();
      return;
    }
    var n = pts.length;
    var startMidX = (pts[n - 1][0] + pts[0][0]) * 0.5;
    var startMidY = (pts[n - 1][1] + pts[0][1]) * 0.5;
    ctx.moveTo(startMidX, startMidY);
    for (var j = 0; j < n; j++) {
      var p = pts[j];
      var next = pts[(j + 1) % n];
      var mx = (p[0] + next[0]) * 0.5;
      var my = (p[1] + next[1]) * 0.5;
      ctx.quadraticCurveTo(p[0], p[1], mx, my);
    }
    ctx.closePath();
  }

  function samplePolygonContour(pts, smooth, closed) {
    var out = [];
    if (!pts || pts.length < 2) return out;
    var n = pts.length;
    if (!smooth) {
      var limit = closed ? n : n - 1;
      for (var i = 0; i < limit; i++) {
        var a = pts[i];
        var b = pts[(i + 1) % n];
        var segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
        var steps = Math.max(4, Math.ceil(segLen / 10));
        for (var s = 0; s < steps; s++) {
          var t = s / steps;
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      if (!closed) {
        out.push([pts[n - 1][0], pts[n - 1][1]]);
      } else if (out.length > 0) {
        out.push([out[0][0], out[0][1]]);
      }
      return out;
    }

    if (closed) {
      for (var j = 0; j < n; j++) {
        var pPrev = pts[(j - 1 + n) % n];
        var pCur = pts[j];
        var pNext = pts[(j + 1) % n];
        var ax = (pPrev[0] + pCur[0]) * 0.5;
        var ay = (pPrev[1] + pCur[1]) * 0.5;
        var bx = (pCur[0] + pNext[0]) * 0.5;
        var by = (pCur[1] + pNext[1]) * 0.5;
        var sub = 12;
        for (var k = 0; k < sub; k++) {
          var u = k / sub;
          var inv = 1 - u;
          out.push([
            inv * inv * ax + 2 * inv * u * pCur[0] + u * u * bx,
            inv * inv * ay + 2 * inv * u * pCur[1] + u * u * by
          ]);
        }
      }
      if (out.length > 0) out.push([out[0][0], out[0][1]]);
      return out;
    }

    // Open smooth quadratic chain
    out.push([pts[0][0], pts[0][1]]);
    if (n === 2) {
      for (var m = 1; m <= 12; m++) {
        var tm = m / 12;
        out.push([
          pts[0][0] + (pts[1][0] - pts[0][0]) * tm,
          pts[0][1] + (pts[1][1] - pts[0][1]) * tm
        ]);
      }
      return out;
    }
    var prevX = pts[0][0];
    var prevY = pts[0][1];
    for (var r = 1; r < n - 1; r++) {
      var cx = pts[r][0];
      var cy = pts[r][1];
      var ex = (r === n - 2) ? pts[n - 1][0] : (cx + pts[r + 1][0]) * 0.5;
      var ey = (r === n - 2) ? pts[n - 1][1] : (cy + pts[r + 1][1]) * 0.5;
      for (var q = 1; q <= 12; q++) {
        var v = q / 12;
        var iv = 1 - v;
        out.push([
          iv * iv * prevX + 2 * iv * v * cx + v * v * ex,
          iv * iv * prevY + 2 * iv * v * cy + v * v * ey
        ]);
      }
      prevX = ex;
      prevY = ey;
    }
    return out;
  }

  function strokeBaimiaoPolyline(ctx, rawPts, opts) {
    var sampled = samplePolygonContour(rawPts, Boolean(opts.smooth), Boolean(opts.closed));
    if (sampled.length < 2) return;
    var rng = opts.rng;
    var baseW = opts.width || 3.2;
    var alpha = typeof opts.alpha === 'number' ? opts.alpha : 0.88;
    var softMisty = Boolean(opts.softMisty);
    var jitter = typeof opts.jitter === 'number' ? opts.jitter : 0;
    var rgb = opts.rgb || '34, 29, 23';

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var len = sampled.length;
    var prevX = sampled[0][0];
    var prevY = sampled[0][1];
    for (var i = 0; i < len - 1; i++) {
      var frac = i / Math.max(1, len - 2);
      var taper = opts.closed ? 1.0 : Math.sin(clamp(frac, 0.04, 0.96) * Math.PI);
      var nx = sampled[i + 1][0];
      var ny = sampled[i + 1][1];
      if (jitter > 0 && i < len - 2) {
        var jWave = Math.sin(i * 0.85 + rng() * 0.9) * jitter;
        nx += (rng() - 0.5) * jitter * 0.8 + jWave * 0.45;
        ny += (rng() - 0.5) * jitter * 0.8;
      }
      if (!softMisty || rng() >= 0.14) {
        var mod = 0.82 + rng() * 0.36;
        var w = clamp(baseW * (0.45 + 0.55 * taper) * mod, 1.0, baseW * 1.35);
        var segAlpha = clamp(alpha * (softMisty ? (0.46 + 0.44 * rng()) : (0.78 + 0.22 * taper)), 0.18, 0.96);
        ctx.strokeStyle = 'rgba(' + rgb + ',' + segAlpha.toFixed(3) + ')';
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(nx, ny);
        ctx.stroke();
      }
      prevX = nx;
      prevY = ny;
    }
    ctx.restore();
  }

  function buildStoneShadeCanvas(maskCanvas) {
    var shadeCanvas = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    var ctx = shadeCanvas.getContext('2d');
    if (!ctx) return shadeCanvas;
    var grad = ctx.createLinearGradient(260, 100, 780, 630);
    grad.addColorStop(0, 'rgba(255, 251, 242, 0.26)');
    grad.addColorStop(0.55, 'rgba(224, 212, 188, 0.09)');
    grad.addColorStop(1, 'rgba(92, 82, 68, 0.15)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    if (maskCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(maskCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.restore();
    }
    return shadeCanvas;
  }

  function buildProceduralRockShape(shapeId) {
    var key = ROCK_ARCHETYPES[shapeId] ? shapeId : 'juanyun';
    if (proceduralRockCache[key]) {
      return proceduralRockCache[key];
    }

    var spec = ROCK_ARCHETYPES[key];
    var outlineCanvas = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    var outlineCtx = outlineCanvas.getContext('2d');
    var maskCanvas = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    var maskCtx = maskCanvas.getContext('2d');
    var rng = createSeededRng('rock_shape_' + key);

    // 1. Exact filled binary interior mask
    if (maskCtx) {
      maskCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      maskCtx.fillStyle = '#ffffff';
      maskCtx.strokeStyle = '#ffffff';
      maskCtx.lineWidth = 4;
      maskCtx.lineCap = 'round';
      maskCtx.lineJoin = spec.smooth ? 'round' : 'miter';
      for (var p = 0; p < spec.polygons.length; p++) {
        traceClosedPolyPath(maskCtx, spec.polygons[p], spec.smooth);
        maskCtx.fill();
        maskCtx.stroke();
      }
      var imgData = maskCtx.getImageData(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      var d = imgData.data;
      for (var idx = 0; idx < d.length; idx += 4) {
        if (d[idx + 3] >= 128) {
          d[idx] = 255;
          d[idx + 1] = 255;
          d[idx + 2] = 255;
          d[idx + 3] = 255;
        } else {
          d[idx] = 0;
          d[idx + 1] = 0;
          d[idx + 2] = 0;
          d[idx + 3] = 0;
        }
      }
      maskCtx.putImageData(imgData, 0, 0);
    }

    // 2. Crisp tapered Chinese baimiao outline + internal geological ridges (back-to-front occlusion)
    if (outlineCtx) {
      outlineCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      if (spec.openCrests) {
        for (var oc = 0; oc < spec.openCrests.length; oc++) {
          if (!spec.openCrestOnly && oc > 0 && oc < spec.polygons.length) {
            outlineCtx.save();
            outlineCtx.globalCompositeOperation = 'destination-out';
            outlineCtx.fillStyle = '#000000';
            traceClosedPolyPath(outlineCtx, spec.polygons[oc], spec.smooth);
            outlineCtx.fill();
            outlineCtx.restore();
          }
          strokeBaimiaoPolyline(outlineCtx, spec.openCrests[oc], {
            smooth: spec.smooth,
            closed: false,
            softMisty: spec.softMisty,
            jitter: spec.jitter || 1.0,
            width: spec.softMisty ? 2.5 : 3.4,
            alpha: spec.softMisty ? 0.62 : 0.88,
            rgb: spec.softMisty ? '52, 56, 58' : '30, 26, 21',
            rng: rng
          });
        }
      } else {
        for (var q = 0; q < spec.polygons.length; q++) {
          // Erase rear lines hidden behind this foreground hill/buttress before drawing its contour
          if (q > 0) {
            outlineCtx.save();
            outlineCtx.globalCompositeOperation = 'destination-out';
            outlineCtx.fillStyle = '#000000';
            traceClosedPolyPath(outlineCtx, spec.polygons[q], spec.smooth);
            outlineCtx.fill();
            outlineCtx.restore();
          }
          strokeBaimiaoPolyline(outlineCtx, spec.polygons[q], {
            smooth: spec.smooth,
            closed: true,
            softMisty: spec.softMisty,
            jitter: spec.jitter || 1.2,
            width: spec.softMisty ? 2.4 : 3.5,
            alpha: spec.softMisty ? 0.64 : 0.90,
            rgb: spec.softMisty ? '52, 56, 58' : '30, 26, 21',
            rng: rng
          });
        }
      }
      for (var r = 0; r < spec.ridges.length; r++) {
        strokeBaimiaoPolyline(outlineCtx, spec.ridges[r], {
          smooth: spec.smooth,
          closed: false,
          softMisty: spec.softMisty,
          jitter: (spec.jitter || 1.0) * 0.75,
          width: spec.softMisty ? 1.8 : 2.1,
          alpha: spec.softMisty ? 0.42 : 0.68,
          rgb: spec.softMisty ? '62, 66, 68' : '44, 39, 32',
          rng: rng
        });
      }
      // Clip any stray outline feathering cleanly to exact mask
      outlineCtx.save();
      outlineCtx.globalCompositeOperation = 'destination-in';
      outlineCtx.imageSmoothingEnabled = false;
      outlineCtx.drawImage(maskCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      outlineCtx.restore();
    }

    var shadeCanvas = buildStoneShadeCanvas(maskCanvas);
    var entry = {
      id: key,
      outlineCanvas: outlineCanvas,
      maskCanvas: maskCanvas,
      shadeCanvas: shadeCanvas
    };
    proceduralRockCache[key] = entry;
    return entry;
  }

  // =========================================================================
  // Shared Procedural 6-Cunfa Ink Brush Engine (single source of truth)
  // =========================================================================

  function createBrushState(id, x, y, seq) {
    var rng = createSeededRng(id + '_' + seq + '_' + Math.round(x) + '_' + Math.round(y));
    var pimaPhases = [];
    for (var i = 0; i < 7; i++) {
      pimaPhases.push(rng() * Math.PI * 2);
    }
    return {
      id: id,
      rng: rng,
      points: [{ x: x, y: y }],
      lastPt: { x: x, y: y },
      splineMid: { x: x, y: y },
      carryDist: 0,
      prevAngle: 0,
      hasAngle: false,
      stepIndex: 0,
      juanyunSide: (seq % 2 === 0) ? 1 : -1,
      pimaPhases: pimaPhases,
      zhedaiMode: 'horiz',
      zhedaiRunLen: 0,
      zhedaiCursor: { x: x, y: y }
    };
  }

  function stampJuanyunCurl(ctx, st, cx, cy, baseAngle, radius) {
    var rng = st.rng;
    var side = st.juanyunSide;
    st.juanyunSide = -side;

    var rx = (radius || (18 + rng() * 14)) * (1.05 + rng() * 0.35);
    var ry = rx * (0.52 + rng() * 0.24);
    var tilt = baseAngle + (rng() - 0.5) * 0.55;
    var offsetDist = ry * 0.55;
    var ox = cx + Math.cos(tilt + side * 1.57) * offsetDist;
    var oy = cy + Math.sin(tilt + side * 1.57) * offsetDist;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(tilt);

    var w = rx * (0.9 + rng() * 0.28);
    var h = ry * side;

    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(42, 37, 31, ' + (0.12 + rng() * 0.08).toFixed(3) + ')';
    ctx.lineWidth = Math.max(8, ry * 0.68);
    ctx.beginPath();
    ctx.moveTo(-w * 0.72, -h * 0.10);
    ctx.bezierCurveTo(-w * 0.52, h * 0.96, w * 0.56, h * 1.05, w * 0.68, h * 0.14);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(24, 21, 18, ' + (0.58 + rng() * 0.26).toFixed(3) + ')';
    ctx.lineWidth = 2.6 + rng() * 1.6;
    ctx.beginPath();
    ctx.moveTo(-w * 0.85, -h * 0.08);
    ctx.bezierCurveTo(-w * 0.58, h * 1.12, w * 0.64, h * 1.18, w * 0.78, h * 0.16);
    ctx.bezierCurveTo(w * 0.86, -h * 0.28, w * 0.42, -h * 0.42, w * 0.24, -h * 0.12);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(18, 15, 13, 0.74)';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, h * 0.78);
    ctx.quadraticCurveTo(w * 0.10, h * 1.08, w * 0.54, h * 0.66);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 50, 43, ' + (0.26 + rng() * 0.14).toFixed(3) + ')';
    ctx.lineWidth = 1.4 + rng() * 0.6;
    ctx.beginPath();
    ctx.moveTo(-w * 0.56, h * 0.10);
    ctx.bezierCurveTo(-w * 0.32, h * 0.70, w * 0.38, h * 0.72, w * 0.48, h * 0.14);
    ctx.stroke();

    ctx.restore();
  }

  function drawJuanyunSegment(ctx, st, x, y, dx, dy, dist, angle) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(34, 30, 25, 0.32)';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(st.lastPt.x, st.lastPt.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();

    st.carryDist += dist;
    var step = 24 + st.rng() * 10;
    while (st.carryDist >= step) {
      st.carryDist -= step;
      var back = st.carryDist / Math.max(dist, 0.001);
      var sx = x - dx * back;
      var sy = y - dy * back;
      var rad = 16 + st.rng() * 16;
      stampJuanyunCurl(ctx, st, sx, sy, angle, rad);
      st.stepIndex += 1;
    }
  }

  function stampYudianCluster(ctx, st, cx, cy, count) {
    var rng = st.rng;
    var n = count || (5 + Math.floor(rng() * 5));
    ctx.save();
    for (var i = 0; i < n; i++) {
      var ox = cx + (rng() - 0.5) * 52;
      var oy = cy + (rng() - 0.5) * 44;
      var len = 5.5 + rng() * 10.5;
      var halfW = 1.15 + rng() * 1.55;
      var tilt = (rng() - 0.5) * 0.24;
      var inkTone = 16 + Math.floor(rng() * 32);
      var alpha = 0.36 + rng() * 0.54;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(tilt);
      ctx.fillStyle = 'rgba(' + inkTone + ',' + (inkTone - 1) + ',' + (inkTone - 3) + ',' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.54);
      ctx.quadraticCurveTo(halfW, -len * 0.08, halfW * 0.72, len * 0.26);
      ctx.quadraticCurveTo(0, len * 0.58, 0, len * 0.58);
      ctx.quadraticCurveTo(-halfW * 0.72, len * 0.26, -halfW, -len * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawYudianSegment(ctx, st, dx, dy, dist) {
    st.carryDist += dist;
    var step = 11;
    while (st.carryDist >= step) {
      st.carryDist -= step;
      var frac = 1 - st.carryDist / Math.max(dist, 0.001);
      var sx = st.lastPt.x + dx * frac;
      var sy = st.lastPt.y + dy * frac;
      stampYudianCluster(ctx, st, sx, sy, 6 + Math.floor(st.rng() * 4));
      st.stepIndex += 1;
    }
  }

  function stampPimaEntry(ctx, x, y) {
    ctx.save();
    ctx.fillStyle = 'rgba(48, 43, 36, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function strokePimaStrands(ctx, st, x0, y0, cx, cy, x1, y1, angle, isTail) {
    var rng = st.rng;
    var nx = -Math.sin(angle);
    var ny = Math.cos(angle);
    var offsets = [-16, -10.5, -5.5, 0, 5.5, 10.5, 16];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = 'rgba(54, 49, 41, 0.06)';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();

    for (var i = 0; i < offsets.length; i++) {
      if (i > 0 && i < offsets.length - 1 && rng() < 0.08) continue;
      var phase = st.pimaPhases[i] || 0;
      var wave0 = Math.sin(st.stepIndex * 0.42 + phase) * 2.2;
      var wave1 = Math.sin((st.stepIndex + 1) * 0.42 + phase) * 2.2;
      var lat0 = offsets[i] + wave0;
      var latC = offsets[i] + (wave0 + wave1) * 0.5;
      var lat1 = offsets[i] + wave1;

      var distCenter = Math.abs(i - 3) / 3;
      var baseAlpha = (0.50 - distCenter * 0.20) * (isTail ? 0.65 : 1.0);
      var shade = 26 + Math.floor(distCenter * 22);
      ctx.strokeStyle = 'rgba(' + shade + ',' + (shade - 2) + ',' + (shade - 5) + ',' + baseAlpha.toFixed(3) + ')';
      ctx.lineWidth = (2.3 - distCenter * 0.85) * (isTail ? 0.7 : 1.0);

      ctx.beginPath();
      ctx.moveTo(x0 + nx * lat0, y0 + ny * lat0);
      ctx.quadraticCurveTo(cx + nx * latC, cy + ny * latC, x1 + nx * lat1, y1 + ny * lat1);
      ctx.stroke();
    }
    ctx.restore();
    st.stepIndex += 1;
  }

  function drawPimaSegment(ctx, st, x, y, angle) {
    var midX = (st.lastPt.x + x) * 0.5;
    var midY = (st.lastPt.y + y) * 0.5;
    strokePimaStrands(ctx, st, st.splineMid.x, st.splineMid.y, st.lastPt.x, st.lastPt.y, midX, midY, angle, false);
    st.splineMid = { x: midX, y: midY };
  }

  function stampFupiSlab(ctx, st, cx, cy, angle, intensity) {
    var rng = st.rng;
    var scale = typeof intensity === 'number' ? intensity : 1.0;

    var sweepAngle = angle;
    var bladeWidth = (30 + rng() * 14) * (0.75 + 0.25 * scale);
    var sweepLen = (24 + rng() * 18) * scale;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sweepAngle);

    var facetGrad = ctx.createLinearGradient(0, -bladeWidth * 0.5, 0, bladeWidth * 0.5);
    facetGrad.addColorStop(0, 'rgba(20, 21, 23, ' + (0.48 * scale).toFixed(3) + ')');
    facetGrad.addColorStop(0.32, 'rgba(34, 36, 39, ' + (0.22 * scale).toFixed(3) + ')');
    facetGrad.addColorStop(1, 'rgba(48, 50, 52, 0.02)');
    ctx.fillStyle = facetGrad;
    ctx.beginPath();
    ctx.moveTo(-sweepLen * 0.5, -bladeWidth * 0.5);
    ctx.lineTo(sweepLen * 0.5, -bladeWidth * 0.44);
    ctx.lineTo(sweepLen * 0.42, bladeWidth * 0.48);
    ctx.lineTo(-sweepLen * 0.56, bladeWidth * 0.42);
    ctx.closePath();
    ctx.fill();

    ctx.lineCap = 'butt';
    ctx.strokeStyle = 'rgba(18, 19, 21, ' + (0.86 * scale).toFixed(3) + ')';
    ctx.lineWidth = 3.2 + rng() * 1.8;
    ctx.beginPath();
    ctx.moveTo(-sweepLen * 0.52, -bladeWidth * 0.48);
    ctx.lineTo(sweepLen * 0.52, -bladeWidth * 0.42);
    ctx.stroke();

    var bristles = 14;
    for (var b = 0; b < bristles; b++) {
      var t = (b + 1) / bristles;
      if (rng() < 0.28 * t) continue;
      var yOff = -bladeWidth * 0.44 + t * bladeWidth * 0.90;
      var xStart = -sweepLen * (0.45 - rng() * 0.20);
      var xEnd = sweepLen * (0.28 + rng() * 0.28) * (1 - t * 0.35);
      var bAlpha = (1 - t * 0.78) * (0.34 + rng() * 0.34) * scale;
      ctx.strokeStyle = 'rgba(26, 27, 29, ' + bAlpha.toFixed(3) + ')';
      ctx.lineWidth = 1.0 + (1 - t) * 1.4;
      ctx.beginPath();
      ctx.moveTo(xStart, yOff);
      ctx.lineTo(xEnd, yOff + (rng() - 0.5) * 1.6);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFupiSegment(ctx, st, dx, dy, dist, angle) {
    st.carryDist += dist;
    var step = 15;
    while (st.carryDist >= step) {
      st.carryDist -= step;
      var frac = 1 - st.carryDist / Math.max(dist, 0.001);
      var sx = st.lastPt.x + dx * frac;
      var sy = st.lastPt.y + dy * frac;
      stampFupiSlab(ctx, st, sx, sy, angle, 0.92);
      st.stepIndex += 1;
    }
  }

  function drawDryZhedaiBand(ctx, st, x0, y0, x1, y1, width) {
    var rng = st.rng;
    var dx = x1 - x0;
    var dy = y1 - y0;
    var len = Math.hypot(dx, dy);
    if (len < 1) return;

    var ux = dx / len;
    var uy = dy / len;
    var nx = -uy;
    var ny = ux;
    var bristles = 6;

    ctx.save();
    ctx.lineCap = 'round';
    for (var b = 0; b < bristles; b++) {
      var fracB = b / (bristles - 1);
      var lat = (fracB - 0.5) * width;
      var ox0 = x0 + nx * lat;
      var oy0 = y0 + ny * lat;
      var ox1 = x1 + nx * lat;
      var oy1 = y1 + ny * lat;

      var segs = Math.max(2, Math.round(len / 9));
      var edgeBias = b === 0 ? 1.38 : (1.05 - fracB * 0.55);
      for (var s = 0; s < segs; s++) {
        if (b > 0 && rng() < (0.24 + fracB * 0.24)) continue;
        var t0 = s / segs;
        var t1 = Math.min(1, (s + 0.72 + rng() * 0.26) / segs);
        var jitter0 = (rng() - 0.5) * 1.4;
        var jitter1 = (rng() - 0.5) * 1.4;
        var px0 = ox0 + (ox1 - ox0) * t0 + nx * jitter0;
        var py0 = oy0 + (oy1 - oy0) * t0 + ny * jitter0;
        var px1 = ox0 + (ox1 - ox0) * t1 + nx * jitter1;
        var py1 = oy0 + (oy1 - oy0) * t1 + ny * jitter1;

        var alpha = (0.28 + rng() * 0.36) * edgeBias;
        var tone = 28 + Math.floor(rng() * 34);
        ctx.strokeStyle = 'rgba(' + tone + ',' + (tone - 3) + ',' + (tone - 7) + ',' + clamp(alpha, 0.14, 0.80).toFixed(3) + ')';
        ctx.lineWidth = b === 0 ? (2.2 + rng() * 0.7) : (1.0 + rng() * 0.85);
        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.lineTo(px1, py1);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function stampZhedaiCorner(ctx, st, x, y, subtle) {
    var rng = st.rng;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = subtle ? 'rgba(32, 29, 25, 0.54)' : 'rgba(20, 18, 15, 0.84)';
    ctx.lineWidth = subtle ? 2.6 : 3.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(-8, -5 + (rng() - 0.5) * 1.5);
    ctx.lineTo(4, -4);
    ctx.lineTo(2, 9);
    ctx.stroke();
    ctx.restore();
  }

  function drawZhedaiSegment(ctx, st, x, y) {
    var cur = st.zhedaiCursor;
    var adx = Math.abs(x - cur.x);
    var ady = Math.abs(y - cur.y);

    if (st.zhedaiMode === 'horiz') {
      if (adx >= 10) {
        var hx = x;
        var hy = cur.y + (x - cur.x) * 0.055 + (st.rng() - 0.5) * 1.6;
        drawDryZhedaiBand(ctx, st, cur.x, cur.y, hx, hy, 14);
        st.zhedaiRunLen += Math.abs(hx - cur.x);
        cur.x = hx;
        cur.y = hy;
      }
      if (ady >= 22 || (st.zhedaiRunLen >= 58 && ady >= 12)) {
        stampZhedaiCorner(ctx, st, cur.x, cur.y, false);
        st.zhedaiMode = 'vert';
        st.zhedaiRunLen = 0;
        var remY = y - cur.y;
        if (Math.abs(remY) >= 6) {
          var vy0 = y;
          var vx0 = cur.x - Math.abs(vy0 - cur.y) * 0.075 + (st.rng() - 0.5) * 1.2;
          drawDryZhedaiBand(ctx, st, cur.x, cur.y, vx0, vy0, 10);
          st.zhedaiRunLen += Math.abs(vy0 - cur.y);
          cur.x = vx0;
          cur.y = vy0;
        }
      }
    } else {
      if (ady >= 8) {
        var vx = cur.x - Math.abs(y - cur.y) * 0.075 + (st.rng() - 0.5) * 1.2;
        var vy = y;
        drawDryZhedaiBand(ctx, st, cur.x, cur.y, vx, vy, 10);
        st.zhedaiRunLen += Math.abs(vy - cur.y);
        cur.x = vx;
        cur.y = vy;
      }
      if (adx >= 24 || (st.zhedaiRunLen >= 48 && adx >= 14)) {
        stampZhedaiCorner(ctx, st, cur.x, cur.y, false);
        st.zhedaiMode = 'horiz';
        st.zhedaiRunLen = 0;
        var remX = x - cur.x;
        if (Math.abs(remX) >= 8) {
          var hx0 = x;
          var hy0 = cur.y + (x - cur.x) * 0.055 + (st.rng() - 0.5) * 1.4;
          drawDryZhedaiBand(ctx, st, cur.x, cur.y, hx0, hy0, 14);
          st.zhedaiRunLen += Math.abs(hx0 - cur.x);
          cur.x = hx0;
          cur.y = hy0;
        }
      }
    }
    st.stepIndex += 1;
  }

  function stampMidianBlob(ctx, st, cx, cy, count) {
    var rng = st.rng;
    var dots = count || (2 + Math.floor(rng() * 2));

    for (var i = 0; i < dots; i++) {
      var rx = 11 + rng() * 8;
      var ry = 4.2 + rng() * 3.0;
      var tilt = (rng() - 0.5) * 0.16;
      var ox = cx + (rng() - 0.5) * 28;
      var oy = cy + (rng() - 0.5) * 24;
      var density = 0.36 + rng() * 0.42;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(tilt);

      ctx.save();
      ctx.scale(1, (ry * 1.75) / (rx * 1.42));
      var haloGrad = ctx.createRadialGradient(0, 0, rx * 0.32, 0, 0, rx * 1.42);
      haloGrad.addColorStop(0, 'rgba(38, 43, 46, ' + (density * 0.40).toFixed(3) + ')');
      haloGrad.addColorStop(0.58, 'rgba(54, 60, 64, ' + (density * 0.28).toFixed(3) + ')');
      haloGrad.addColorStop(0.86, 'rgba(66, 72, 76, 0.08)');
      haloGrad.addColorStop(1, 'rgba(66, 72, 76, 0.0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rx * 1.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.scale(1, ry / rx);
      var coreGrad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      coreGrad.addColorStop(0, 'rgba(24, 27, 30, ' + clamp(density + 0.18, 0.25, 0.82).toFixed(3) + ')');
      coreGrad.addColorStop(0.75, 'rgba(32, 36, 40, ' + (density * 0.82).toFixed(3) + ')');
      coreGrad.addColorStop(0.92, 'rgba(22, 26, 29, ' + (density * 0.65).toFixed(3) + ')');
      coreGrad.addColorStop(1, 'rgba(36, 40, 44, 0.0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }
  }

  function drawMidianSegment(ctx, st, dx, dy, dist) {
    st.carryDist += dist;
    var step = 18;
    while (st.carryDist >= step) {
      st.carryDist -= step;
      var frac = 1 - st.carryDist / Math.max(dist, 0.001);
      var sx = st.lastPt.x + dx * frac;
      var sy = st.lastPt.y + dy * frac;
      stampMidianBlob(ctx, st, sx, sy, 2 + Math.floor(st.rng() * 2));
      st.stepIndex += 1;
    }
  }

  function applyBrushInitial(ctx, st, x, y) {
    var id = st.id;
    if (id === 'juanyun') {
      stampJuanyunCurl(ctx, st, x, y, -0.35, 19);
    } else if (id === 'yudian') {
      stampYudianCluster(ctx, st, x, y, 5);
    } else if (id === 'pima') {
      stampPimaEntry(ctx, x, y);
    } else if (id === 'fupi') {
      stampFupiSlab(ctx, st, x, y, -0.56, 1.0);
    } else if (id === 'zhedai') {
      stampZhedaiCorner(ctx, st, x, y, true);
    } else if (id === 'midian') {
      stampMidianBlob(ctx, st, x, y);
    }
  }

  function applyBrushContinue(ctx, st, x, y) {
    var dx = x - st.lastPt.x;
    var dy = y - st.lastPt.y;
    var dist = Math.hypot(dx, dy);
    if (dist < 1.8) return false;
    var angle = Math.atan2(dy, dx);
    if (!st.hasAngle) {
      st.prevAngle = angle;
      st.hasAngle = true;
    }
    var id = st.id;
    if (id === 'juanyun') {
      drawJuanyunSegment(ctx, st, x, y, dx, dy, dist, angle);
    } else if (id === 'yudian') {
      drawYudianSegment(ctx, st, dx, dy, dist);
    } else if (id === 'pima') {
      drawPimaSegment(ctx, st, x, y, angle);
    } else if (id === 'fupi') {
      drawFupiSegment(ctx, st, dx, dy, dist, angle);
    } else if (id === 'zhedai') {
      drawZhedaiSegment(ctx, st, x, y);
    } else if (id === 'midian') {
      drawMidianSegment(ctx, st, dx, dy, dist);
    }
    st.lastPt = { x: x, y: y };
    st.prevAngle = angle;
    st.points.push({ x: x, y: y });
    return true;
  }

  function applyBrushEnd(ctx, st) {
    if (!st || !ctx) return;
    if (st.id === 'pima' && st.points.length >= 2) {
      var last = st.lastPt;
      var dx = last.x - st.splineMid.x;
      var dy = last.y - st.splineMid.y;
      var dist = Math.hypot(dx, dy);
      if (dist > 1.5) {
        strokePimaStrands(ctx, st, st.splineMid.x, st.splineMid.y, last.x, last.y, last.x, last.y, Math.atan2(dy, dx), true);
      }
    } else if (st.id === 'fupi' && st.points.length >= 2) {
      stampFupiSlab(ctx, st, st.lastPt.x, st.lastPt.y, st.hasAngle ? st.prevAngle : -0.58, 0.55);
    }
  }

  function drawSilkBackdrop(ctx, targetW, targetH, bgImg, bgReady) {
    ctx.fillStyle = '#e7dbc3';
    ctx.fillRect(0, 0, targetW, targetH);
    if (bgReady && bgImg && bgImg.width > 0 && bgImg.height > 0) {
      var iw = bgImg.width;
      var ih = bgImg.height;
      var targetRatio = targetW / targetH;
      var imgRatio = iw / ih;
      var sx = 0;
      var sy = 0;
      var sw = iw;
      var sh = ih;
      if (imgRatio > targetRatio) {
        sw = ih * targetRatio;
        sx = (iw - sw) * 0.5;
      } else {
        sh = iw / targetRatio;
        sy = (ih - sh) * 0.5;
      }
      ctx.drawImage(bgImg, sx, sy, sw, sh, 0, 0, targetW, targetH);
    }
    var silkGlow = ctx.createRadialGradient(
      targetW * 0.5, targetH * 0.5, targetW * 0.09,
      targetW * 0.5, targetH * 0.5, targetW * 0.55
    );
    silkGlow.addColorStop(0, 'rgba(249, 243, 231, 0.34)');
    silkGlow.addColorStop(0.65, 'rgba(244, 236, 219, 0.14)');
    silkGlow.addColorStop(1, 'rgba(186, 168, 136, 0.12)');
    ctx.fillStyle = silkGlow;
    ctx.fillRect(0, 0, targetW, targetH);
  }

  function loadImageFromAssetMap(assetMap, key, onLoaded) {
    var resolved = resolveAssetSource(assetMap ? assetMap[key] : null);
    if (!resolved) return false;
    if (resolved.type === 'element') {
      onLoaded(resolved.el);
      return true;
    }
    if (typeof Image === 'undefined') return false;
    var img = new Image();
    img.onload = function () { onLoaded(img); };
    img.src = resolved.src;
    return true;
  }

  // =========================================================================
  // Live Looping "GIF-Style" Demo Preview Player (480x360)
  // =========================================================================

  function createDemoPlayer(canvasEl, assetMap, options) {
    if (!canvasEl) {
      return {
        setCunfa: function () {},
        setPaused: function () {},
        isPaused: function () { return true; },
        renderAtPhase: function () {},
        dispose: function () {}
      };
    }

    var opts = options || {};
    canvasEl.width = DEMO_PREVIEW_WIDTH;
    canvasEl.height = DEMO_PREVIEW_HEIGHT;
    var displayCtx = canvasEl.getContext('2d');

    var inkCanvas = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    var inkCtx = inkCanvas.getContext('2d');

    var activeId = (typeof opts.cunfaId === 'string' && MASTER_DEMO_PATHS[opts.cunfaId])
      ? opts.cunfaId
      : 'juanyun';
    var paused = Boolean(opts.paused);
    var disposed = false;

    var bgImg = null;
    var bgReady = false;
    var juanyunOutline = null;
    var juanyunMask = null;
    var juanyunShade = null;

    var phaseMs = 0;
    var lastFrameTs = 0;
    var rafId = 0;

    // Incremental stroke simulation cursor
    var curIdx = -1;
    var curLocalProgress = 0;
    var curBrushState = null;
    var strokeSeq = 0;
    var tipLogical = null;

    function getActiveVisuals() {
      if (activeId === 'juanyun' && juanyunOutline && juanyunMask) {
        return {
          outlineSource: juanyunOutline,
          maskSource: juanyunMask,
          shadeSource: juanyunShade
        };
      }
      var proc = buildProceduralRockShape(activeId);
      return {
        outlineSource: proc.outlineCanvas,
        maskSource: proc.maskCanvas,
        shadeSource: proc.shadeCanvas
      };
    }

    function applyPreviewMaskClip() {
      var vis = getActiveVisuals();
      if (!inkCtx || !vis.maskSource) return;
      inkCtx.save();
      inkCtx.globalCompositeOperation = 'destination-in';
      inkCtx.imageSmoothingEnabled = false;
      inkCtx.drawImage(vis.maskSource, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      inkCtx.restore();
    }

    function resetInkCycle() {
      if (inkCtx) {
        inkCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      }
      curIdx = -1;
      curLocalProgress = 0;
      curBrushState = null;
      strokeSeq = 0;
      tipLogical = null;
    }

    function advanceStrokesTo(drawNorm) {
      var paths = MASTER_DEMO_PATHS[activeId] || MASTER_DEMO_PATHS.juanyun;
      var totalPaths = paths.length;
      if (totalPaths === 0 || !inkCtx) return;

      var norm = clamp(drawNorm, 0, 1);
      var scaled = norm * totalPaths;
      var targetIdx = Math.min(totalPaths - 1, Math.floor(scaled));

      if (norm <= 0.001) {
        resetInkCycle();
        var pStart = samplePolylineWithTangent(paths[0], 0);
        tipLogical = pStart;
        return;
      }

      while (curIdx < targetIdx) {
        if (curIdx >= 0 && curIdx < totalPaths && curBrushState) {
          var prevPath = paths[curIdx];
          var finishSteps = Math.max(4, Math.ceil((1 - curLocalProgress) * 8));
          for (var k = 1; k <= finishSteps; k++) {
            var fp = curLocalProgress + ((1 - curLocalProgress) * k) / finishSteps;
            var fPt = samplePolylineWithTangent(prevPath, fp);
            applyBrushContinue(inkCtx, curBrushState, fPt.x, fPt.y);
          }
          applyBrushEnd(inkCtx, curBrushState);
        }
        curIdx += 1;
        curLocalProgress = 0;
        var nextPath = paths[curIdx];
        strokeSeq += 1;
        curBrushState = createBrushState(activeId, nextPath[0][0], nextPath[0][1], strokeSeq);
        applyBrushInitial(inkCtx, curBrushState, nextPath[0][0], nextPath[0][1]);
        tipLogical = samplePolylineWithTangent(nextPath, 0);
      }

      if (curIdx >= 0 && curIdx < totalPaths && curBrushState) {
        var localTarget = norm >= 1 ? 1 : clamp(scaled - curIdx, 0, 1);
        var activePath = paths[curIdx];
        if (localTarget > curLocalProgress) {
          var subSteps = Math.max(1, Math.ceil((localTarget - curLocalProgress) * 8));
          for (var m = 1; m <= subSteps; m++) {
            var lp = curLocalProgress + ((localTarget - curLocalProgress) * m) / subSteps;
            var lPt = samplePolylineWithTangent(activePath, lp);
            applyBrushContinue(inkCtx, curBrushState, lPt.x, lPt.y);
            tipLogical = lPt;
          }
          curLocalProgress = localTarget;
        } else {
          tipLogical = samplePolylineWithTangent(activePath, localTarget);
        }
        if (norm >= 1) {
          applyBrushEnd(inkCtx, curBrushState);
          curBrushState = null;
          tipLogical = null;
        }
      }
      applyPreviewMaskClip();
    }

    function renderComposite(inkAlpha, drawProgress) {
      if (disposed || !displayCtx) return;
      var w = DEMO_PREVIEW_WIDTH;
      var h = DEMO_PREVIEW_HEIGHT;
      var sx = w / LOGICAL_WIDTH;
      var sy = h / LOGICAL_HEIGHT;
      var vis = getActiveVisuals();

      displayCtx.save();
      displayCtx.setTransform(1, 0, 0, 1, 0, 0);
      displayCtx.clearRect(0, 0, w, h);

      drawSilkBackdrop(displayCtx, w, h, bgImg, bgReady);

      if (vis.shadeSource) {
        displayCtx.drawImage(vis.shadeSource, 0, 0, w, h);
      }

      if (inkAlpha > 0.01) {
        displayCtx.save();
        displayCtx.globalAlpha = clamp(inkAlpha, 0, 1);
        displayCtx.globalCompositeOperation = 'multiply';
        displayCtx.drawImage(inkCanvas, 0, 0, w, h);
        displayCtx.restore();
      }

      if (vis.outlineSource) {
        displayCtx.drawImage(vis.outlineSource, 0, 0, w, h);
      }

      // Subtle vermilion moving brush-cursor ring (笔锋动势) during active stroke playback
      if (tipLogical && drawProgress > 0 && drawProgress < 1) {
        var bx = tipLogical.x * sx;
        var by = tipLogical.y * sy;
        var ang = tipLogical.angle || 0;

        displayCtx.save();
        displayCtx.translate(bx, by);

        // Soft glowing vermilion halo ring
        displayCtx.beginPath();
        displayCtx.arc(0, 0, 13, 0, Math.PI * 2);
        displayCtx.fillStyle = 'rgba(168, 50, 38, 0.16)';
        displayCtx.fill();

        displayCtx.beginPath();
        displayCtx.arc(0, 0, 8.5, 0, Math.PI * 2);
        displayCtx.strokeStyle = 'rgba(168, 50, 38, 0.90)';
        displayCtx.lineWidth = 2.0;
        displayCtx.stroke();

        // Calligraphy nib direction arrow + core dot
        displayCtx.rotate(ang);
        displayCtx.fillStyle = '#a83226';
        displayCtx.beginPath();
        displayCtx.moveTo(12, 0);
        displayCtx.lineTo(4, -3.4);
        displayCtx.lineTo(4, 3.4);
        displayCtx.closePath();
        displayCtx.fill();

        displayCtx.fillStyle = '#fbf4e4';
        displayCtx.beginPath();
        displayCtx.arc(0, 0, 2.6, 0, Math.PI * 2);
        displayCtx.fill();

        displayCtx.restore();
      }

      // Subtle hairline cycle progress bar along the bottom edge
      displayCtx.fillStyle = 'rgba(74, 69, 60, 0.14)';
      displayCtx.fillRect(0, h - 3, w, 3);
      displayCtx.fillStyle = 'rgba(168, 50, 38, 0.72)';
      displayCtx.fillRect(0, h - 3, Math.round(w * clamp(drawProgress, 0, 1)), 3);

      displayCtx.restore();
    }

    function renderAtPhase(targetPhaseMs) {
      var p = ((targetPhaseMs % PREVIEW_CYCLE_MS) + PREVIEW_CYCLE_MS) % PREVIEW_CYCLE_MS;
      if (p < phaseMs) {
        resetInkCycle();
      }
      phaseMs = p;

      var drawProgress = 1;
      var inkAlpha = 1;
      if (p <= PREVIEW_DRAW_MS) {
        drawProgress = p / PREVIEW_DRAW_MS;
        advanceStrokesTo(drawProgress);
      } else if (p <= PREVIEW_DRAW_MS + PREVIEW_HOLD_MS) {
        drawProgress = 1;
        advanceStrokesTo(1);
      } else {
        drawProgress = 1;
        advanceStrokesTo(1);
        inkAlpha = 1 - (p - PREVIEW_DRAW_MS - PREVIEW_HOLD_MS) / PREVIEW_FADE_MS;
      }
      renderComposite(inkAlpha, drawProgress);
    }

    function tick(now) {
      if (disposed || paused) {
        rafId = 0;
        return;
      }
      var ts = typeof now === 'number' ? now : Date.now();
      if (!lastFrameTs) {
        lastFrameTs = ts;
      }
      var dt = Math.min(80, Math.max(0, ts - lastFrameTs));
      lastFrameTs = ts;
      renderAtPhase(phaseMs + dt);
      if (!disposed && !paused && typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(tick);
      }
    }

    function startLoop() {
      if (disposed || paused || rafId) return;
      lastFrameTs = 0;
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      rafId = 0;
      lastFrameTs = 0;
    }

    // Load optional authentic assets asynchronously (falls back immediately to procedural)
    loadImageFromAssetMap(assetMap, 'bg_silk_paper', function (img) {
      if (disposed) return;
      bgImg = img;
      bgReady = true;
      renderAtPhase(phaseMs);
    });
    loadImageFromAssetMap(assetMap, 'cunfa_rock_outline', function (img) {
      if (disposed) return;
      juanyunOutline = img;
      if (activeId === 'juanyun') renderAtPhase(phaseMs);
    });
    loadImageFromAssetMap(assetMap, 'cunfa_rock_mask', function (img) {
      if (disposed) return;
      var mCan = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
      var mCtx = mCan.getContext('2d');
      if (mCtx) {
        mCtx.imageSmoothingEnabled = false;
        mCtx.drawImage(img, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      }
      juanyunMask = mCan;
      juanyunShade = buildStoneShadeCanvas(mCan);
      if (activeId === 'juanyun') {
        var curP = phaseMs;
        resetInkCycle();
        renderAtPhase(curP);
      }
    });

    // Draw initial crisp starting frame (~680ms into first strokes so preview is immediately instructive!)
    renderAtPhase(typeof opts.initialPhaseMs === 'number' ? opts.initialPhaseMs : 680);
    if (!paused) {
      startLoop();
    }

    return {
      setCunfa: function (cunfaId) {
        if (disposed) return;
        var nextId = MASTER_DEMO_PATHS[cunfaId] ? cunfaId : 'juanyun';
        activeId = nextId;
        resetInkCycle();
        renderAtPhase(560);
      },
      setPaused: function (nextPaused) {
        if (disposed) return;
        var flag = Boolean(nextPaused);
        if (flag === paused) return;
        paused = flag;
        if (paused) {
          stopLoop();
        } else {
          startLoop();
        }
      },
      isPaused: function () {
        return paused;
      },
      renderAtPhase: function (ms) {
        if (disposed) return;
        renderAtPhase(ms);
      },
      getActiveCunfaId: function () {
        return activeId;
      },
      dispose: function () {
        if (disposed) return;
        disposed = true;
        stopLoop();
        inkCtx = null;
        displayCtx = null;
      }
    };
  }

  // =========================================================================
  // CunfaStudio Class
  // =========================================================================

  function CunfaStudio(mountEl, assetMap, cunfaList, callbacks) {
    this._mountEl = mountEl || null;
    this._assetMap = assetMap || {};
    this._callbacks = callbacks || {};
    this._disposed = false;
    this._visible = true;

    var normalized = normalizeCunfaList(cunfaList);
    this._cunfaList = normalized.list;
    this._cunfaById = normalized.byId;
    this._activeId = (this._cunfaList[0] && this._cunfaList[0].id) || 'juanyun';
    this._strokeCount = 0;
    this._strokeSeq = 0;
    this._rockBuffers = {};

    // Offscreen logical-resolution canvases (1024x768)
    this._inkCanvas = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this._inkCtx = this._inkCanvas.getContext('2d');
    this._maskCanvas = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this._maskCtx = this._maskCanvas.getContext('2d');
    this._outlineCanvas = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this._outlineCtx = this._outlineCanvas.getContext('2d');
    this._stoneShadeCanvas = createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this._stoneShadeCtx = this._stoneShadeCanvas.getContext('2d');

    this._bgImg = null;
    this._juanyunOutlineImg = null;
    this._juanyunMaskImg = null;
    this._bgReady = false;
    this._juanyunOutlineReady = false;
    this._juanyunMaskReady = false;
    this._maskReady = false;

    this._readyResolved = false;
    this._readyResolveFn = null;
    var self = this;
    this._readyPromise = new Promise(function (resolve) {
      self._readyResolveFn = resolve;
    });

    this._activePointerId = null;
    this._strokeState = null;
    this._demoToken = 0;
    this._demoCancelFn = null;
    this._demoPlayer = null;
    this._demoPreviewPausedByUser = false;
    this._handledEvents = typeof WeakSet === 'function' ? new WeakSet() : null;
    this._lastHandledEvent = null;

    this._buildDom();
    this._bindEvents();
    this._syncRockVisuals();
    this._loadAssets();
    this._renderDisplay();
  }

  CunfaStudio.prototype._buildDom = function () {
    this._rootEl = document.createElement('div');
    this._rootEl.className = 'cunfa-studio-root';
    this._rootEl.style.position = 'relative';
    this._rootEl.style.width = '100%';
    this._rootEl.style.height = '100%';
    this._rootEl.style.display = 'flex';
    this._rootEl.style.alignItems = 'center';
    this._rootEl.style.justifyContent = 'center';
    this._rootEl.style.overflow = 'hidden';
    this._rootEl.style.userSelect = 'none';
    this._rootEl.style.webkitUserSelect = 'none';
    this._rootEl.style.touchAction = 'none';
    this._rootEl.setAttribute('data-visible', 'true');

    this._displayCanvas = document.createElement('canvas');
    this._displayCanvas.className = 'cunfa-studio-canvas';
    this._displayCanvas.width = LOGICAL_WIDTH;
    this._displayCanvas.height = LOGICAL_HEIGHT;
    this._displayCanvas.style.display = 'block';
    this._displayCanvas.style.touchAction = 'none';
    this._displayCanvas.style.cursor = 'crosshair';
    this._displayCanvas.style.borderRadius = '8px';
    this._displayCtx = this._displayCanvas.getContext('2d');

    this._rootEl.appendChild(this._displayCanvas);
    if (this._mountEl) {
      this._mountEl.innerHTML = '';
      this._mountEl.appendChild(this._rootEl);
    }
    this._resize();
  };

  CunfaStudio.prototype._resize = function () {
    if (this._disposed || !this._displayCanvas) return;
    var container = this._rootEl && this._rootEl.parentElement ? this._rootEl.parentElement : this._rootEl;
    var availW = container ? container.clientWidth : 0;
    var availH = container ? container.clientHeight : 0;
    if (availW <= 0) availW = LOGICAL_WIDTH;
    if (availH <= 0) availH = LOGICAL_HEIGHT;

    var scale = Math.min(availW / LOGICAL_WIDTH, availH / LOGICAL_HEIGHT);
    var cssW = Math.max(160, Math.floor(LOGICAL_WIDTH * scale));
    var cssH = Math.max(120, Math.floor(LOGICAL_HEIGHT * scale));
    var dpr = clamp(global.devicePixelRatio || 1, 1, 2);

    this._displayCanvas.style.width = cssW + 'px';
    this._displayCanvas.style.height = cssH + 'px';

    var targetW = Math.max(LOGICAL_WIDTH, Math.round(cssW * dpr));
    var targetH = Math.max(LOGICAL_HEIGHT, Math.round(cssH * dpr));
    if (this._displayCanvas.width !== targetW || this._displayCanvas.height !== targetH) {
      this._displayCanvas.width = targetW;
      this._displayCanvas.height = targetH;
    }
    this._renderDisplay();
  };

  CunfaStudio.prototype._loadAssets = function () {
    var self = this;
    var pending = 0;

    function checkDone() {
      if (pending > 0 || self._disposed || self._readyResolved) return;
      self._readyResolved = true;
      if (self._readyResolveFn) self._readyResolveFn();
      if (typeof self._callbacks.onReady === 'function') {
        try {
          self._callbacks.onReady();
        } catch (_) {}
      }
    }

    function loadImg(assetKey, onSuccess) {
      var resolved = resolveAssetSource(self._assetMap[assetKey]);
      if (!resolved) return;
      if (resolved.type === 'element') {
        onSuccess(resolved.el);
        return;
      }
      if (typeof Image === 'undefined') return;
      pending += 1;
      var settled = false;
      var img = new Image();
      function settle(ok) {
        if (settled) return;
        settled = true;
        if (!self._disposed && ok) {
          onSuccess(img);
        }
        pending = Math.max(0, pending - 1);
        checkDone();
      }
      img.onload = function () { settle(true); };
      img.onerror = function () { settle(false); };
      img.src = resolved.src;
    }

    loadImg('bg_silk_paper', function (img) {
      self._bgImg = img;
      self._bgReady = true;
      self._renderDisplay();
    });

    loadImg('cunfa_rock_outline', function (img) {
      self._juanyunOutlineImg = img;
      self._juanyunOutlineReady = true;
      if (self.getRockShapeId() === 'juanyun') {
        self._syncRockVisuals();
        self._renderDisplay();
      }
    });

    loadImg('cunfa_rock_mask', function (img) {
      self._juanyunMaskImg = img;
      self._juanyunMaskReady = true;
      if (self.getRockShapeId() === 'juanyun') {
        self._syncRockVisuals();
        self._applyMaskClip();
        self._renderDisplay();
      }
    });

    if (pending === 0) {
      checkDone();
    }
  };

  CunfaStudio.prototype.getRockShapeId = function (cunfaId) {
    var item = (typeof cunfaId === 'string' && this._cunfaById[cunfaId])
      ? this._cunfaById[cunfaId]
      : this.getActiveCunfa();
    if (item && item.rockShapeId) return item.rockShapeId;
    if (item && item.id) return item.id;
    return 'juanyun';
  };

  CunfaStudio.prototype._syncRockVisuals = function () {
    var shapeId = this.getRockShapeId();
    if (!this._maskCtx || !this._outlineCtx) return;

    if (shapeId === 'juanyun' && this._juanyunMaskReady && this._juanyunMaskImg &&
        this._juanyunOutlineReady && this._juanyunOutlineImg) {
      this._maskCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      this._maskCtx.imageSmoothingEnabled = false;
      this._maskCtx.drawImage(this._juanyunMaskImg, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      this._outlineCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      this._outlineCtx.drawImage(this._juanyunOutlineImg, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      this._maskReady = true;
    } else {
      var proc = buildProceduralRockShape(shapeId);
      this._maskCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      this._maskCtx.imageSmoothingEnabled = false;
      this._maskCtx.drawImage(proc.maskCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      this._outlineCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      this._outlineCtx.drawImage(proc.outlineCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      this._maskReady = true;
    }
    this._buildStoneShade();
  };

  CunfaStudio.prototype._buildStoneShade = function () {
    var ctx = this._stoneShadeCtx;
    if (!ctx) return;
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    var grad = ctx.createLinearGradient(280, 120, 760, 620);
    grad.addColorStop(0, 'rgba(255, 251, 242, 0.24)');
    grad.addColorStop(0.55, 'rgba(224, 212, 188, 0.08)');
    grad.addColorStop(1, 'rgba(92, 82, 68, 0.14)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    if (this._maskReady) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this._maskCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.restore();
    }
  };

  CunfaStudio.prototype._applyMaskClip = function () {
    if (!this._inkCtx || !this._maskReady) return;
    this._inkCtx.save();
    this._inkCtx.globalCompositeOperation = 'destination-in';
    this._inkCtx.imageSmoothingEnabled = false;
    this._inkCtx.drawImage(this._maskCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this._inkCtx.restore();
  };

  CunfaStudio.prototype._renderDisplay = function () {
    if (this._disposed || !this._displayCtx || !this._displayCanvas) return;
    var ctx = this._displayCtx;
    var cw = this._displayCanvas.width;
    var ch = this._displayCanvas.height;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.setTransform(cw / LOGICAL_WIDTH, 0, 0, ch / LOGICAL_HEIGHT, 0, 0);

    drawSilkBackdrop(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, this._bgImg, this._bgReady);

    if (this._maskReady) {
      ctx.drawImage(this._stoneShadeCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(this._inkCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.restore();

    ctx.drawImage(this._outlineCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.restore();
  };

  CunfaStudio.prototype._mapPointerToLogical = function (clientX, clientY) {
    if (!this._displayCanvas) return { x: 0, y: 0 };
    var rect = this._displayCanvas.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return { x: LOGICAL_WIDTH * 0.5, y: LOGICAL_HEIGHT * 0.5 };
    }
    return {
      x: (clientX - rect.left) * (LOGICAL_WIDTH / rect.width),
      y: (clientY - rect.top) * (LOGICAL_HEIGHT / rect.height)
    };
  };

  CunfaStudio.prototype._markEventHandled = function (ev) {
    if (!ev) return false;
    if (this._handledEvents) {
      if (this._handledEvents.has(ev)) return true;
      this._handledEvents.add(ev);
      return false;
    }
    if (this._lastHandledEvent === ev) return true;
    this._lastHandledEvent = ev;
    return false;
  };

  CunfaStudio.prototype._bindEvents = function () {
    var self = this;
    var canvas = this._displayCanvas;
    if (!canvas) return;

    this._onPointerDown = function (ev) {
      if (self._disposed || !self._visible) return;
      if (ev.pointerType === 'mouse' && typeof ev.button === 'number' && ev.button !== 0) return;
      if (self._activePointerId !== null) return;
      if (ev.cancelable) ev.preventDefault();

      self._cancelDemo();

      self._activePointerId = ev.pointerId;
      try {
        if (typeof canvas.setPointerCapture === 'function') {
          canvas.setPointerCapture(ev.pointerId);
        }
      } catch (_) {}

      var pt = self._mapPointerToLogical(ev.clientX, ev.clientY);
      self._beginStroke(pt.x, pt.y, true);
      playBrushSound(self._activeId);
    };

    this._onPointerMove = function (ev) {
      if (self._disposed || !self._visible) return;
      if (self._activePointerId === null || ev.pointerId !== self._activePointerId) return;
      if (self._markEventHandled(ev)) return;
      if (ev.cancelable) ev.preventDefault();

      var pt = self._mapPointerToLogical(ev.clientX, ev.clientY);
      self._continueStroke(pt.x, pt.y);
      playBrushSound(self._activeId);
    };

    this._onPointerUp = function (ev) {
      if (self._disposed) return;
      if (self._activePointerId === null || ev.pointerId !== self._activePointerId) return;
      if (self._markEventHandled(ev)) return;

      var pt = self._mapPointerToLogical(ev.clientX, ev.clientY);
      if (self._visible) {
        if (ev.type !== 'pointercancel') {
          self._continueStroke(pt.x, pt.y);
        }
        self._endStroke();
      }
      self._activePointerId = null;
      try {
        if (typeof canvas.releasePointerCapture === 'function') {
          canvas.releasePointerCapture(ev.pointerId);
        }
      } catch (_) {}
    };

    this._onContextMenu = function (ev) {
      if (ev && ev.cancelable) ev.preventDefault();
    };

    this._onResize = function () {
      self._resize();
    };

    canvas.addEventListener('pointerdown', this._onPointerDown);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerup', this._onPointerUp);
    canvas.addEventListener('pointercancel', this._onPointerUp);
    canvas.addEventListener('contextmenu', this._onContextMenu);

    global.addEventListener('pointermove', this._onPointerMove);
    global.addEventListener('pointerup', this._onPointerUp);
    global.addEventListener('pointercancel', this._onPointerUp);
    global.addEventListener('resize', this._onResize);

    if (typeof ResizeObserver === 'function' && this._mountEl) {
      this._resizeObserver = new ResizeObserver(function () {
        self._resize();
      });
      this._resizeObserver.observe(this._mountEl);
    }
  };

  CunfaStudio.prototype._beginStroke = function (x, y, countAsUserStroke, brushId) {
    this._strokeSeq += 1;
    var id = (typeof brushId === 'string' && this._cunfaById[brushId]) ? brushId : this._activeId;
    this._strokeState = createBrushState(id, x, y, this._strokeSeq);

    if (this._inkCtx) {
      applyBrushInitial(this._inkCtx, this._strokeState, x, y);
    }
    this._applyMaskClip();
    this._renderDisplay();

    if (countAsUserStroke) {
      this._incrementStrokeCount(id);
    }
  };

  CunfaStudio.prototype._continueStroke = function (x, y) {
    var st = this._strokeState;
    if (!st || !this._inkCtx) return;
    if (!applyBrushContinue(this._inkCtx, st, x, y)) return;
    this._applyMaskClip();
    this._renderDisplay();
  };

  CunfaStudio.prototype._endStroke = function () {
    var st = this._strokeState;
    if (!st || !this._inkCtx) {
      this._strokeState = null;
      return;
    }
    applyBrushEnd(this._inkCtx, st);
    this._applyMaskClip();
    this._renderDisplay();
    this._strokeState = null;
  };

  CunfaStudio.prototype._incrementStrokeCount = function (brushId) {
    this._strokeCount += 1;
    var emitId = (typeof brushId === 'string' && this._cunfaById[brushId]) ? brushId : this._activeId;
    if (!this._disposed && typeof this._callbacks.onStrokeChange === 'function') {
      try {
        this._callbacks.onStrokeChange(this._strokeCount, emitId);
      } catch (_) {}
    }
  };

  // =========================================================================
  // Master Demo Choreography
  // =========================================================================

  CunfaStudio.prototype._cancelDemo = function () {
    this._demoToken += 1;
    if (typeof this._demoCancelFn === 'function') {
      var fn = this._demoCancelFn;
      this._demoCancelFn = null;
      fn();
    }
  };

  CunfaStudio.prototype._waitForMaskOrTimeout = function (timeoutMs) {
    if (this._maskReady || this._readyResolved) {
      return Promise.resolve();
    }
    var self = this;
    return new Promise(function (resolve) {
      var settled = false;
      function done() {
        if (settled) return;
        settled = true;
        resolve();
      }
      var timer = setTimeout(done, typeof timeoutMs === 'number' ? timeoutMs : ASSET_WAIT_TIMEOUT_MS);
      self._readyPromise.then(function () {
        clearTimeout(timer);
        done();
      });
    });
  };

  CunfaStudio.prototype._runDemoInstant = function (paths, targetId) {
    for (var i = 0; i < paths.length; i++) {
      var pts = paths[i];
      if (!pts || pts.length === 0) continue;
      this._beginStroke(pts[0][0], pts[0][1], true, targetId);
      var steps = Math.max(8, (pts.length - 1) * 8);
      for (var s = 1; s <= steps; s++) {
        var sample = samplePolylineAt(pts, s / steps);
        this._continueStroke(sample.x, sample.y);
      }
      this._endStroke();
    }
  };

  CunfaStudio.prototype.playMasterDemo = function (cunfaId, options) {
    if (this._disposed) return Promise.resolve();
    var self = this;

    if (typeof cunfaId === 'string' && this._cunfaById[cunfaId]) {
      this.selectCunfa(cunfaId);
    }
    var targetId = this._activeId;
    var paths = MASTER_DEMO_PATHS[targetId] || MASTER_DEMO_PATHS.juanyun;
    var instant = Boolean(options && options.instant);

    this.clear();
    var token = ++this._demoToken;

    return this._waitForMaskOrTimeout(ASSET_WAIT_TIMEOUT_MS).then(function () {
      if (self._disposed || token !== self._demoToken) {
        return;
      }

      if (instant) {
        self._runDemoInstant(paths, targetId);
        return;
      }

      return new Promise(function (resolve) {
        var finished = false;
        var rafId = 0;
        var watchdogId = 0;
        var totalPaths = paths.length;
        var startMs = (typeof performance !== 'undefined' && performance.now)
          ? performance.now()
          : Date.now();
        var currentIdx = -1;
        var currentProgress = 0;

        function cleanup(cancelled) {
          if (finished) return;
          finished = true;
          if (rafId && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafId);
          }
          if (watchdogId) {
            clearTimeout(watchdogId);
          }
          if (self._demoCancelFn === cancelHandler) {
            self._demoCancelFn = null;
          }
          if (!cancelled && !self._disposed) {
            self._applyMaskClip();
            self._renderDisplay();
          }
          resolve();
        }

        function cancelHandler() {
          cleanup(true);
        }
        self._demoCancelFn = cancelHandler;

        function advanceTo(globalProgress) {
          var scaled = clamp(globalProgress, 0, 1) * totalPaths;
          var targetIdx = Math.min(totalPaths - 1, Math.floor(scaled));

          while (currentIdx < targetIdx) {
            if (finished || self._disposed || token !== self._demoToken) return;
            if (currentIdx >= 0 && currentIdx < totalPaths) {
              var prevPath = paths[currentIdx];
              var finishSteps = Math.max(4, Math.ceil((1 - currentProgress) * 8));
              for (var k = 1; k <= finishSteps; k++) {
                var fp = currentProgress + ((1 - currentProgress) * k) / finishSteps;
                var fPt = samplePolylineAt(prevPath, fp);
                self._continueStroke(fPt.x, fPt.y);
              }
              self._endStroke();
            }
            if (finished || self._disposed || token !== self._demoToken) return;
            currentIdx += 1;
            currentProgress = 0;
            var nextPath = paths[currentIdx];
            self._beginStroke(nextPath[0][0], nextPath[0][1], true, targetId);
            playBrushSound(targetId);
          }

          if (currentIdx >= 0 && currentIdx < totalPaths) {
            var localTarget = globalProgress >= 1 ? 1 : clamp(scaled - currentIdx, 0, 1);
            var activePath = paths[currentIdx];
            if (localTarget > currentProgress) {
              var subSteps = Math.max(1, Math.ceil((localTarget - currentProgress) * 8));
              for (var m = 1; m <= subSteps; m++) {
                var lp = currentProgress + ((localTarget - currentProgress) * m) / subSteps;
                var lPt = samplePolylineAt(activePath, lp);
                self._continueStroke(lPt.x, lPt.y);
              }
              currentProgress = localTarget;
              if (globalProgress < 1) playBrushSound(targetId);
            }
            if (globalProgress >= 1) {
              self._endStroke();
            }
          }
        }

        function tick() {
          if (rafId && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          if (watchdogId) {
            clearTimeout(watchdogId);
            watchdogId = 0;
          }
          if (finished || self._disposed || token !== self._demoToken) {
            cleanup(true);
            return;
          }
          var nowMs = (typeof performance !== 'undefined' && performance.now)
            ? performance.now()
            : Date.now();
          var progress = clamp((nowMs - startMs) / DEMO_DURATION_MS, 0, 1);
          advanceTo(progress);

          if (progress >= 1) {
            cleanup(false);
            return;
          }
          watchdogId = setTimeout(tick, 45);
          if (typeof requestAnimationFrame === 'function') {
            rafId = requestAnimationFrame(tick);
          }
        }

        tick();
      });
    });
  };

  // =========================================================================
  // Public API
  // =========================================================================

  CunfaStudio.prototype.attachDemoPreview = function (canvasEl) {
    if (this._disposed) return null;
    if (this._demoPlayer) {
      this._demoPlayer.dispose();
      this._demoPlayer = null;
    }
    if (!canvasEl) return null;
    this._demoPlayer = createDemoPlayer(canvasEl, this._assetMap, {
      cunfaId: this._activeId,
      paused: !this._visible || this._demoPreviewPausedByUser
    });
    return this._demoPlayer;
  };

  CunfaStudio.prototype.setDemoPreviewPaused = function (paused) {
    this._demoPreviewPausedByUser = Boolean(paused);
    if (this._demoPlayer) {
      this._demoPlayer.setPaused(!this._visible || this._demoPreviewPausedByUser);
    }
  };

  CunfaStudio.prototype.isDemoPreviewPaused = function () {
    return this._demoPlayer ? this._demoPlayer.isPaused() : true;
  };

  CunfaStudio.prototype.show = function () {
    if (this._disposed) return;
    this._visible = true;
    if (this._rootEl) {
      this._rootEl.style.display = 'flex';
      this._rootEl.setAttribute('data-visible', 'true');
      this._rootEl.removeAttribute('aria-hidden');
    }
    this._resize();
    this._renderDisplay();
    if (this._demoPlayer) {
      this._demoPlayer.setPaused(this._demoPreviewPausedByUser);
    }
  };

  CunfaStudio.prototype.hide = function () {
    if (this._disposed) return;
    this._visible = false;
    this._activePointerId = null;
    this._strokeState = null;
    this._cancelDemo();
    if (this._demoPlayer) {
      this._demoPlayer.setPaused(true);
    }
    if (this._rootEl) {
      this._rootEl.style.display = 'none';
      this._rootEl.setAttribute('data-visible', 'false');
      this._rootEl.setAttribute('aria-hidden', 'true');
    }
  };

  CunfaStudio.prototype._saveCurrentRockBuffer = function () {
    if (!this._inkCanvas) return;
    var snap = this._rockBuffers[this._activeId];
    if (!snap) {
      snap = { canvas: createOffscreenCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT), strokeCount: 0 };
      this._rockBuffers[this._activeId] = snap;
    }
    var sCtx = snap.canvas.getContext('2d');
    if (sCtx) {
      sCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      sCtx.drawImage(this._inkCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
    snap.strokeCount = this._strokeCount;
  };

  CunfaStudio.prototype._loadRockBuffer = function (targetId) {
    if (!this._inkCtx) return;
    this._inkCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    var snap = this._rockBuffers[targetId];
    if (snap && snap.canvas) {
      this._inkCtx.drawImage(snap.canvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      this._strokeCount = snap.strokeCount || 0;
    } else {
      this._strokeCount = 0;
    }
  };

  CunfaStudio.prototype.selectCunfa = function (cunfaId) {
    if (this._disposed) return;
    var item = this._cunfaById[cunfaId];
    if (!item) return;
    this._cancelDemo();
    this._activePointerId = null;
    if (this._strokeState) {
      this._endStroke();
    }

    var changed = item.id !== this._activeId;
    if (changed) {
      this._saveCurrentRockBuffer();
      this._activeId = item.id;
      this._loadRockBuffer(item.id);
      this._syncRockVisuals();
      this._applyMaskClip();
      this._renderDisplay();
      if (this._demoPlayer) {
        this._demoPlayer.setCunfa(item.id);
      }
    }

    if (typeof this._callbacks.onSelectCunfa === 'function') {
      try {
        this._callbacks.onSelectCunfa(item);
      } catch (_) {}
    }
  };

  CunfaStudio.prototype.clear = function () {
    if (this._disposed) return;
    this._cancelDemo();
    this._activePointerId = null;
    this._strokeState = null;
    if (this._inkCtx) {
      this._inkCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
    if (this._rockBuffers[this._activeId]) {
      var snapCtx = this._rockBuffers[this._activeId].canvas.getContext('2d');
      if (snapCtx) snapCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      this._rockBuffers[this._activeId].strokeCount = 0;
    }
    this._strokeCount = 0;
    this._renderDisplay();
    if (typeof this._callbacks.onStrokeChange === 'function') {
      try {
        this._callbacks.onStrokeChange(0, this._activeId);
      } catch (_) {}
    }
  };

  CunfaStudio.prototype.exportTextureDataUrl = function () {
    if (this._disposed || !this._inkCanvas) return '';
    this._applyMaskClip();
    try {
      return this._inkCanvas.toDataURL('image/png');
    } catch (_) {
      return '';
    }
  };

  CunfaStudio.prototype.getActiveRockMaskDataUrl = function () {
    if (this._disposed || !this._maskCanvas) return '';
    try {
      return this._maskCanvas.toDataURL('image/png');
    } catch (_) {
      return '';
    }
  };

  CunfaStudio.prototype.getActiveRockOutlineDataUrl = function () {
    if (this._disposed || !this._outlineCanvas) return '';
    try {
      return this._outlineCanvas.toDataURL('image/png');
    } catch (_) {
      return '';
    }
  };

  CunfaStudio.prototype.getStrokeCount = function () {
    return this._strokeCount;
  };

  CunfaStudio.prototype.getActiveCunfa = function () {
    return this._cunfaById[this._activeId] || this._cunfaList[0] || null;
  };

  CunfaStudio.prototype.getStrokeDiagramSvg = function (cunfaId) {
    var key = typeof cunfaId === 'string' && STROKE_DIAGRAMS[cunfaId]
      ? cunfaId
      : (STROKE_DIAGRAMS[this._activeId] ? this._activeId : 'juanyun');
    return STROKE_DIAGRAMS[key];
  };

  CunfaStudio.prototype.whenReady = function () {
    return this._readyPromise;
  };

  CunfaStudio.prototype.dispose = function () {
    if (this._disposed) return;
    this._disposed = true;
    this._cancelDemo();
    this._activePointerId = null;
    this._strokeState = null;

    if (this._demoPlayer) {
      this._demoPlayer.dispose();
      this._demoPlayer = null;
    }

    if (this._displayCanvas) {
      this._displayCanvas.removeEventListener('pointerdown', this._onPointerDown);
      this._displayCanvas.removeEventListener('pointermove', this._onPointerMove);
      this._displayCanvas.removeEventListener('pointerup', this._onPointerUp);
      this._displayCanvas.removeEventListener('pointercancel', this._onPointerUp);
      this._displayCanvas.removeEventListener('contextmenu', this._onContextMenu);
    }
    global.removeEventListener('pointermove', this._onPointerMove);
    global.removeEventListener('pointerup', this._onPointerUp);
    global.removeEventListener('pointercancel', this._onPointerUp);
    global.removeEventListener('resize', this._onResize);

    if (this._resizeObserver) {
      try {
        this._resizeObserver.disconnect();
      } catch (_) {}
      this._resizeObserver = null;
    }

    if (this._mountEl && this._rootEl && this._rootEl.parentElement === this._mountEl) {
      this._mountEl.removeChild(this._rootEl);
    }

    this._displayCanvas = null;
    this._displayCtx = null;
    this._inkCanvas = null;
    this._inkCtx = null;
    this._maskCanvas = null;
    this._maskCtx = null;
    this._outlineCanvas = null;
    this._outlineCtx = null;
    this._stoneShadeCanvas = null;
    this._stoneShadeCtx = null;
    this._rockBuffers = {};
    this._rootEl = null;

    if (!this._readyResolved && this._readyResolveFn) {
      this._readyResolved = true;
      this._readyResolveFn();
    }
  };

  CunfaStudio.getStrokeDiagramSvg = function (cunfaId) {
    return STROKE_DIAGRAMS[cunfaId] || STROKE_DIAGRAMS.juanyun;
  };

  CunfaStudio.createDemoPlayer = createDemoPlayer;

  global.CunfaStudio = CunfaStudio;
})(typeof window !== 'undefined' ? window : globalThis);

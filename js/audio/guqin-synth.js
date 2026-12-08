(function (global) {
  'use strict';

  var PENTATONIC = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
  var MASTER_GAIN = 0.18;
  var BRUSH_COOLDOWN_MS = 75;

  var SEAL_INTERVALS = [
    [0, 3], // 可行: C4 -> G4
    [2, 5], // 可望: E4 -> C5
    [3, 6], // 可游: G4 -> D5
    [4, 7]  // 可居: A4 -> E5
  ];

  var ERA_CHORDS = [
    [0, 2, 4],    // 0 魏晋: 清逸空灵
    [0, 3, 5, 7], // 1 隋唐: 青绿富丽
    [0, 3, 4, 6], // 2 北宋: 全景雄浑
    [2, 4, 7],    // 3 南宋: 边角诗意
    [1, 3, 5],    // 4 元代: 文人淡远
    [0, 2, 3, 5]  // 5 明清: 笔墨法度
  ];

  var BRUSH_PROFILES = {
    juanyun: { freq: 1150, q: 1.4, dur: 0.065, gain: 0.22 },
    yudian:  { freq: 1950, q: 2.2, dur: 0.032, gain: 0.26 },
    pima:    { freq: 1350, q: 1.2, dur: 0.055, gain: 0.20 },
    fupi:    { freq: 2300, q: 1.8, dur: 0.038, gain: 0.28 },
    zhedai:  { freq: 1650, q: 1.6, dur: 0.045, gain: 0.23 },
    midian:  { freq: 950,  q: 1.1, dur: 0.050, gain: 0.21 }
  };
  var DEFAULT_BRUSH = { freq: 1450, q: 1.4, dur: 0.048, gain: 0.22 };

  var ctx = null;
  var masterGain = null;
  var noiseBuffer = null;
  var muted = false;
  var ambienceEnabled = false;
  var ambienceNodes = null;
  var lastBrushTime = 0;

  function getAudioContextCtor() {
    if (!global) return null;
    return global.AudioContext || global.webkitAudioContext || null;
  }

  function wrapIndex(value, length) {
    if (typeof value !== 'number' || !isFinite(value)) return 0;
    var n = Math.floor(value);
    var rem = n % length;
    return rem < 0 ? rem + length : rem;
  }

  function buildNoiseBuffer(audioCtx) {
    var length = Math.max(1, Math.floor(audioCtx.sampleRate * 2));
    var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    // Soft pink-tinted noise to avoid harsh digital hiss
    var b0 = 0;
    var b1 = 0;
    var b2 = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.14) * 0.85));
    }
    return buffer;
  }

  function resumeIfSuspended() {
    if (!ctx || ctx.state !== 'suspended' || typeof ctx.resume !== 'function') return;
    try {
      var p = ctx.resume();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {});
      }
    } catch (_) {}
  }

  function safeDisconnect(node) {
    if (!node) return;
    try {
      if (typeof node.disconnect === 'function') {
        node.disconnect();
      }
    } catch (_) {}
  }

  function safeStop(node, when) {
    if (!node || typeof node.stop !== 'function') return;
    try {
      if (typeof when === 'number') {
        node.stop(when);
      } else {
        node.stop();
      }
    } catch (_) {}
  }

  function schedulePluck(freq, startOffsetSec, peakGain, decaySec) {
    if (!ctx || !masterGain || muted) return;
    if (!(freq > 0) || !(peakGain > 0)) return;

    try {
      var now = ctx.currentTime;
      var t0 = now + Math.max(0, startOffsetSec || 0);
      var dur = decaySec || 1.8;
      var tEnd = t0 + dur + 0.08;

      var voiceGain = ctx.createGain();
      var toneFilter = ctx.createBiquadFilter();
      var osc1 = ctx.createOscillator();
      var osc2 = ctx.createOscillator();
      var osc3 = ctx.createOscillator();
      var g2 = ctx.createGain();
      var g3 = ctx.createGain();
      var vibOsc = ctx.createOscillator();
      var vibGain = ctx.createGain();

      // Wooden guqin body resonance lowpass sweep
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.1, t0);
      toneFilter.frequency.setValueAtTime(Math.min(6000, freq * 5.2), t0);
      toneFilter.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 1.55), t0 + dur * 0.65);

      // Fundamental string with gentle yin-nao pitch glide
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq * 0.986, t0);
      osc1.frequency.exponentialRampToValueAtTime(freq, t0 + 0.065);

      // Subtle finger vibrato (yin-nao)
      vibOsc.type = 'sine';
      vibOsc.frequency.setValueAtTime(4.4, t0);
      vibGain.gain.setValueAtTime(0.001, t0);
      vibGain.gain.linearRampToValueAtTime(Math.min(2.4, freq * 0.0045), t0 + 0.18);
      vibOsc.connect(vibGain);
      vibGain.connect(osc1.frequency);

      // Soft 2nd and 3rd silk-string harmonics
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, t0);
      g2.gain.setValueAtTime(0.28, t0);
      g2.gain.exponentialRampToValueAtTime(0.001, t0 + dur * 0.45);

      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3, t0);
      g3.gain.setValueAtTime(0.09, t0);
      g3.gain.exponentialRampToValueAtTime(0.001, t0 + dur * 0.24);

      // Amplitude envelope
      voiceGain.gain.setValueAtTime(0.0001, t0);
      voiceGain.gain.linearRampToValueAtTime(peakGain, t0 + 0.01);
      voiceGain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

      osc1.connect(toneFilter);
      osc2.connect(g2);
      g2.connect(toneFilter);
      osc3.connect(g3);
      g3.connect(toneFilter);

      toneFilter.connect(voiceGain);
      voiceGain.connect(masterGain);

      osc1.onended = function () {
        safeDisconnect(osc1);
        safeDisconnect(osc2);
        safeDisconnect(osc3);
        safeDisconnect(vibOsc);
        safeDisconnect(vibGain);
        safeDisconnect(g2);
        safeDisconnect(g3);
        safeDisconnect(toneFilter);
        safeDisconnect(voiceGain);
      };

      osc1.start(t0);
      osc2.start(t0);
      osc3.start(t0);
      vibOsc.start(t0);

      osc1.stop(tEnd);
      osc2.stop(tEnd);
      osc3.stop(tEnd);
      vibOsc.stop(tEnd);
    } catch (_) {}
  }

  function stopAmbience() {
    if (!ambienceNodes) return;
    var nodes = ambienceNodes;
    ambienceNodes = null;
    try {
      safeStop(nodes.source);
      safeStop(nodes.lfo);
      safeDisconnect(nodes.lfo);
      safeDisconnect(nodes.lfoGain);
      safeDisconnect(nodes.source);
      safeDisconnect(nodes.lpFilter);
      safeDisconnect(nodes.bpFilter);
      safeDisconnect(nodes.gain);
    } catch (_) {}
  }

  function startAmbience() {
    if (!ctx || !masterGain || !noiseBuffer || muted || ambienceNodes) return;
    try {
      var now = ctx.currentTime;
      var source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      var lpFilter = ctx.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.setValueAtTime(520, now);
      lpFilter.Q.setValueAtTime(0.7, now);

      var bpFilter = ctx.createBiquadFilter();
      bpFilter.type = 'bandpass';
      bpFilter.frequency.setValueAtTime(760, now);
      bpFilter.Q.setValueAtTime(0.9, now);

      var lfo = ctx.createOscillator();
      var lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.14, now);
      lfoGain.gain.setValueAtTime(160, now);
      lfo.connect(lfoGain);
      lfoGain.connect(bpFilter.frequency);

      var amp = ctx.createGain();
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(0.075, now + 0.8);

      source.connect(lpFilter);
      lpFilter.connect(bpFilter);
      bpFilter.connect(amp);
      amp.connect(masterGain);

      source.start(now);
      lfo.start(now);

      ambienceNodes = {
        source: source,
        lpFilter: lpFilter,
        bpFilter: bpFilter,
        lfo: lfo,
        lfoGain: lfoGain,
        gain: amp
      };
    } catch (_) {
      ambienceNodes = null;
    }
  }

  function init() {
    try {
      if (!ctx) {
        var Ctor = getAudioContextCtor();
        if (!Ctor) return;
        ctx = new Ctor();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(muted ? 0 : MASTER_GAIN, ctx.currentTime);
        masterGain.connect(ctx.destination);
        noiseBuffer = buildNoiseBuffer(ctx);
      }
      resumeIfSuspended();
      if (ambienceEnabled && !muted && !ambienceNodes) {
        startAmbience();
      }
    } catch (_) {}
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    try {
      if (ctx && masterGain) {
        var now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(muted ? 0 : MASTER_GAIN, now, 0.025);
      }
      if (muted) {
        stopAmbience();
      } else if (ambienceEnabled && ctx && !ambienceNodes) {
        resumeIfSuspended();
        startAmbience();
      }
    } catch (_) {}
  }

  function isMuted() {
    return muted;
  }

  function playPluck(noteIdx, gain) {
    if (muted || !ctx || !masterGain) return;
    resumeIfSuspended();
    var idx = wrapIndex(noteIdx, PENTATONIC.length);
    var peak = (typeof gain === 'number' && isFinite(gain))
      ? Math.max(0, Math.min(1, gain))
      : 0.72;
    schedulePluck(PENTATONIC[idx], 0, peak, 1.85);
  }

  function playSealChord(stopIdx) {
    if (muted || !ctx || !masterGain) return;
    resumeIfSuspended();
    var pair = SEAL_INTERVALS[wrapIndex(stopIdx, SEAL_INTERVALS.length)];
    schedulePluck(PENTATONIC[pair[0]], 0, 0.58, 1.7);
    schedulePluck(PENTATONIC[pair[1]], 0.11, 0.65, 2.05);
  }

  function playEraShift(eraIdx) {
    if (muted || !ctx || !masterGain) return;
    resumeIfSuspended();
    var chord = ERA_CHORDS[wrapIndex(eraIdx, ERA_CHORDS.length)];
    for (var i = 0; i < chord.length; i++) {
      var noteIdx = chord[i];
      var offset = i * 0.08;
      schedulePluck(PENTATONIC[noteIdx], offset, 0.42, 2.1);
    }
  }

  function playBrushTick(cunfaId) {
    if (muted || !ctx || !masterGain || !noiseBuffer) return;
    var nowMs = Date.now();
    if (nowMs - lastBrushTime < BRUSH_COOLDOWN_MS) return;
    lastBrushTime = nowMs;

    resumeIfSuspended();
    try {
      var profile = (typeof cunfaId === 'string' && BRUSH_PROFILES[cunfaId])
        ? BRUSH_PROFILES[cunfaId]
        : DEFAULT_BRUSH;
      var t0 = ctx.currentTime;
      var jitter = 0.92 + Math.random() * 0.16;

      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      var filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(profile.freq * jitter, t0);
      filter.Q.setValueAtTime(profile.q, t0);

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(profile.gain, t0 + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0008, t0 + profile.dur);

      src.connect(filter);
      filter.connect(env);
      env.connect(masterGain);

      src.onended = function () {
        safeDisconnect(src);
        safeDisconnect(filter);
        safeDisconnect(env);
      };

      var offset = Math.random() * Math.max(0.1, noiseBuffer.duration - profile.dur - 0.05);
      src.start(t0, offset, profile.dur + 0.02);
    } catch (_) {}
  }

  function toggleAmbience(enabled) {
    ambienceEnabled = Boolean(enabled);
    if (!ambienceEnabled) {
      stopAmbience();
      return;
    }
    if (ctx && !muted && !ambienceNodes) {
      resumeIfSuspended();
      startAmbience();
    }
  }

  global.GuqinAudio = {
    init: init,
    setMuted: setMuted,
    isMuted: isMuted,
    playPluck: playPluck,
    playSealChord: playSealChord,
    playEraShift: playEraShift,
    playBrushTick: playBrushTick,
    toggleAmbience: toggleAmbience
  };
})(typeof window !== 'undefined' ? window : globalThis);

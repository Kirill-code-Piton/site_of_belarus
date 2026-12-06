/* ==========================================================================
   BELARUS UNIVERSE — Необязательные звуковые эффекты (Web Audio API)
   ========================================================================== */

(function (global) {
  'use strict';

  var audioCtx = null;

  function ensureContext() {
    var AudioContextClass = global.AudioContext || global.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playTone(freq, duration, type, volume) {
    var state = global.BelarusUniverse.State.getState();
    if (!state.settings.soundEnabled) return;

    var ctx = ensureContext();
    if (!ctx) return;

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume || 0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (duration || 0.16));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (duration || 0.16));
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Audio = {
    playClick: function () { playTone(520, 0.08, 'sine', 0.03); },
    playDiscover: function () {
      playTone(587.33, 0.14, 'triangle', 0.05);
      setTimeout(function () { playTone(880, 0.24, 'triangle', 0.04); }, 90);
    }
  };
})(window);

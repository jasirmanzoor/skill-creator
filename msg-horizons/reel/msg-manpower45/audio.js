/*
 * The 45 s manpower film ("What we have, and what we aspire")'s soundtrack, written in code and rendered offline (Web Audio, OfflineAudioContext) to a 16-bit WAV.
 * 120 BPM: plucks on the hook's words, the kick in as the crowd fills (3.5 s), a hit on every scene change and a
 * whoosh on every whip, a riser into the mark (37-39 s), the biggest hit and a bell as the logo lands. Seeded noise.
 */
(() => {
  const SR = 48000, LEN = 45, BEAT = 0.5;

  function seeded(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
  }

  function noiseBuffer(ctx, seconds, seed) {
    const buf = ctx.createBuffer(1, Math.ceil(SR * seconds), SR);
    const d = buf.getChannelData(0), r = seeded(seed);
    for (let i = 0; i < d.length; i++) d[i] = r();
    return buf;
  }

  function kick(ctx, out, t, big = 1) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(165, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.95 * big, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + 0.45);
    // the click of the beater
    const n = ctx.createBufferSource(), ng = ctx.createGain(), hp = ctx.createBiquadFilter();
    n.buffer = noiseBuffer(ctx, 0.02, 7 + Math.round(t * 100));
    hp.type = "highpass"; hp.frequency.value = 2500;
    ng.gain.setValueAtTime(0.22 * big, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.015);
    n.connect(hp).connect(ng).connect(out);
    n.start(t);
  }

  function hat(ctx, out, t) {
    const n = ctx.createBufferSource(), g = ctx.createGain(), hp = ctx.createBiquadFilter();
    n.buffer = noiseBuffer(ctx, 0.06, 99 + Math.round(t * 100));
    hp.type = "highpass"; hp.frequency.value = 7500;
    g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    n.connect(hp).connect(g).connect(out);
    n.start(t);
  }

  function hit(ctx, out, t, size = 1) {
    // a body: a low tom falling, and a burst of band-passed noise
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.25);
    og.gain.setValueAtTime(0.5 * size, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 * size);
    o.connect(og).connect(out); o.start(t); o.stop(t + 0.6 * size + 0.1);
    const n = ctx.createBufferSource(), ng = ctx.createGain(), bp = ctx.createBiquadFilter();
    n.buffer = noiseBuffer(ctx, 0.8, 300 + Math.round(t * 10));
    bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 0.7;
    ng.gain.setValueAtTime(0.42 * size, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.35 * size);
    n.connect(bp).connect(ng).connect(out); n.start(t);
  }

  function riser(ctx, out, t0, t1) {
    const n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    n.buffer = noiseBuffer(ctx, t1 - t0 + 0.1, 4242);
    f.type = "bandpass"; f.Q.value = 3;
    f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(7000, t1 - 0.02);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.32, t1 - 0.04); g.gain.linearRampToValueAtTime(0, t1);
    n.connect(f).connect(g).connect(out); n.start(t0); n.stop(t1);
    const o = ctx.createOscillator(), og = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(880, t1 - 0.02);
    lp.type = "lowpass"; lp.frequency.setValueAtTime(400, t0); lp.frequency.exponentialRampToValueAtTime(5000, t1);
    og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(0.12, t1 - 0.04); og.gain.linearRampToValueAtTime(0, t1);
    o.connect(lp).connect(og).connect(out); o.start(t0); o.stop(t1);
  }

  function bass(ctx, out, duck) {
    // one root per bar: A, F, C, G, A, F, (riser bar on E), A
    const cyc = [55, 43.65, 65.41, 49];
    const roots = [...Array(23)].map((_, b) => (b === 18 ? 41.2 : b >= 19 ? 55 : cyc[b % 4]));
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = "sawtooth";
    roots.forEach((f, b) => o.frequency.setValueAtTime(f, b * 2));
    lp.type = "lowpass"; lp.frequency.value = 320; lp.Q.value = 1.2;
    g.gain.value = 0.0;
    // the kick ducks the bass on every beat (sidechain pump)
    for (let i = 0; i < 90; i++) {
      const t = i * BEAT;
      g.gain.setValueAtTime(0.0, t);
      g.gain.linearRampToValueAtTime(0.16 * duck(t), t + 0.18);
      g.gain.setValueAtTime(0.16 * duck(t), t + BEAT - 0.01);
    }
    g.gain.setValueAtTime(0, LEN - 0.05);
    o.connect(lp).connect(g).connect(out);
    o.start(0); o.stop(LEN);
  }

  function bell(ctx, out, t) {
    [880, 1318.5, 1760].forEach((f, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12 / (k + 1), t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g).connect(out); o.start(t); o.stop(t + 1);
    });
  }


  function pluck(ctx, out, t, midi, level = 0.07) {
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = "triangle"; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    lp.type = "lowpass"; lp.frequency.value = 3200;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(lp).connect(g).connect(out); o.start(t); o.stop(t + 0.32);
  }

  function tick(ctx, out, t, level = 0.16) {
    // a mouse click: a short filtered noise tick and a tiny low knock
    const n = ctx.createBufferSource(), g = ctx.createGain(), bp = ctx.createBiquadFilter();
    n.buffer = noiseBuffer(ctx, 0.05, 700 + Math.round(t * 50));
    bp.type = "bandpass"; bp.frequency.value = 3000; bp.Q.value = 1.2;
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    n.connect(bp).connect(g).connect(out); n.start(t);
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.05);
    og.gain.setValueAtTime(level * 0.7, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(og).connect(out); o.start(t); o.stop(t + 0.08);
  }

  function sweep(ctx, out, t0, t1) {
    const n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    n.buffer = noiseBuffer(ctx, t1 - t0 + 0.1, 909);
    f.type = "bandpass"; f.Q.value = 1.5;
    f.frequency.setValueAtTime(5000, t0); f.frequency.exponentialRampToValueAtTime(250, t1);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t1);
    n.connect(f).connect(g).connect(out); n.start(t0); n.stop(t1 + 0.05);
  }

  function wav(buffer) {
    const ch = buffer.numberOfChannels, n = buffer.length, bytes = 44 + n * ch * 2;
    const v = new DataView(new ArrayBuffer(bytes));
    const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, "RIFF"); v.setUint32(4, bytes - 8, true); str(8, "WAVE"); str(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, SR, true);
    v.setUint32(28, SR * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
    str(36, "data"); v.setUint32(40, n * ch * 2, true);
    const data = [...Array(ch)].map((_, c) => buffer.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, data[c][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
    let bin = "";
    const u8 = new Uint8Array(v.buffer);
    for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  window.renderAudio = async () => {
    const ctx = new OfflineAudioContext(2, SR * LEN, SR);
    const master = ctx.createDynamicsCompressor();
    master.threshold.value = -10; master.ratio.value = 4; master.attack.value = 0.003; master.release.value = 0.12;
    const out = ctx.createGain(); out.gain.value = 0.55;
    out.connect(master).connect(ctx.destination);
    // the hook: a pluck on each word, hats only
    [0.15, 0.22, 0.29].forEach((t, i) => pluck(ctx, out, t, [69, 72, 76][i], 0.1));
    pluck(ctx, out, 1.25, 81, 0.1);
    for (let i = 0; i < 7; i++) hat(ctx, out, i * BEAT + BEAT / 2);
    // the kick comes in with the crowd; it drops out for the riser bar and lands with the mark
    for (let i = 7; i < 90; i++) { const t = i * BEAT; if (t >= 37 && t < 39) continue; kick(ctx, out, t, t >= 39.5 ? 0.75 : 1); }
    for (let i = 7; i < 89; i++) { const t = i * BEAT + BEAT / 2; if (t >= 37 && t < 39) continue; if (i % 4 !== 0) hat(ctx, out, t); }
    // the scene changes
    [3.5, 15, 18.75, 22.5, 26.25].forEach((t) => hit(ctx, out, t, 1));
    hit(ctx, out, 30, 1.3);
    hit(ctx, out, 9.5, 1.2);
    hit(ctx, out, 39.05, 1.7);
    // whooshes: the blue circle and every whip
    sweep(ctx, out, 8.95, 9.55);
    [15, 18.75, 22.5, 26.25, 30].forEach((t) => sweep(ctx, out, t - 0.28, t + 0.3));
    // the crowd's pop-in and the roll call, the brief's three lines, each task's title, the sites
    for (let k = 0; k < 8; k++) pluck(ctx, out, 3.75 + k * 0.25, [69, 72, 76, 79, 81, 84, 88, 93][k], 0.06);
    for (let k = 0; k < 4; k++) pluck(ctx, out, 6.6 + k * 0.4, [81, 84, 88, 93][k], 0.07);
    [10.3, 10.85, 11.4].forEach((t, i) => pluck(ctx, out, t, [76, 79, 84][i], 0.1));
    [15.3, 19.05, 22.8, 26.55].forEach((t, i) => pluck(ctx, out, t, [81, 79, 84, 88][i], 0.1));
    // the count to 1,000+, the role chips, the standards
    for (let k = 0; k < 10; k++) tick(ctx, out, 15.3 + 1.5 * (1 - Math.pow(1 - k / 10, 2)), 0.05);
    for (let i = 0; i < 7; i++) tick(ctx, out, 23.35 + i * 0.07, 0.05);
    for (let i = 0; i < 5; i++) pluck(ctx, out, 26.95 + i * 0.1, [76, 79, 81, 84, 88][i], 0.06);
        // the aspiration: the Kingdom draws, Riyadh and Sabya land, the network reaches every region
    [30.6, 30.9].forEach((t, i) => pluck(ctx, out, t, [76, 84][i], 0.1));
    [31.3, 31.55].forEach((t, i) => pluck(ctx, out, t, [88, 81][i], 0.09));
    for (let i = 0; i < 12; i++) pluck(ctx, out, 32.9 + i * 0.13, [69, 72, 76, 79, 81, 84][i % 6] + 12 * (i >= 6), 0.05);
    // an arpeggio under the operations
    const arp = [69, 72, 76, 79, 76, 72, 81, 79];
    for (let t = 9.5, k = 0; t < 37; t += 0.25, k++) pluck(ctx, out, t, arp[k % arp.length], t < 15 ? 0.04 : 0.055);
    riser(ctx, out, 37.0, 39.05);
    bass(ctx, out, (t) => (t < 3.5 ? 0 : t >= 37 && t < 39 ? 0.5 : t >= 41 ? 0.7 : 1));
    bell(ctx, out, 39.1); bell(ctx, out, 40.45);
    const buffer = await ctx.startRendering();
    return wav(buffer);
  };
})();

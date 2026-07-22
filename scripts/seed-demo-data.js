#!/usr/bin/env node
/**
 * Seeds vault/data/metrics with 12 weeks (2026-W19..W30) of plausible-but-fake
 * demo data so every app page renders on first run. Deterministic (fixed RNG
 * seed) so re-running produces identical files. Safe to delete the generated
 * files and start clean once real numbers exist.
 *
 *   node scripts/seed-demo-data.js
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'vault', 'data', 'metrics');
fs.mkdirSync(OUT, { recursive: true });

// mulberry32 — tiny deterministic PRNG
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260722);
const jitter = (base, spread) => base + (rand() * 2 - 1) * spread;
const r2 = (n) => Math.round(n * 100) / 100;
const ri = (n) => Math.max(0, Math.round(n));

// Monday of ISO week w, 2026 (W1 Monday = 2025-12-29)
function mondayOf(w) {
  const d = new Date(Date.UTC(2025, 11, 29));
  d.setUTCDate(d.getUTCDate() + (w - 1) * 7);
  return d;
}
const iso = (d) => d.toISOString().slice(0, 10);
const TODAY = '2026-07-22'; // demo "now" — keeps freshness dates out of the future
const dayIn = (w, offset) => {
  const d = mondayOf(w);
  d.setUTCDate(d.getUTCDate() + offset);
  const s = iso(d);
  return s > TODAY ? TODAY : s;
};

// Per-platform growth curves over the 12 seeded weeks. i = 0..11 (W19..W30).
// Net cuts approximate typical platform takes; all numbers are invented.
const PLATFORMS = {
  fansly: (i, w) => {
    const subs = ri(52 + i * 2.8 + jitter(0, 1.5));
    const gross = r2(jitter(300 + i * 22, 30));
    const discovery = ri(jitter(900 + i * 60, 120));
    const follows = ri(discovery * jitter(0.16, 0.02));
    const subscribes = ri(follows * jitter(0.12, 0.02));
    return {
      entry_type: 'manual', updated: dayIn(w, 7),
      gross, net: r2(gross * 0.8),
      subs_total: subs, subs_new: ri(jitter(7, 3)), subs_lost: ri(jitter(3, 2)),
      follows_new: follows, ppv_sales: ri(jitter(14 + i, 4)), customs: ri(jitter(1.4, 1)),
      messages_revenue: r2(jitter(40 + i * 4, 12)),
      funnel: { discovery, follows, subscribes, first_ppv: ri(subscribes * 0.55), repeat: ri(subscribes * 0.3) },
    };
  },
  clips4sale: (i, w) => {
    const gross = r2(jitter(200 + i * 6, 35));
    const sales = ri(jitter(22 + i, 5));
    const store = ri(jitter(700 + i * 25, 90));
    return {
      entry_type: 'import', updated: dayIn(w, 7),
      gross, net: r2(gross * 0.6),
      subs_total: 0, subs_new: 0, subs_lost: 0,
      follows_new: ri(jitter(9, 4)), ppv_sales: sales, customs: ri(jitter(0.8, 1)),
      messages_revenue: 0,
      funnel: { discovery: store, follows: ri(store * 0.09), subscribes: sales, first_ppv: sales, repeat: ri(sales * 0.4) },
    };
  },
  chaturbate: (i, w) => {
    const tokens = ri(jitter(5600 + i * 120, 900));
    const gross = r2(tokens * 0.05); // token value before broadcaster cut
    const room = ri(jitter(2600 + i * 90, 400));
    const followers = ri(room * 0.055);
    return {
      entry_type: 'import', updated: dayIn(w, 7),
      gross, net: r2(tokens * 0.04),
      subs_total: 0, subs_new: 0, subs_lost: 0,
      follows_new: followers, ppv_sales: 0, customs: ri(jitter(0.5, 0.8)),
      messages_revenue: 0,
      funnel: { discovery: room, follows: followers, subscribes: ri(jitter(38, 8)), first_ppv: ri(jitter(20, 6)), repeat: ri(jitter(11, 4)) },
    };
  },
  allthingsworn: (i, w) => {
    const orders = ri(jitter(3.4 + i * 0.15, 1.4));
    const gross = r2(orders * jitter(30, 5));
    const views = ri(jitter(320 + i * 10, 60));
    return {
      entry_type: 'manual', updated: dayIn(w, 7),
      gross, net: r2(gross * 0.85),
      subs_total: 0, subs_new: 0, subs_lost: 0,
      follows_new: ri(jitter(5, 2)), ppv_sales: orders, customs: ri(jitter(0.6, 0.8)),
      messages_revenue: 0,
      funnel: { discovery: views, follows: ri(views * 0.08), subscribes: orders, first_ppv: orders, repeat: ri(orders * 0.5) },
    };
  },
  feetfinder: (i, w) => {
    const sales = ri(jitter(2.6, 1.5));
    const gross = r2(sales * jitter(14, 3));
    const views = ri(jitter(190, 50));
    return {
      entry_type: 'manual', updated: dayIn(w, 7),
      gross, net: r2(gross * 0.8),
      subs_total: 0, subs_new: 0, subs_lost: 0,
      follows_new: ri(jitter(3, 2)), ppv_sales: sales, customs: ri(jitter(0.7, 0.8)),
      messages_revenue: 0,
      funnel: { discovery: views, follows: ri(views * 0.07), subscribes: sales, first_ppv: sales, repeat: ri(sales * 0.35) },
    };
  },
  fetishfinder: (i, w) => {
    const subs = ri(18 + i * 0.7 + jitter(0, 1));
    const gross = r2(jitter(52 + i * 2.5, 10));
    const discovery = ri(jitter(240 + i * 12, 50));
    const follows = ri(discovery * 0.12);
    return {
      entry_type: 'manual', updated: dayIn(w, 7),
      gross, net: r2(gross * 0.8),
      subs_total: subs, subs_new: ri(jitter(1.6, 1.2)), subs_lost: ri(jitter(0.9, 0.9)),
      follows_new: follows, ppv_sales: ri(jitter(3.5, 2)), customs: ri(jitter(0.3, 0.5)),
      messages_revenue: r2(jitter(7, 4)),
      funnel: { discovery, follows, subscribes: ri(follows * 0.11), first_ppv: ri(follows * 0.05), repeat: ri(follows * 0.025) },
    };
  },
  revealme: (i, w) => {
    const subs = ri(7 + i * 0.35 + jitter(0, 0.8));
    const gross = r2(jitter(16 + i, 5));
    const discovery = ri(jitter(110, 35));
    const follows = ri(discovery * 0.1);
    return {
      entry_type: 'manual', updated: dayIn(w, 7),
      gross, net: r2(gross * 0.8),
      subs_total: subs, subs_new: ri(jitter(0.9, 0.9)), subs_lost: ri(jitter(0.5, 0.6)),
      follows_new: follows, ppv_sales: ri(jitter(1.2, 1)), customs: 0,
      messages_revenue: 0,
      funnel: { discovery, follows, subscribes: ri(follows * 0.1), first_ppv: ri(follows * 0.04), repeat: ri(follows * 0.02) },
    };
  },
  adultwork: (i, w) => {
    const gross = r2(jitter(46 + i * 1.5, 12));
    const views = ri(jitter(400 + i * 8, 80));
    return {
      entry_type: 'manual', updated: dayIn(w, 7),
      gross, net: r2(gross * 0.66),
      subs_total: 0, subs_new: 0, subs_lost: 0,
      follows_new: ri(jitter(4, 2)), ppv_sales: ri(jitter(2.5, 1.5)), customs: ri(jitter(0.3, 0.5)),
      messages_revenue: r2(jitter(9, 5)),
      funnel: { discovery: views, follows: ri(views * 0.04), subscribes: ri(jitter(3, 1.5)), first_ppv: ri(jitter(1.8, 1)), repeat: ri(jitter(0.9, 0.8)) },
    };
  },
};

// Off-platform entries: ATW buyers drift to Revolut over time (this is the
// story the amber/red gauge exists to tell); occasional fansly custom paid
// direct; -direct sources are independent sales excluded from ratios.
function offPlatform(i, w) {
  const entries = [];
  const atwAmount = 20 + i * 6; // grows until ATW trips amber→red by W30
  entries.push({
    date: dayIn(w, 4), amount_gbp: r2(jitter(atwAmount, 6)), method: 'revolut',
    item: 'worn', buyer_alias: 'VelvetCollector', source_platform: 'allthingsworn',
    notes: 'repeat bundle order',
  });
  if (i % 3 === 1) {
    entries.push({
      date: dayIn(w, 2), amount_gbp: r2(jitter(38, 10)), method: 'revolut',
      item: 'custom', buyer_alias: 'NorthernGent42', source_platform: 'fansly',
      notes: 'custom paid direct at buyer request',
    });
  }
  if (i % 4 === 2) {
    entries.push({
      date: dayIn(w, 5), amount_gbp: r2(jitter(25, 8)), method: 'revolut',
      item: 'worn', buyer_alias: 'RedditRegular7', source_platform: 'reddit-direct',
      notes: 'independent sale — buyer never on a paid platform',
    });
  }
  return entries;
}

for (let i = 0; i < 12; i++) {
  const w = 19 + i;
  const week = `2026-W${w}`;
  const doc = { week, platforms: {}, off_platform: offPlatform(i, w) };
  for (const [name, gen] of Object.entries(PLATFORMS)) doc.platforms[name] = gen(i, w);
  const file = path.join(OUT, `metrics-${week}.json`);
  fs.writeFileSync(file, JSON.stringify(doc, null, 2) + '\n');
  console.log('wrote', file);
}
console.log('done — 12 demo weeks (2026-W19..W30)');

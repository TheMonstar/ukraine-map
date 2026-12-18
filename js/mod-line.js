/**
 * The front line the Russian MoD's own daily reports imply. The briefings name settlements "в районах н.п. …"
 * where Russian units hit Ukrainian forces (the /ria-attacks feed behind the MoDR toggle). Near the front these
 * are contact claims, far behind it they are strikes: distance to the front is the only difference. Measured
 * outward from RIA's painted zone (which already holds every MoD capture claim), the contact places cluster in
 * the first ~12 km and the strikes form a long tail after a gap. The gap sets T; the median distance of the
 * contact places near each stretch of RIA's edge sets how far the MoD claims to be fighting there.
 *
 * The same method serves the Ukrainian General Staff's clash places (GSUA), measured outward from DeepState's red:
 * the line their own reports imply. Items are {name, lat, lng, date, text?, group?}.
 *
 * Pure turf, no DOM: ModLine.compute(items, refPolygon, opts) works in the browser and in Node (pass turf).
 */
const ModLine = (() => {
    const STEP_KM = 1;        // boundary sample spacing
    const WINDOW_KM = 10;     // contact places within ± this along the edge set a sample's offset
    const BEHIND_KM = 2;      // further inside RIA than this = misplaced or behind the line, left out
    const TAPER = 10;         // samples past the last report at each end, fading to RIA's edge
    const FADE_KM = 12;       // a quiet stretch fades towards RIA's edge with this e-folding distance
    const SIGMA = 4;          // Gaussian smoothing of the offsets, in samples
    const NECK_KM = 4;        // two stretches of line closer than this…
    const NECK_ALONG_KM = 12; // …but further apart along it are a corridor: the line jumps across
    const MAX_TURN = 100;     // degrees; sharper turns are switchbacks and get dropped
    const MIN_OFF_KM = 1;     // the line keeps at least this far out, so it never traces RIA's jagged edge
    const BASE_SMOOTH = 12;   // half-width of the edge smoothing that sets the outward direction

    const median = (a) => {
        const s = [...a].sort((x, y) => x - y);
        const m = s.length >> 1;
        return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
    };

    /** Contact/strike threshold: the first near-empty 2 km bin after the main mode, kept in 8–20 km. */
    function threshold(ds) {
        const bins = [];
        ds.filter(d => d >= 0).forEach(d => { const b = Math.floor(d / 2); bins[b] = (bins[b] || 0) + 1; });
        let mode = 0;
        for (let b = 0; b < 6; b++) if ((bins[b] || 0) > (bins[mode] || 0)) mode = b;
        const low = Math.max(1, 0.1 * (bins[mode] || 0));
        for (let b = Math.max(mode + 1, 4); b <= 9; b++) if ((bins[b] || 0) <= low) return b * 2;
        return 14;
    }

    /** Points every STEP_KM along a closed ring: [{ll:[lng,lat], s}] and the ring length. */
    function sampleRing(turf, coords) {
        const out = [];
        let s = 0, next = 0;
        for (let i = 1; i < coords.length; i++) {
            const a = coords[i - 1], b = coords[i];
            const seg = turf.distance(a, b, { units: 'kilometers' });
            while (seg > 0 && next <= s + seg) {
                const t = (next - s) / seg;
                out.push({ ll: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], s: next });
                next += STEP_KM;
            }
            s += seg;
        }
        return { samples: out, length: s };
    }

    function rings(feature) {
        const g = feature.geometry || feature;
        const polys = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
        return { coords: polys.flat(), holes: polys.flatMap(p => p.map((_, k) => k > 0)) };
    }

    /** Shoelace in lng/lat: > 0 for a counter-clockwise ring. */
    function signedArea(c) {
        let a = 0;
        for (let i = 1; i < c.length; i++) a += (c[i - 1][0] * c[i][1] - c[i][0] * c[i - 1][1]);
        return a / 2;
    }

    function gauss(v, sigma) {
        const r = Math.ceil(sigma * 3);
        const w = Array.from({ length: 2 * r + 1 }, (_, k) => Math.exp(-((k - r) ** 2) / (2 * sigma * sigma)));
        return v.map((_, i) => {
            let t = 0, s = 0;
            for (let k = -r; k <= r; k++) {
                const j = i + k;
                if (j < 0 || j >= v.length) continue;
                t += v[j] * w[k + r]; s += w[k + r];
            }
            return t / s;
        });
    }

    function smoothPts(pts, half, closed) {
        const n = pts.length;
        return pts.map((_, i) => {
            let x = 0, y = 0, c = 0;
            for (let k = -half; k <= half; k++) {
                let j = i + k;
                if (closed) j = ((j % n) + n) % n; else if (j < 0 || j >= n) continue;
                x += pts[j][0]; y += pts[j][1]; c++;
            }
            return [x / c, y / c];
        });
    }

    function segCross(p1, p2, p3, p4) {
        const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
        if (!d) return null;
        const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
        const u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
        return t > 0 && t < 1 && u > 0 && u < 1 ? [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])] : null;
    }

    /** Remove self-intersection loops: where segment i crosses a later segment j, skip what lies between. */
    function cutLoops(pts, reach = 120) {
        const out = [];
        for (let i = 0; i < pts.length; i++) {
            out.push(pts[i]);
            if (i >= pts.length - 1) break;
            for (let j = Math.min(pts.length - 2, i + reach); j >= i + 2; j--) {
                const x = segCross(pts[i], pts[i + 1], pts[j], pts[j + 1]);
                if (x) { out.push(x); i = j; break; }
            }
        }
        return out;
    }

    /** Level narrow corridors: where the line comes back within NECK_KM of itself after more than
     *  NECK_ALONG_KM, go straight across and drop the corridor between. */
    function bridgeNecks(pts) {
        const km = (a, b) => {
            const x = (b[0] - a[0]) * Math.cos((a[1] + b[1]) * Math.PI / 360), y = b[1] - a[1];
            return Math.hypot(x, y) * 111.32;
        };
        const along = [0];
        for (let i = 1; i < pts.length; i++) along.push(along[i - 1] + km(pts[i - 1], pts[i]));
        const out = [];
        for (let i = 0; i < pts.length; i++) {
            out.push(pts[i]);
            let far = -1;
            for (let j = i + 1; j < pts.length && along[j] - along[i] <= 80; j++) {
                if (along[j] - along[i] > NECK_ALONG_KM && km(pts[i], pts[j]) < NECK_KM) far = j;
            }
            if (far > 0) i = far - 1;
        }
        return out;
    }

    /** Remove switchbacks: vertices where the line turns back sharper than MAX_TURN, until none are left. */
    function dropSpikes(pts) {
        const heading = (a, b) => Math.atan2(b[1] - a[1], (b[0] - a[0]) * Math.cos(a[1] * Math.PI / 180));
        let out = pts, changed = true;
        while (changed && out.length > 2) {
            changed = false;
            const keep = [out[0]];
            for (let i = 1; i < out.length - 1; i++) {
                let turn = Math.abs(heading(keep[keep.length - 1], out[i]) - heading(out[i], out[i + 1])) * 180 / Math.PI;
                if (turn > 180) turn = 360 - turn;
                if (turn > MAX_TURN) { changed = true; continue; }
                keep.push(out[i]);
            }
            keep.push(out[out.length - 1]);
            out = keep;
        }
        return out;
    }

    /** Corner cutting; keeps the end points. */
    function chaikin(pts) {
        if (pts.length < 3) return pts;
        const out = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
            const [a, b] = [pts[i], pts[i + 1]];
            out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
        }
        out.push(pts[pts.length - 1]);
        return out;
    }

    function compute(items, riaMerged, { turf = globalThis.turf, contactKm = null } = {}) {
        const { coords: ringCoords, holes } = rings(riaMerged);
        const ringLines = ringCoords.map(c => turf.lineString(c));

        // 1. One place per name + position; group from «…» in the text.
        const byKey = new Map();
        for (const it of items) {
            if (!Number.isFinite(it.lat) || !Number.isFinite(it.lng)) continue;
            const key = `${it.name}|${it.lat.toFixed(3)}|${it.lng.toFixed(3)}`;
            let p = byKey.get(key);
            if (!p) {
                p = { name: it.fullName || it.name, area: it.area, lat: it.lat, lng: it.lng, dates: [], groups: new Set(), count: 0 };
                byKey.set(key, p);
            }
            p.count++;
            if (it.date && !p.dates.includes(it.date)) p.dates.push(it.date);
            const g = it.group || ((it.text || '').match(/«([^»]+)»/) || [])[1];
            if (g) p.groups.add(g);
        }

        // 2. Signed distance from RIA's edge (negative inside) and where on which ring it lands.
        const points = [...byKey.values()].map(p => {
            const pt = turf.point([p.lng, p.lat]);
            let best = { d: Infinity, ring: -1, s: 0 };
            ringLines.forEach((line, ring) => {
                const n = turf.nearestPointOnLine(line, pt, { units: 'kilometers' });
                if (n.properties.dist < best.d) best = { d: n.properties.dist, ring, s: n.properties.location };
            });
            const inside = turf.booleanPointInPolygon(pt, riaMerged);
            return { ...p, groups: [...p.groups], dates: p.dates.sort(), d: inside ? -best.d : best.d, ring: best.ring, s: best.s };
        });

        // 3. Classify.
        const T = contactKm ?? threshold(points.filter(p => p.d > -BEHIND_KM).map(p => p.d));
        points.forEach(p => { p.cls = p.d < -BEHIND_KM ? 'behind' : p.d <= T ? 'contact' : 'strike'; });

        // 4. One continuous line per RIA ring that has contact places: an offset profile along the edge,
        //    filled across quiet stretches, smoothed, pushed out along a smoothed normal, loops cut, corners rounded.
        const runs = [];
        let bandKm2 = 0;
        ringCoords.forEach((coords, ring) => {
            const contact = points.filter(p => p.cls === 'contact' && p.ring === ring);
            if (!contact.length) return;
            const { samples, length } = sampleRing(turf, coords);
            const n = samples.length;
            if (n < 4) return;
            const along = (a, b) => { const x = Math.abs(a - b); return Math.min(x, length - x); };
            const raw = samples.map(smp => {
                const near = contact.filter(p => along(p.s, smp.s) <= WINDOW_KM);
                return near.length ? Math.max(0, median(near.map(p => p.d))) : null;
            });

            // Front span: the ring minus its longest stretch without reports, plus a taper at each end.
            const active = raw.map((v, i) => (v == null ? -1 : i)).filter(i => i >= 0);
            let gapStart = active[active.length - 1], gapLen = active[0] + n - gapStart;
            for (let k = 1; k < active.length; k++) {
                if (active[k] - active[k - 1] > gapLen) { gapStart = active[k - 1]; gapLen = active[k] - active[k - 1]; }
            }
            const taper = Math.min(TAPER, Math.max(0, Math.floor((gapLen - 2) / 2)));
            const first = (gapStart + gapLen - taper + n) % n;
            const spanLen = Math.min(n, n - gapLen + 1 + 2 * taper);
            const idx = Array.from({ length: spanLen }, (_, k) => (first + k) % n);

            // Offsets along the span: interpolate between reports (fading to RIA's edge in long quiet
            // stretches), taper to 0 at the ends, then a Gaussian along the edge.
            const vals = idx.map(i => raw[i]);
            const known = vals.map((v, k) => (v == null ? -1 : k)).filter(k => k >= 0);
            const filled = vals.map((v, k) => {
                if (v != null) return v;
                const prev = known.filter(j => j < k).pop(), next = known.find(j => j > k);
                if (prev == null) return vals[next] * Math.max(0, 1 - (next - k) / (taper + 1));
                if (next == null) return vals[prev] * Math.max(0, 1 - (k - prev) / (taper + 1));
                const t = (k - prev) / (next - prev);
                return (vals[prev] * (1 - t) + vals[next] * t) * Math.exp(-Math.min(k - prev, next - k) * STEP_KM / FADE_KM);
            });
            const off = gauss(filled, SIGMA);

            // Outward side is fixed per ring: RIA's land lies to the left of travel on a CCW outer ring / CW hole.
            const ccw = signedArea(coords) > 0;
            const isHole = holes[ring];
            const side = (ccw !== isHole) ? 90 : -90;
            const base = smoothPts(idx.map(i => samples[i].ll), BASE_SMOOTH, spanLen === n);
            const build = o => idx.map((i, k) => {
                const a = base[Math.max(0, k - 1)], b = base[Math.min(spanLen - 1, k + 1)];
                const normal = turf.bearing(a, b) + side;
                return turf.destination(base[k], Math.max(MIN_OFF_KM, o[k]), normal, { units: 'kilometers' }).geometry.coordinates;
            });
            // Where the smoothed line still dips into RIA's zone (sharp salients), push it out and smooth again.
            let line = build(off);
            for (let pass = 0; pass < 8; pass++) {
                const inside = line.map(pt => turf.booleanPointInPolygon(pt, riaMerged));
                if (!inside.some(Boolean)) break;
                const bumped = off.map((v, k) => (inside[k] ? Math.max(MIN_OFF_KM, v) + 1.5 : v));
                off.splice(0, off.length, ...gauss(bumped, 1.5).map((v, k) => Math.max(v, off[k])));
                line = build(off);
            }
            line = chaikin(chaikin(dropSpikes(bridgeNecks(cutLoops(line)))));
            if (spanLen === n) line.push(line[0]);

            runs.push({
                reach: line.map(([ln, la]) => [la, ln]),
                edge: idx.map(i => [samples[i].ll[1], samples[i].ll[0]]),
                offsets: off,
            });
            bandKm2 += off.reduce((t, x) => t + Math.max(MIN_OFF_KM, x) * STEP_KM, 0);
        });

        // 5. Band polygons (GeoJSON, [lng, lat]) between RIA's edge and the reach line.
        const bands = {
            type: 'FeatureCollection',
            features: runs.map(r => turf.polygon([[
                ...r.edge.map(([la, ln]) => [ln, la]),
                ...[...r.reach].reverse().map(([la, ln]) => [ln, la]),
                [r.edge[0][1], r.edge[0][0]],
            ]], { maxKm: Math.max(...r.offsets), medianKm: median(r.offsets) })),
        };

        const byGroup = {};
        points.forEach(p => p.groups.forEach(g => {
            const s = (byGroup[g] = byGroup[g] || { contact: 0, strike: 0, behind: 0 });
            s[p.cls]++;
        }));
        const count = cls => points.filter(p => p.cls === cls).length;
        return {
            T,
            runs: runs.map(r => r.reach),
            bands,
            points,
            stats: { contact: count('contact'), strike: count('strike'), behind: count('behind'), bandKm2, byGroup },
        };
    }

    return { compute, threshold };
})();

if (typeof window !== 'undefined') window.ModLine = ModLine;
if (typeof module !== 'undefined' && module.exports) module.exports = ModLine;

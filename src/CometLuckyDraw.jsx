import React, { useMemo, useState } from "react";
import { Stars, Phone, Copy } from "lucide-react"; // safe icons
import { motion, AnimatePresence } from "framer-motion";

// Numbers provided by you (pre‑loaded into the arena)
const demoNumbers = [
    "+91 12345 67890",
    "+91 23456 78901",
    "+91 34567 89012",
    "+91 45678 90123",
    "+91 56789 01234",
    "+91 67890 12345",
    "+91 78901 23456",
    "+91 89012 34567",
    "+91 90123 45678",
    "+91 01234 56789",
];

function sanitizeLine(line) {
    const cleaned = line.replace(/[^\d+]/g, "");
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length < 7) return null; // allow many formats, minimum digits
    return cleaned;
}

// Mask with X's except country code and last 3 digits
function maskPhone(raw) {
    // Extract country code at start like +91 or +44
    const ccMatch = raw.trim().match(/^\+(\d{1,3})/);
    const cc = ccMatch ? `+${ccMatch[1]}` : "";
    const digitsOnly = raw.replace(/\D/g, "");
    const ccDigitsLen = ccMatch ? ccMatch[1].length : 0;
    const last3 = digitsOnly.slice(-3);
    const midLen = Math.max(0, digitsOnly.length - ccDigitsLen - 3);
    const middleMasked = "X".repeat(midLen);
    // add a space before the last 3 for readability
    return `${cc}${cc ? " " : ""}${middleMasked} ${last3}`.trim();
}

// deterministic seed for per-planet variance
function seed(i) {
    const x = Math.sin(i * 9999 + 13) * 10000;
    return x - Math.floor(x);
}

function planetTexture(i, hue, sat, light) {
    const s = seed(i + 7);

    // Base sphere shading (gives a ball shape)
    const base = `radial-gradient(circle at 30% 30%, hsl(${hue} ${sat}% ${light + 22}%),
                                             hsl(${hue} ${sat}% ${light - 6}%))`;

    // A subtle “terminator” (night side)
    const terminator = `linear-gradient(120deg, rgba(0,0,0,0) 42%,
                                                 rgba(0,0,0,.25) 60%,
                                                 rgba(0,0,0,.55) 100%)`;

    // Choose a planet kind
    const kind = s < 0.33 ? "rocky" : s < 0.66 ? "gaseous" : "icy";

    // Textures
    let detail = "";
    if (kind === "rocky") {
        // 6–8 “craters” using small radial blobs
        const craters = Array.from({ length: 7 }).map((_, k) => {
            const r = 6 + (Math.sin((i + 1) * (k + 2)) + 1) * 4; // 6–14px
            const x = Math.floor(((Math.sin(i * k + 1.7) + 1) / 2) * 80) + 10;
            const y = Math.floor(((Math.cos(i * k + 2.3) + 1) / 2) * 70) + 15;
            return `radial-gradient(${r}px ${r}px at ${x}% ${y}%,
               rgba(0,0,0,.28), rgba(0,0,0,.06) 60%, transparent 62%)`;
        });
        detail = craters.join(",");
    } else if (kind === "gaseous") {
        // Soft bands with a conic gradient
        const shift = Math.floor(s * 360);
        detail = `conic-gradient(from ${shift}deg,
               hsla(${hue + 18} ${sat + 5}% ${light + 10}% / .25) 0 8%,
               transparent 8% 16%,
               hsla(${hue - 10} ${sat}% ${light - 6}% / .22) 16% 24%,
               transparent 24% 32%,
               hsla(${hue + 6} ${sat}% ${light + 4}% / .20) 32% 40%,
               transparent 40% 100%)`;
    } else {
        // “Icy” marbling using faint banding
        detail = `conic-gradient(from -30deg,
               hsla(${hue + 40} ${sat - 20}% ${light + 18}% / .20) 0 12%,
               transparent 12% 24%,
               hsla(${hue} ${sat - 10}% ${light + 8}% / .18) 24% 36%,
               transparent 36% 48%,
               hsla(${hue + 25} ${sat - 15}% ${light + 14}% / .20) 48% 60%,
               transparent 60% 100%)`;
    }

    // A glossy highlight
    const highlight = `radial-gradient(40% 40% at 28% 24%,
                    rgba(255,255,255,.28), rgba(255,255,255,0) 60%)`;

    // layer order: detail over base, with highlight and terminator
    return [detail, base, highlight, terminator].filter(Boolean).join(",");
}

export default function CometLuckyDraw() {
    const [input, setInput] = useState(demoNumbers.join("\n"));
    const [entrants, setEntrants] = useState([]); // {label, phone}
    const [winnerIdx, setWinnerIdx] = useState(null); // last picked
    const [selectedSet, setSelectedSet] = useState(new Set()); // picked planets
    const [revealed, setRevealed] = useState(false);
    const [showFull, setShowFull] = useState(false); // toggle full vs masked in reveal panel
    const [error, setError] = useState("");
    const [testResults, setTestResults] = useState([]);

    const labels = useMemo(
        () => entrants.map((_, i) => `PLANET-${String(i + 1).padStart(3, "0")}`),
        [entrants]
    );

    const loadEntrants = () => {
        setError("");
        const lines = input.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        const cleaned = [];
        const seen = new Set();
        for (const line of lines) {
            const s = sanitizeLine(line);
            if (!s) continue;
            const key = s.replace(/\D/g, "");
            if (seen.has(key)) continue; // dedupe by digits
            seen.add(key);
            cleaned.push(s);
        }
        if (cleaned.length < 2) {
            setError("Please add at least 2 unique mobile numbers.");
            setEntrants([]);
            return;
        }
        setEntrants(cleaned.map((phone, i) => ({ label: `PLANET-${String(i + 1).padStart(3, "0")}`, phone })));
        setWinnerIdx(null);
        setRevealed(false);
        setShowFull(false);
        setSelectedSet(new Set());
    };

    const clickToChoose = (i) => {
        if (selectedSet.has(i)) {
            // If already in dock and clicked again, just focus + show panel masked
            setWinnerIdx(i);
            setRevealed(true);
            setShowFull(false);
            return;
        }
        const next = new Set(Array.from(selectedSet));
        next.add(i);
        setSelectedSet(next);
        setWinnerIdx(i);
        setRevealed(true); // immediately show panel (masked by default)
        setShowFull(false);
    };

    const reset = () => {
        setWinnerIdx(null);
        setRevealed(false);
        setShowFull(false);
        setSelectedSet(new Set());
    };

    const winner = winnerIdx != null ? entrants[winnerIdx] : null;

    // --- Built-in lightweight tests ---
    const runTests = () => {
        const results = [];
        const assert = (name, cond) => results.push({ name, pass: !!cond });

        // sanitize
        assert(
            "sanitize: keeps digits/+ and removes others",
            sanitizeLine("(+91) 98-201 12345") === "+919820112345"
        );
        assert("sanitize: rejects short", sanitizeLine("123") === null);

        // dedupe
        const lines = ["+91 98201 12345", "+91-98201-12345", "+91 99301 98765"];
        const cleaned = [];
        const seen = new Set();
        for (const l of lines) {
            const s = sanitizeLine(l);
            if (!s) continue;
            const key = s.replace(/\D/g, "");
            if (seen.has(key)) continue;
            seen.add(key);
            cleaned.push(s);
        }
        assert("dedupe: groups different formats", cleaned.length === 2);

        // mask
        assert("mask: keeps cc & last3", maskPhone("+91 98201 12345").endsWith("345") && maskPhone("+91 98201 12345").startsWith("+91 "));

        // random bounds example (not selecting here)
        const n = 10; const idx = Math.floor(Math.random() * n);
        assert("random: within bounds", idx >= 0 && idx < n);

        setTestResults(results);
    };

    const shownNumber = winner ? (showFull ? winner.phone : maskPhone(winner.phone)) : "";

    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-[#0b1020] via-[#0b1430] to-[#0a0f1f] text-white flex items-center justify-center p-4">
            <div className="w-full max-w-6xl flex flex-col gap-6">
                {/* Top: Wide Planetary Arena */}
                <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-gradient-to-b from-[#0a0e1c] to-[#0a0c18] p-6 min-h-[600px]">
                    <div className="flex items-center justify-between mb-3">
                        <div className="text-lg font-semibold flex items-center gap-2"><span className="text-2xl">🪐</span> Planetary Arena</div>
                        <div className="text-sm text-white/60">Tap a planet to select it</div>
                    </div>

                    <div className="relative h-[440px]">
                        <Starfield />
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white/40" />

                        {/* Orbits for planets not yet selected */}
                        {entrants.map((e, i) => {
                            const s = seed(i + 1);
                            const radius = 90 + Math.floor(s * 120); // 90–210px
                            const size = 40 + Math.floor(s * 28); // 40–68px
                            const speed = 14 + s * 10; // seconds per revolution
                            const hue = Math.floor(200 + s * 140); // wider color range
                            const sat = 70 + Math.floor(s * 25);
                            const light = 45 + Math.floor(s * 15);
                            const startAngle = (i / Math.max(entrants.length, 1)) * 360;
                            const active = winnerIdx === i;
                            const alreadyPicked = selectedSet.has(i);
                            if (alreadyPicked) return null; // moved to dock below

                            // const texture = `radial-gradient(circle at 30% 30%, hsl(${hue} ${sat}% ${light + 20}%), hsl(${hue} ${sat}% ${light}%)),\n                                  radial-gradient(circle at 70% 70%, rgba(255,255,255,0.15), transparent 40%),\n                                  radial-gradient(circle at 40% 80%, rgba(0,0,0,0.15), transparent 30%)`;
                            const texture = planetTexture(i, hue, sat, light);

                            return (
                                <motion.div
                                    key={i}
                                    className="absolute left-1/2 top-1/2"
                                    style={{ width: 0, height: 0, transformOrigin: "0 0" }}
                                    initial={{ rotate: startAngle }}
                                    animate={{ rotate: 360 + startAngle }}
                                    transition={{ duration: speed, ease: "linear", repeat: Infinity }}
                                >
                                    <button
                                        onClick={() => clickToChoose(i)}
                                        className={`relative -translate-x-1/2 -translate-y-1/2 rounded-full border focus:outline-none ${active ? "ring-4 ring-emerald-400/70" : "border-white/10"}`}
                                        style={{
                                            width: size,
                                            height: size,
                                            transform: `translateX(${radius}px)`,
                                            backgroundImage: texture,
                                            boxShadow: active ? "0 0 36px rgba(16,185,129,0.65)" : "0 0 18px rgba(99,102,241,0.35)",
                                            borderRadius: "50%",
                                        }}
                                        aria-label={`Select ${e.label}`}
                                        title={e.label}
                                    >
                                        <span className="absolute left-1/2 top-[105%] -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-white/80">{labels[i]}</span>
                                    </button>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Selected Dock at the bottom of the arena */}
                    <div className="mt-4 min-h-[92px] rounded-xl border border-white/10 bg-black/20 p-3">
                        <div className="text-xs text-white/60 mb-2">Selected planets (tap any to focus and reveal)</div>
                        <div className="flex flex-wrap gap-3">
                            {Array.from(selectedSet).length === 0 && (
                                <div className="text-white/50 text-xs">None yet</div>
                            )}
                            {Array.from(selectedSet).map((i) => {
                                const s = seed(i + 1);
                                const hue = Math.floor(200 + s * 140);
                                const sat = 70 + Math.floor(s * 25);
                                const light = 45 + Math.floor(s * 15);
                                const texture = `radial-gradient(circle at 30% 30%, hsl(${hue} ${sat}% ${light + 18}%), hsl(${hue} ${sat}% ${light}%)),\n                                   radial-gradient(circle at 70% 70%, rgba(255,255,255,0.15), transparent 40%),\n                                   radial-gradient(circle at 40% 80%, rgba(0,0,0,0.15), transparent 30%)`;
                                const isLatest = i === winnerIdx;
                                return (
                                    <button
                                        key={i}
                                        onClick={() => clickToChoose(i)}
                                        className="flex items-center gap-2 group"
                                        title={labels[i]}
                                    >
                                        <div
                                            className="rounded-full border border-white/10 group-hover:ring-2 group-hover:ring-white/30"
                                            style={{ width: 36, height: 36, backgroundImage: texture, boxShadow: isLatest ? "0 0 30px rgba(16,185,129,0.7)" : "0 0 10px rgba(99,102,241,0.35)" }}
                                        />
                                        <span className="font-mono text-[11px] text-white/80">{labels[i]}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Bottom: Two panels side-by-side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Load Entrants */}
                    <div className="rounded-2xl bg-white/5 backdrop-blur border border-white/10 p-5 shadow-xl">
                        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Stars className="w-5 h-5" />Load Entrants</h2>
                        <p className="text-sm text-white/70 mb-2">
                            Paste one mobile number per line. Preview below shows them <span className="font-semibold">masked</span> for privacy.
                        </p>

                        <div className="w-full h-44 overflow-auto rounded-xl bg-black/30 border border-white/10 p-3 font-mono text-sm">
                            {input.split(/\r?\n/).map((line, idx) => (
                                <div key={idx} className="truncate">{maskPhone(line)}</div>
                            ))}
                        </div>

                        <details className="mt-3 group">
                            <summary className="cursor-pointer text-xs text-white/70 group-open:text-white/90 select-none">
                                Edit list
                            </summary>
                            <textarea
                                className="mt-2 w-full h-36 rounded-xl bg-black/30 border border-white/10 p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={"e.g.\n+91 98201 12345\n+91 99301 98765"}
                            />
                        </details>

                        {error && <div className="mt-2 text-sm text-rose-300">{error}</div>}
                        <div className="mt-3 flex flex-wrap gap-2">
                            <button onClick={loadEntrants} className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 transition shadow">Load</button>
                            <button onClick={() => { setInput(""); setEntrants([]); reset(); setError(""); }} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20">Clear</button>
                            <button onClick={runTests} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20">Run Built‑in Tests</button>
                        </div>
                        {testResults.length > 0 && (
                            <div className="mt-4 text-sm">
                                <div className="font-semibold mb-1">Test Results</div>
                                <ul className="space-y-1">
                                    {testResults.map((t, i) => (
                                        <li key={i} className={t.pass ? "text-emerald-300" : "text-rose-300"}>
                                            {t.pass ? "✓" : "✗"} {t.name}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Winner Reveal Panel */}
                    <div className="rounded-2xl bg-white/5 backdrop-blur border border-white/10 p-5 shadow-xl">
                        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Stars className="w-5 h-5" />Winner</h2>
                        {winner && revealed ? (
                            <div>
                                <div className="text-sm text-white/70">Selected planet</div>
                                <div className="text-2xl font-bold font-mono mb-2">{winner.label}</div>
                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <button
                                        onClick={() => setShowFull((v) => !v)}
                                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition shadow"
                                    >
                                        {showFull ? "Hide full number" : "Show full number"}
                                    </button>
                                    <button onClick={reset} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20">Reset</button>
                                </div>
                                <AnimatePresence>
                                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="mt-4 p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                                        <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-white/70" /><span className="font-mono">{shownNumber}</span></div>
                                        <button
                                            onClick={() => navigator.clipboard.writeText(winner.phone)}
                                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                                            title="Copy full number"
                                        >
                                            <Copy className="w-4 h-4" />
                                        </button>
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="text-white/60">No winner yet. Tap a planet above to select one.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function Starfield() {
    const stars = useMemo(() =>
        Array.from({ length: 120 }).map(() => ({
            x: Math.random() * 100,
            y: Math.random() * 100,
            s: Math.random() * 1.3 + 0.4,
            a: Math.random() * 0.6 + 0.3,
            d: 2 + Math.random() * 2.5,
        })),
        []);

    return (
        <div className="absolute inset-0">
            {stars.map((st, i) => (
                <motion.span
                    key={i}
                    className="absolute rounded-full bg-white"
                    style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, opacity: st.a }}
                    animate={{ opacity: [st.a, st.a * 0.2, st.a] }}
                    transition={{ duration: st.d, repeat: Infinity }}
                />
            ))}
        </div>
    );
}

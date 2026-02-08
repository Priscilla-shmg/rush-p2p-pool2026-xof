import { useState, useEffect, useRef } from "react";

/* ───── hooks ───── */
function useInView(opts = {}) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: 0.15, ...opts });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, v];
}

/* ───── components ───── */
function Particles() {
  const ps = Array.from({ length: 30 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: Math.random() * 3 + 1, delay: Math.random() * 5, dur: Math.random() * 10 + 10,
  }));
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
      {ps.map(p => (
        <div key={p.id} style={{
          position: "absolute", left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size, borderRadius: "50%",
          background: `rgba(0,200,130,${Math.random() * 0.3 + 0.1})`,
          animation: `floatP ${p.dur}s ease-in-out ${p.delay}s infinite alternate`,
        }} />
      ))}
    </div>
  );
}

function Anim({ children, className = "", delay = 0 }) {
  const [ref, v] = useInView();
  return (
    <div ref={ref} className={className} style={{
      opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(60px)",
      transition: `all 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
    }}>{children}</div>
  );
}

function GlowCard({ children, className = "", delay = 0 }) {
  const [ref, v] = useInView();
  const cardRef = useRef(null);
  const [m, setM] = useState({ x: 50, y: 50 });
  const onMove = (e) => {
    const r = cardRef.current?.getBoundingClientRect();
    if (!r) return;
    setM({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  return (
    <div ref={el => { ref.current = el; cardRef.current = el; }} onMouseMove={onMove}
      className={className} style={{
        position: "relative", overflow: "hidden", borderRadius: 16,
        border: "1px solid rgba(255,255,255,0.05)",
        opacity: v ? 1 : 0, transform: v ? "translateY(0) scale(1)" : "translateY(40px) scale(0.95)",
        transition: `all 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
        background: `radial-gradient(circle at ${m.x}% ${m.y}%, rgba(0,200,130,0.06), transparent 50%), rgba(255,255,255,0.02)`,
        backdropFilter: "blur(20px)",
      }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: 16,
        background: `radial-gradient(circle at ${m.x}% ${m.y}%, rgba(0,200,130,0.12), transparent 40%)`,
        opacity: 0.5, transition: "opacity 0.3s",
      }} />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}

function FAQItem({ q, a, delay }) {
  const [open, setOpen] = useState(false);
  const [ref, v] = useInView();
  return (
    <div ref={ref} style={{
      marginBottom: 16, borderRadius: 12, overflow: "hidden",
      opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)",
      transition: `all 0.6s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
      background: open ? "rgba(0,200,130,0.04)" : "rgba(255,255,255,0.02)",
      border: `1px solid ${open ? "rgba(0,200,130,0.15)" : "rgba(255,255,255,0.05)"}`,
    }}>
      <button onClick={() => setOpen(!open)} style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: 24, textAlign: "left", background: "none", border: "none", color: "white", cursor: "pointer",
      }}>
        <span style={{ fontWeight: 600, fontSize: 16, paddingRight: 16 }}>{q}</span>
        <span style={{ fontSize: 20, flexShrink: 0, color: "#00c882", transition: "transform 0.3s", transform: open ? "rotate(45deg)" : "rotate(0)" }}>+</span>
      </button>
      <div style={{ maxHeight: open ? 300 : 0, opacity: open ? 1 : 0, overflow: "hidden", transition: "all 0.5s" }}>
        <p style={{ padding: "0 24px 24px", color: "rgba(255,255,255,0.5)", fontSize: 14, lineHeight: 1.8 }}>{a}</p>
      </div>
    </div>
  );
}

/* ───── css strings ───── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Space+Mono:wght@400;700&family=Instrument+Serif:ital@0;1&display=swap');
@keyframes floatP{0%{transform:translate(0,0) scale(1);opacity:.3}50%{opacity:.7}100%{transform:translate(30px,-40px) scale(1.5);opacity:.1}}
@keyframes pulse-glow{0%,100%{box-shadow:0 0 20px rgba(0,200,130,.3),0 0 60px rgba(0,200,130,.1)}50%{box-shadow:0 0 40px rgba(0,200,130,.5),0 0 100px rgba(0,200,130,.2)}}
@keyframes spin-slow{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes heroReveal{from{opacity:0;transform:translateY(30px) skewY(2deg);filter:blur(8px)}to{opacity:1;transform:translateY(0) skewY(0);filter:blur(0)}}
@keyframes heroBadge{from{opacity:0;transform:scale(.8) translateY(-10px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
@keyframes ripple{0%{transform:scale(.8);opacity:.5}100%{transform:scale(2.5);opacity:0}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
.shimmer-text{background:linear-gradient(90deg,#00c882,#00e69a,#fff,#00e69a,#00c882);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 4s linear infinite}
.glow-border{position:relative}.glow-border::before{content:'';position:absolute;inset:-1px;border-radius:inherit;padding:1px;background:linear-gradient(135deg,rgba(0,200,130,.5),transparent 40%,transparent 60%,rgba(0,200,130,.3));-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.step-line{background:linear-gradient(to bottom,rgba(0,200,130,.5),rgba(0,200,130,.05))}
::selection{background:rgba(0,200,130,.3);color:#fff}
`;

const mono = "'Space Mono', monospace";
const serif = "'Instrument Serif', serif";
const sans = "'DM Sans', sans-serif";
const green = "#00c882";
const dim = "rgba(255,255,255,0.5)";
const dimmer = "rgba(255,255,255,0.4)";
const border = "rgba(255,255,255,0.05)";

const badge = (text) => (
  <span style={{ fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", display: "inline-block", padding: "4px 12px", borderRadius: 100, color: green, fontFamily: mono, background: "rgba(0,200,130,0.08)", border: "1px solid rgba(0,200,130,0.15)" }}>{text}</span>
);

const sectionTitle = (sub, main, accent) => (
  <div style={{ textAlign: "center", marginBottom: 80 }}>
    {badge(sub)}
    <h2 style={{ fontFamily: serif, fontSize: "clamp(2rem,5vw,3.5rem)", lineHeight: 1.15, marginTop: 24 }}>
      {main}<br /><span style={{ color: green, fontStyle: "italic" }}>{accent}</span>
    </h2>
  </div>
);

/* ═══════════════════════ MAIN PAGE ═══════════════════════ */
export default function Landing() {
  const [scrollY, setScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const h = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const nb = Math.min(scrollY / 100, 1);
  const anim = (d) => mounted ? `heroReveal 1s cubic-bezier(0.16,1,0.3,1) ${d}s both` : "none";

  return (
    <div style={{ minHeight: "100vh", color: "white", background: "#050a08", fontFamily: sans }}>
      <style>{CSS}</style>
      <Particles />

      {/* ─── NAV ─── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 24px", zIndex: 100,
        background: `rgba(5,10,8,${nb * 0.9})`, backdropFilter: `blur(${nb * 20}px)`,
        borderBottom: `1px solid rgba(255,255,255,${nb * 0.05})`, transition: "all 0.3s",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ position: "relative", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,200,130,0.3), transparent)", animation: "pulse-glow 3s ease-in-out infinite" }} />
            <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 18, color: green }}>s₣</span>
          </div>
          <span style={{ fontSize: 18, fontWeight: 700 }}>sXOF</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 32, fontSize: 14, color: "rgba(255,255,255,0.6)" }} className="nav-links-desktop">
          {["Architecture", "Advantages", "Comparison", "FAQ"].map(i => (
            <a key={i} href={`#${i.toLowerCase()}`} style={{ color: "inherit", textDecoration: "none", transition: "color 0.3s" }}
              onMouseEnter={e => e.target.style.color = "white"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.6)"}>{i}</a>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <a href="/app" style={{
            padding: "10px 20px", borderRadius: 100, fontSize: 14, fontWeight: 600, textDecoration: "none",
            background: "linear-gradient(135deg,#00c882,#00a86b)", color: "#050a08",
            boxShadow: "0 0 20px rgba(0,200,130,0.3)", transition: "all 0.3s",
          }}>Launch App</a>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 24px", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,200,130,0.08) 0%, transparent 70%)", filter: "blur(60px)" }} />

        {/* Orbital rings */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600 }}>
          {[300, 220, 140].map((r, i) => (
            <div key={i} style={{
              position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", borderRadius: "50%",
              width: r * 2, height: r * 2, border: `1px solid rgba(0,200,130,${0.05 + i * 0.03})`,
              animation: `spin-slow ${30 + i * 20}s linear infinite${i % 2 ? " reverse" : ""}`,
            }}>
              <div style={{ position: "absolute", width: 6, height: 6, borderRadius: "50%", background: `rgba(0,200,130,${0.5 + i * 0.15})`, top: -3, left: "50%", marginLeft: -3, boxShadow: `0 0 10px rgba(0,200,130,${0.3 + i * 0.1})` }} />
            </div>
          ))}
        </div>

        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 100, marginBottom: 32, background: "rgba(0,200,130,0.08)", border: "1px solid rgba(0,200,130,0.2)", animation: mounted ? "heroBadge 0.8s cubic-bezier(0.16,1,0.3,1) 0.2s both" : "none" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: green, animation: "pulse-glow 2s ease-in-out infinite" }} />
            <span style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", fontFamily: mono }}>Stablecoin • CFA Franc • On-Chain</span>
          </div>

          <h1 style={{ fontFamily: serif, fontSize: "clamp(3rem,8vw,7rem)", lineHeight: 1, fontWeight: 400, letterSpacing: "-0.02em", animation: anim(0.4) }}>
            The CFA Franc,<br /><span className="shimmer-text" style={{ fontStyle: "italic" }}>on the blockchain.</span>
          </h1>

          <p style={{ maxWidth: 640, margin: "24px auto 0", fontSize: "clamp(1rem,2.5vw,1.25rem)", color: dim, lineHeight: 1.7, animation: anim(0.6) }}>
            sXOF is a stablecoin pegged to the CFA franc, leveraging the fixed EUR/XOF parity. Simple, secure, no fragile mechanism.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 16, marginTop: 40, animation: anim(0.8) }}>
            <a href="#architecture" style={{ padding: "14px 32px", borderRadius: 100, fontSize: 16, fontWeight: 600, background: "linear-gradient(135deg,#00c882,#00a86b)", color: "#050a08", textDecoration: "none" }}>Explore the Protocol</a>
            <a href="#avantages" style={{ padding: "14px 32px", borderRadius: 100, fontSize: 16, fontWeight: 500, border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.8)", textDecoration: "none" }}>Why sXOF?</a>
          </div>

          <div style={{ marginTop: 48, display: "inline-flex", alignItems: "center", gap: 24, padding: "12px 24px", borderRadius: 12, background: "rgba(255,255,255,0.03)", border: `1px solid ${border}`, animation: anim(1) }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, marginBottom: 4, color: dimmer, fontFamily: mono }}>FIXED PARITY</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: green, fontFamily: mono }}>1 EUR = 655.957 XOF</div>
            </div>
            <div style={{ width: 1, height: 32, background: "rgba(255,255,255,0.1)" }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, marginBottom: 4, color: dimmer, fontFamily: mono }}>ORACLE</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: green, fontFamily: mono }}>Chainlink EUR/USD</div>
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, animation: "floatY 2s ease-in-out infinite", opacity: 0.4 }}>
          <span style={{ fontSize: 12, fontFamily: mono }}>SCROLL</span>
          <svg width="16" height="24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="1" width="14" height="22" rx="7" /><circle cx="8" cy="8" r="2" fill="currentColor" style={{ animation: "floatY 1.5s ease-in-out infinite" }} /></svg>
        </div>
      </section>

      {/* ─── MARQUEE ─── */}
      <section style={{ padding: "24px 0", borderTop: `1px solid ${border}`, borderBottom: `1px solid ${border}`, overflow: "hidden" }}>
        <div style={{ display: "flex", animation: "marquee 30s linear infinite", width: "max-content" }}>
          {[0, 1].map(k => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 48, padding: "0 24px" }}>
              {[
                ["Collateralization", "100%"], ["EUR/XOF Parity", "655.957"], ["Oracle", "Chainlink"],
                ["XOF/EUR Volatility", "~0%"], ["Type", "Stablecoin"], ["Network", "L2 Compatible"],
                ["Security", "Audit-Ready"], ["Standard", "ERC-20"],
              ].map(([l, v], i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 14, color: "rgba(255,255,255,0.3)", fontFamily: mono }}>{l}</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: green, fontFamily: mono }}>{v}</span>
                  <span style={{ color: "rgba(0,200,130,0.3)" }}>◆</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ─── WHY sXOF ─── */}
      <section id="architecture" style={{ padding: "96px 24px", maxWidth: 1152, margin: "0 auto" }}>
        <Anim>{sectionTitle("Why sXOF", "The CFA franc doesn't exist", "on-chain. Until now.")}</Anim>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px,1fr))", gap: 24 }}>
          {[
            ["🌍", "No XOF stablecoin", "African users are forced to use USDT/USDC — with constant mental conversion USD ↔ CFA, massive friction, and zero local reference."],
            ["⚓", "Fixed parity = stability", "The CFA is pegged to the euro at an official fixed rate. Near-zero volatility. The ideal currency for a stablecoin."],
            ["🔗", "No fragile oracle", "sXOF uses the Chainlink EUR/USD oracle (battle-tested) + the fixed XOF/EUR rate. Less risk, more trust."],
            ["💰", "Immediate use cases", "On-chain payments in CFA, African e-commerce pricing, local crypto accounting, remittances without going through USD."],
          ].map(([icon, title, desc], i) => (
            <GlowCard key={i} delay={i * 0.15} className="" style={{}}>
              <div style={{ padding: "32px 40px" }}>
                <div style={{ fontSize: 30, marginBottom: 20, animation: `floatY 3s ease-in-out infinite`, animationDelay: `${i * 0.5}s` }}>{icon}</div>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{title}</h3>
                <p style={{ color: dim, fontSize: 15, lineHeight: 1.7 }}>{desc}</p>
              </div>
            </GlowCard>
          ))}
        </div>
        <br />
        <Anim delay={0.3}>
          <GlowCard className="" style={{}}>
            <div style={{ padding: "40px 56px", textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>🧠</div>
              <h3 style={{ fontSize: "clamp(1.5rem,3vw,2rem)", fontWeight: 700, marginBottom: 16, fontFamily: serif }}>
                People think in CFA, <span style={{ color: green, fontStyle: "italic" }}>not in USD.</span>
              </h3>
              <p style={{ maxWidth: 560, margin: "0 auto", color: dim, fontSize: 16, lineHeight: 1.7 }}>
                sXOF = understandable amounts. Fewer errors, less stress. UX wins over tech.
              </p>
            </div>
          </GlowCard>
        </Anim>
      </section>

      {/* ─── ARCHITECTURE STEPS ─── */}
      <section style={{ padding: "96px 24px", background: "rgba(0,200,130,0.02)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <Anim>{sectionTitle("Architecture", "Simple by design,", "robust by nature.")}</Anim>
          <div style={{ position: "relative" }}>
            <div className="step-line" style={{ position: "absolute", left: 24, top: 0, bottom: 0, width: 1 }} />
            {[
              ["01", "Rate computation via Oracle", "The smart contract queries the Chainlink EUR/USD oracle, then applies the fixed rate 1 EUR = 655.957 XOF.", "⚙️"],
              ["02", "sXOF Minting", "The contract mints the exact amount of sXOF corresponding to the deposited collateral. Standard ERC-20 token.", "🪙"],
              ["03", "On-chain usage", "Payments, transfers, accounting, DeFi, remittances — sXOF circulates like any ERC-20 token.", "🚀"],
            ].map(([step, title, desc, icon], i) => (
              <Anim key={i} delay={i * 0.2}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 24, marginBottom: 64, position: "relative", paddingLeft: 56 }}>
                  <div style={{ position: "absolute", left: 16, top: 32, width: 16, height: 16, borderRadius: "50%", background: green, boxShadow: "0 0 20px rgba(0,200,130,0.5)", zIndex: 2 }}>
                    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid rgba(0,200,130,0.3)", animation: "ripple 2s ease-out infinite" }} />
                  </div>
                  <GlowCard className="">
                    <div style={{ padding: 32 }}>
                      <div style={{ fontSize: 30, marginBottom: 12 }}>{icon}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, color: green, fontFamily: mono }}>STEP {step}</div>
                      <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{title}</h3>
                      <p style={{ color: dim, fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
                    </div>
                  </GlowCard>
                </div>
              </Anim>
            ))}
          </div>
        </div>
      </section>

      {/* ─── AVANTAGES ─── */}
      <section id="avantages" style={{ padding: "96px 24px", maxWidth: 1152, margin: "0 auto" }}>
        <Anim>{sectionTitle("Strengths", "What makes sXOF", "different.")}</Anim>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 20 }}>
          {[
            ["✦", "Simplicity", "1 token, 1 fixed rate, 1 robust oracle. No unnecessary mechanism."],
            ["🛡️", "Security", "100% collateralized, no algorithmic mechanism, no leverage. Battle-tested oracle."],
            ["⚡", "Scalability", "L2 compatible. Integrates with existing DeFi. Can evolve to fiat-backed."],
            ["⚖️", "Legally defensible", "Indexed token, not an official currency. Simpler for an MVP."],
            ["🔍", "Audit-Friendly", "Simple architecture = minimal attack surface."],
            ["🌐", "Universal", "Payments, DeFi, accounting, remittances — useful from the first user."],
          ].map(([icon, title, desc], i) => (
            <GlowCard key={i} delay={i * 0.1} className="glow-border">
              <div style={{ padding: 28 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, marginBottom: 20, background: "rgba(0,200,130,0.1)", border: "1px solid rgba(0,200,130,0.15)" }}>{icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
                <p style={{ color: dimmer, fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
              </div>
            </GlowCard>
          ))}
        </div>
      </section>

      {/* ─── COMPARAISON ─── */}
      <section id="comparaison" style={{ padding: "96px 24px", background: "rgba(0,200,130,0.02)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <Anim>
            <div style={{ textAlign: "center", marginBottom: 64 }}>
              {badge("Comparison")}
              <h2 style={{ fontFamily: serif, fontSize: "clamp(2rem,5vw,3.5rem)", lineHeight: 1.15, marginTop: 24 }}>
                Why not just <span style={{ color: "rgba(255,255,255,0.3)", fontStyle: "italic", textDecoration: "line-through" }}>USDC</span>
                <span style={{ color: green, fontStyle: "italic" }}> sXOF ?</span>
              </h2>
            </div>
          </Anim>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))", gap: 24 }}>
            <Anim delay={0.1}>
              <div style={{ borderRadius: 16, padding: 32, height: "100%", background: "rgba(255,60,60,0.03)", border: "1px solid rgba(255,60,60,0.1)" }}>
                <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 24, color: "rgba(255,60,60,0.6)", fontFamily: mono }}>With USDC / USDT</div>
                {["Constant mental conversion USD ↔ CFA", "Local prices not understandable", "Massive friction for users", "Frequent amount errors", "Disconnected from local economy"].map((t, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
                    <span style={{ marginTop: 4, fontSize: 14, color: "rgba(255,60,60,0.5)" }}>✕</span>
                    <span style={{ color: dim, fontSize: 14 }}>{t}</span>
                  </div>
                ))}
              </div>
            </Anim>
            <Anim delay={0.2}>
              <div className="glow-border" style={{ borderRadius: 16, padding: 32, height: "100%", background: "rgba(0,200,130,0.03)", border: "1px solid rgba(0,200,130,0.15)" }}>
                <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 24, color: green, fontFamily: mono }}>With sXOF</div>
                {["Amounts directly in CFA — understandable", "Native local pricing for e-commerce", "UX tailored for African users", "Crypto accounting in local currency", "Direct bridge crypto ↔ real economy"].map((t, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
                    <span style={{ marginTop: 4, fontSize: 14, color: green }}>✓</span>
                    <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 14 }}>{t}</span>
                  </div>
                ))}
              </div>
            </Anim>
          </div>
        </div>
      </section>

      {/* ─── VISION ─── */}
      <section style={{ padding: "96px 24px", maxWidth: 960, margin: "0 auto", textAlign: "center" }}>
        <Anim>{sectionTitle("Vision", "Towards a", "CFA on-chain ecosystem.")}</Anim>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))", gap: 20 }}>
          {[
            ["📱", "CFA Wallets", "Native CFA franc wallets"],
            ["🛒", "Merchant payments", "Accept crypto CFA in stores"],
            ["🔌", "Fintech integration", "Connect mobile money and crypto"],
            ["🌉", "Crypto ↔ real bridge", "Connect blockchain and local economy"],
          ].map(([icon, label, desc], i) => (
            <GlowCard key={i} delay={i * 0.1} className="glow-border">
              <div style={{ padding: 24, textAlign: "center" }}>
                <div style={{ fontSize: 30, marginBottom: 12, animation: `floatY 3s ease-in-out infinite`, animationDelay: `${i * 0.7}s` }}>{icon}</div>
                <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 14 }}>{label}</div>
                <div style={{ color: dimmer, fontSize: 13 }}>{desc}</div>
              </div>
            </GlowCard>
          ))}
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section id="faq" style={{ padding: "96px 24px", maxWidth: 720, margin: "0 auto" }}>
        <Anim>{sectionTitle("FAQ", "Frequently asked", "questions.")}</Anim>
        {[
          ["How is the sXOF price maintained?", "sXOF uses the official fixed exchange rate 1 EUR = 655.957 XOF combined with the Chainlink EUR/USD oracle. This mechanism guarantees a stable price without a fragile proprietary oracle."],
          ["Is sXOF 100% collateralized?", "Yes. Every sXOF in circulation is backed by 100% stablecoin collateral (USDC, DAI). No algorithm, no leverage."],
          ["Which blockchains does sXOF work on?", "sXOF is an ERC-20 token compatible with any Ethereum L2 (Arbitrum, Optimism, Base...). It can integrate with any DeFi protocol."],
          ["Is it legal?", "sXOF is an indexed token / unit of account — not an official currency or banking promise. Simpler architecture to defend legally for an MVP."],
          ["Why not just use USDC?", "Because the CFA is not the USD. African users think in CFA. sXOF eliminates mental conversion friction and offers a native local UX."],
        ].map(([q, a], i) => (
          <FAQItem key={i} q={q} a={a} delay={i * 0.1} />
        ))}
      </section>

      {/* ─── CTA ─── */}
      <section style={{ padding: "96px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,200,130,0.08) 0%, transparent 60%)" }} />
        <Anim>
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2 style={{ fontFamily: serif, fontSize: "clamp(2rem,5vw,3.5rem)", lineHeight: 1.15, marginBottom: 24 }}>
              The CFA franc deserves<br /><span className="shimmer-text" style={{ fontStyle: "italic" }}>its place on-chain.</span>
            </h2>
            <p style={{ maxWidth: 480, margin: "0 auto 40px", color: dim, lineHeight: 1.7 }}>
              sXOF brings the CFA franc to the blockchain in a simple, secure and understandable way, without inventing fragile mechanisms.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
              <a href="/docs/sXOF_Whitepaper.pdf" target="_blank" rel="noopener noreferrer" style={{
                padding: "14px 32px", borderRadius: 100, fontSize: 16, fontWeight: 600, textDecoration: "none",
                background: "linear-gradient(135deg,#00c882,#00a86b)", color: "#050a08", boxShadow: "0 0 30px rgba(0,200,130,0.3)",
              }}>Whitepaper</a>
              <a href="https://github.com/PoC-Community/rush-p2p-pool2026-xof" target="_blank" rel="noopener noreferrer" style={{
                padding: "14px 32px", borderRadius: 100, fontSize: 16, fontWeight: 500, textDecoration: "none",
                border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.8)",
              }}>GitHub</a>
              <a href="/app" style={{
                padding: "14px 32px", borderRadius: 100, fontSize: 16, fontWeight: 600, textDecoration: "none",
                background: "rgba(255,255,255,0.05)", color: "white", border: "1px solid rgba(0,200,130,0.3)",
              }}>🦊 Launch App</a>
            </div>
          </div>
        </Anim>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{ padding: "48px 24px", borderTop: `1px solid ${border}` }}>
        <div style={{ maxWidth: 1152, margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: mono, fontWeight: 700, color: green }}>s₣</span>
            <span style={{ fontWeight: 700 }}>sXOF</span>
          </div>
          <div style={{ display: "flex", gap: 24, fontSize: 14, color: dimmer }}>
            <a href="../docs/sXOF_Whitepaper.pdf" style={{ color: "inherit", textDecoration: "none" }}>Whitepaper</a>
            <a href="https://github.com/PoC-Community/rush-p2p-pool2026-xof" style={{ color: "inherit", textDecoration: "none" }}>GitHub</a>
            <a href="/app" style={{ color: "inherit", textDecoration: "none" }}>App</a>
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", fontFamily: mono }}>© 2025 sXOF Protocol</div>
        </div>
      </footer>
    </div>
  );
}

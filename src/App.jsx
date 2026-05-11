import { useState, useEffect, useRef } from "react";
import OptimizedVideo from "./components/OptimizedVideo";

const T = {
  blackVoid: "#050505",
  surface: "#0B0B0B",
  cementGrey: "#3A3A3A",
  boneWhite: "#E8E1D5",
  sterlingSilver: "#B7B7B7",
  bloodOxide: "#5A1111",
  exitYellow: "#D0A900",
};

const IMG = {
  hero: "/images/hero.png",
  track: "/images/track.png",
  jacket: "/images/jacket.png",
  cargo: "/images/cargo.png",
  autopilot: "/images/autopilot.png",
  cycle: "/images/cycle.png"
};


const SLUG_TO_IMG = {
  "the-cycle-tee": IMG.cycle,
  "autopilot-off-tee": IMG.autopilot,
  "exit-baggy-cargo": IMG.cargo,
  "the-break-jacket": IMG.jacket,
  "vintage-system-track-suit": IMG.track,
};

const PRODUCTS = [
  { id: "1", slug: "the-cycle-tee", name: "THE CYCLE TEE", styleCode: "F925-TEE-001", type: "OVERSIZED HEAVY COTTON TEE", price: 89, status: "available", colors: ["BLACK VOID", "BONE WHITE"], story: "The first uniform of the exit. Heavy cotton. Minimal front. Full signal on the back.", material: "280 GSM heavy cotton, pre-shrunk", fit: "Oversized" },
  { id: "2", slug: "autopilot-off-tee", name: "AUTOPILOT OFF TEE", styleCode: "F925-TEE-002", type: "OVERSIZED BLACK TEE", price: 89, status: "available", colors: ["BLACK VOID"], story: "A direct signal. No noise. Built for the moment you stop moving automatically.", material: "280 GSM heavy cotton, pre-shrunk", fit: "Oversized" },
  { id: "3", slug: "exit-baggy-cargo", name: "EXIT BAGGY CARGO", styleCode: "F925-BOT-001", type: "BAGGY UTILITY CARGO PANTS", price: 160, status: "waitlist", colors: ["WASHED BLACK"], story: "Utility for those building outside the loop. Wide-leg structure with hidden intent.", material: "Washed twill, heavy structure", fit: "Wide-leg / Relaxed" },
  { id: "4", slug: "the-break-jacket", name: "THE BREAK JACKET", styleCode: "F925-OUT-001", type: "BOXY WORKWEAR / BOMBER HYBRID", price: 220, status: "available", colors: ["BLACK VOID"], story: "The outer layer of Drop 01. Built like workwear. Marked like an exit document.", material: "Washed canvas / premium nylon", fit: "Boxy / Relaxed" },
  { id: "5", slug: "vintage-system-track-suit", name: "VINTAGE SYSTEM TRACK SUIT", styleCode: "F925-TS-001", type: "VINTAGE-INSPIRED TRACK SUIT", price: 190, status: "coming-soon", colors: ["BLACK VOID / BONE WHITE"], story: "A full system uniform. Vintage sport language, rebuilt for controlled exits.", material: "Vintage track nylon", fit: "Relaxed / 90s inspired" },
];

function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
}

function useIsMobile() {
  const [mobile, setMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const fn = () => setMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return mobile;
}

function BrokenCircle({ size = 40, stroke = 1.5, color = "#E8E1D5", opacity = 1, spin = false }) {
  const r = 16, cx = 20, cy = 20, gap = 58;
  const sa = (gap / 2) * (Math.PI / 180), ea = (360 - gap / 2) * (Math.PI / 180);
  const x1 = cx + r * Math.sin(sa), y1 = cy - r * Math.cos(sa);
  const x2 = cx + r * Math.sin(ea), y2 = cy - r * Math.cos(ea);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none"
      style={{ opacity, flexShrink: 0, animation: spin ? "spinSlow 18s linear infinite" : "none" }}>
      <path d={`M ${x1} ${y1} A ${r} ${r} 0 1 1 ${x2} ${y2}`} stroke={color} strokeWidth={stroke} strokeLinecap="round" />
    </svg>
  );
}

function NoiseOverlay() {
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1, opacity: 0.03,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    backgroundSize: "200px 200px" }} />;
}

function GridLines() {
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1,
    backgroundImage: `linear-gradient(#3A3A3A15 1px, transparent 1px), linear-gradient(90deg, #3A3A3A15 1px, transparent 1px)`,
    backgroundSize: "48px 48px" }} />;
}

function TechLabel({ children, color = "#B7B7B7" }) {
  return <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.16em", textTransform: "uppercase", color, lineHeight: 1 }}>{children}</span>;
}

function StatusBadge({ status, small = false }) {
  const map = { available: ["#E8E1D5","AVAILABLE"], waitlist: ["#D0A900","WAITLIST"], "coming-soon": ["#B7B7B7","SOON"], "sold-out": ["#5A1111","SOLD OUT"] };
  const [color, label] = map[status] || map.available;
  return <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: small ? "0.48rem" : "0.55rem", letterSpacing: "0.1em", textTransform: "uppercase", color, border: `1px solid ${color}55`, padding: small ? "2px 5px" : "3px 7px", whiteSpace: "nowrap" }}>{label}</span>;
}

function Btn({ children, variant = "primary", onClick, style = {}, disabled = false }) {
  const [hov, setHov] = useState(false);
  const base = { display: "flex", alignItems: "center", justifyContent: "center", padding: "14px 22px", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", cursor: disabled ? "not-allowed" : "pointer", border: "1px solid", transition: "all 0.15s", userSelect: "none", WebkitTapHighlightColor: "transparent", flexShrink: 0 };
  const vs = {
    primary: { background: disabled ? "#2a2a2a" : hov ? "#B7B7B7" : "#E8E1D5", color: disabled ? "#3A3A3A" : "#050505", borderColor: disabled ? "#3A3A3A" : "#E8E1D5" },
    secondary: { background: "transparent", color: hov ? "#E8E1D5" : "#B7B7B7", borderColor: hov ? "#E8E1D5" : "#3A3A3A99" },
    ghost: { background: "transparent", color: hov ? "#E8E1D5" : "#B7B7B7", border: "none", padding: "8px 0" },
  };
  return <button onClick={disabled ? undefined : onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{ ...base, ...vs[variant], ...style }}>{children}</button>;
}

function Reveal({ children, delay = 0 }) {
  const [ref, inView] = useInView();
  return <div ref={ref} style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s` }}>{children}</div>;
}

function ProductImg({ slug, height, aspectRatio = null, objectPos = "center top", style = {} }) {
  const src = SLUG_TO_IMG[slug];
  const [loaded, setLoaded] = useState(false);
  const containerStyle = aspectRatio
    ? { aspectRatio, background: "#0D0D0D", position: "relative", overflow: "hidden", width: "100%", ...style }
    : { height: height || 260, background: "#0D0D0D", position: "relative", overflow: "hidden", ...style };
  return (
    <div style={containerStyle}>
      {!loaded && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><BrokenCircle size={28} stroke={1} color="#3A3A3A" opacity={0.6} spin /></div>}
      <img src={src} alt="" onLoad={() => setLoaded(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: objectPos, opacity: loaded ? 1 : 0, transition: "opacity 0.35s ease", display: "block" }} />
    </div>
  );
}

function ProductImgFull({ slug, style = {} }) {
  const src = SLUG_TO_IMG[slug];
  const [loaded, setLoaded] = useState(false);
  return (
    <div style={{ background: "#070707", position: "relative", ...style }}>
      {!loaded && <div style={{ position: "absolute", inset: 0, minHeight: 300, display: "flex", alignItems: "center", justifyContent: "center" }}><BrokenCircle size={40} stroke={1} color="#3A3A3A" opacity={0.5} spin /></div>}
      <img src={src} alt="" onLoad={() => setLoaded(true)}
        style={{ width: "100%", display: "block", opacity: loaded ? 1 : 0, transition: "opacity 0.35s ease" }} />
    </div>
  );
}

function Marquee() {
  const items = ["BREAK THE CYCLE","NOT AGAINST WORK. AGAINST AUTOPILOT.","OWN YOUR TIME","CREATE THE EXIT","STILL BUILDING","BUILT OUTSIDE THE SYSTEM"];
  const rep = [...items, ...items];
  return (
    <div style={{ overflow: "hidden", borderTop: "1px solid #3A3A3A30", borderBottom: "1px solid #3A3A3A30", padding: "12px 0", background: "#0B0B0B" }}>
      <div style={{ display: "flex", animation: "marquee 36s linear infinite", width: "max-content" }}>
        {rep.map((t, i) => (
          <span key={i} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.14em", color: "#B7B7B7", textTransform: "uppercase", paddingRight: "48px", whiteSpace: "nowrap" }}>
            {t} <span style={{ color: "#3A3A3A" }}>â—‡</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function ProductCard({ product, onSelect }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} onClick={() => onSelect(product)}
      style={{ background: "#0B0B0B", border: `1px solid ${hov ? "#3A3A3A80" : "#3A3A3A28"}`, cursor: "pointer", transition: "border-color 0.25s" }}>
      <div style={{ overflow: "hidden" }}>
        <div style={{ transform: hov ? "scale(1.025)" : "scale(1)", transition: "transform 0.6s ease" }}>
          <ProductImg slug={product.slug} aspectRatio="4/5" objectPos="center top" />
        </div>
      </div>
      <div style={{ padding: "13px 13px 15px", borderTop: "1px solid #3A3A3A20" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7, gap: 8 }}>
          <TechLabel color="#3A3A3A">{product.styleCode}</TechLabel>
          <StatusBadge status={product.status} />
        </div>
        <div style={{ fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: "1.05rem", fontWeight: 800, color: "#E8E1D5", letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 4 }}>{product.name}</div>
        <TechLabel color="#B7B7B780">{product.type}</TechLabel>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 9 }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.82rem", color: "#E8E1D5" }}>${product.price}</span>
          <TechLabel color="#3A3A3A">{product.colors[0]}</TechLabel>
        </div>
      </div>
    </div>
  );
}

function Header({ page, setPage, cartCount, setCartOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  useEffect(() => { const fn = () => setScrolled(window.scrollY > 60); window.addEventListener("scroll", fn); return () => window.removeEventListener("scroll", fn); }, []);
  useEffect(() => { document.body.style.overflow = menuOpen ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [menuOpen]);
  const nav = [["DROP 01","drop"],["MANIFESTO","manifesto"],["PRODUCTS","products"],["WAITLIST","waitlist"]];
  return (
    <>
      <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: scrolled ? "#050505F4" : "transparent", backdropFilter: scrolled ? "blur(12px)" : "none", borderBottom: `1px solid ${scrolled ? "#3A3A3A35" : "transparent"}`, transition: "all 0.3s" }}>
        <div style={{ padding: "0 16px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={() => { setPage("home"); setMenuOpen(false); }} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: "1.35rem", fontWeight: 900, letterSpacing: "0.06em", color: "#E8E1D5", textTransform: "uppercase", padding: 0 }}>F.925</button>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {!isMobile && (
              <nav style={{ display: "flex", gap: 24, marginRight: 16 }}>
                {nav.map(([label, p]) => <button key={p} onClick={() => setPage(p)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6rem", letterSpacing: "0.14em", color: page === p ? "#E8E1D5" : "#B7B7B7", textTransform: "uppercase", transition: "color 0.15s" }}>{label}</button>)}
              </nav>
            )}
            <button onClick={() => setCartOpen(true)} style={{ background: "none", border: "1px solid #3A3A3A50", cursor: "pointer", padding: "7px 12px", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6rem", letterSpacing: "0.12em", color: "#E8E1D5", textTransform: "uppercase", display: "flex", gap: 7, alignItems: "center" }}>
              CART {cartCount > 0 && <span style={{ background: "#D0A900", color: "#050505", borderRadius: "50%", width: 15, height: 15, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.55rem", fontWeight: 700 }}>{cartCount}</span>}
            </button>
            {isMobile && (
              <button onClick={() => setMenuOpen(v => !v)} style={{ background: "none", border: "none", cursor: "pointer", padding: "6px 4px", display: "flex", flexDirection: "column", gap: 5, minWidth: 28 }}>
                <span style={{ width: 20, height: 1, background: "#E8E1D5", display: "block", transition: "all 0.25s", transform: menuOpen ? "rotate(45deg) translate(4px,4px)" : "none" }} />
                <span style={{ width: 20, height: 1, background: "#E8E1D5", display: "block", transition: "all 0.25s", opacity: menuOpen ? 0 : 1 }} />
                <span style={{ width: 20, height: 1, background: "#E8E1D5", display: "block", transition: "all 0.25s", transform: menuOpen ? "rotate(-45deg) translate(4px,-4px)" : "none" }} />
              </button>
            )}
          </div>
        </div>
      </header>
      {isMobile && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99, background: "#050505", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: menuOpen ? "translateX(0)" : "translateX(100%)", transition: "transform 0.32s cubic-bezier(.4,0,.2,1)" }}>
          <NoiseOverlay />
          {nav.map(([label, p]) => <button key={p} onClick={() => { setPage(p); setMenuOpen(false); }} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: "3.2rem", fontWeight: 900, letterSpacing: "0.04em", color: "#E8E1D5", textTransform: "uppercase", padding: "14px 0", width: "100%", textAlign: "center", borderBottom: "1px solid #3A3A3A20" }}>{label}</button>)}
          <div style={{ marginTop: 40 }}><TechLabel color="#3A3A3A">SYSTEM EXIT UNIT</TechLabel></div>
        </div>
      )}
    </>
  );
}

function CartDrawer({ open, onClose, cart, updateQty, removeItem }) {
  const isMobile = useIsMobile();
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const ds = isMobile
    ? { position: "fixed", bottom: 0, left: 0, right: 0, height: "85vh", borderRadius: "12px 12px 0 0", transform: open ? "translateY(0)" : "translateY(100%)", borderTop: "1px solid #3A3A3A35" }
    : { position: "fixed", top: 0, right: 0, bottom: 0, width: 380, transform: open ? "translateX(0)" : "translateX(100%)", borderLeft: "1px solid #3A3A3A35" };
  return (
    <>
      {open && <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "#000000B0", zIndex: 199 }} />}
      <div style={{ ...ds, background: "#0B0B0B", zIndex: 200, transition: "transform 0.32s cubic-bezier(.4,0,.2,1)", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #3A3A3A25", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <TechLabel color="#E8E1D5">CART / DROP 01</TechLabel>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#B7B7B7", fontSize: "1.1rem" }}>âœ•</button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", WebkitOverflowScrolling: "touch" }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <BrokenCircle size={40} color="#3A3A3A" />
              <div style={{ marginTop: 20, fontFamily: "'Barlow Condensed',sans-serif", fontSize: "1.2rem", color: "#B7B7B7", letterSpacing: "0.04em" }}>YOUR CART IS EMPTY</div>
              <div style={{ marginTop: 8 }}><TechLabel color="#3A3A3A">NO PIECES SELECTED YET.</TechLabel></div>
            </div>
          ) : cart.map(item => (
            <div key={item.id} style={{ display: "flex", gap: 14, borderBottom: "1px solid #3A3A3A18", paddingBottom: 18, marginBottom: 18 }}>
              <div style={{ width: 68, height: 68, flexShrink: 0, overflow: "hidden", background: "#111" }}>
                <img src={SLUG_TO_IMG[item.slug]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                  <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: "0.9rem", fontWeight: 700, color: "#E8E1D5", textTransform: "uppercase" }}>{item.name}</div>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.78rem", color: "#E8E1D5", flexShrink: 0 }}>${item.price * item.qty}</span>
                </div>
                <TechLabel color="#B7B7B7">{item.size} / {item.color}</TechLabel>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", border: "1px solid #3A3A3A40" }}>
                    <button onClick={() => updateQty(item.id, item.qty - 1)} style={{ background: "none", border: "none", cursor: "pointer", color: "#B7B7B7", padding: "6px 12px", fontSize: "1rem", lineHeight: 1 }}>âˆ’</button>
                    <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.72rem", color: "#E8E1D5", padding: "0 8px" }}>{item.qty}</span>
                    <button onClick={() => updateQty(item.id, item.qty + 1)} style={{ background: "none", border: "none", cursor: "pointer", color: "#B7B7B7", padding: "6px 12px", fontSize: "1rem", lineHeight: 1 }}>+</button>
                  </div>
                  <button onClick={() => removeItem(item.id)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.56rem", letterSpacing: "0.12em", color: "#5A1111", textTransform: "uppercase" }}>REMOVE</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div style={{ padding: "16px 20px", borderTop: "1px solid #3A3A3A25" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <TechLabel color="#B7B7B7">SUBTOTAL</TechLabel>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.88rem", color: "#E8E1D5" }}>${total}</span>
            </div>
            <Btn style={{ width: "100%", padding: "15px" }}>CHECKOUT</Btn>
          </div>
        )}
      </div>
    </>
  );
}

function WaitlistForm() {
  const [email, setEmail] = useState(""), [size, setSize] = useState(""), [piece, setPiece] = useState("");
  const [status, setStatus] = useState("idle"), [emailErr, setEmailErr] = useState("");
  const valid = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const submit = e => { e?.preventDefault(); if (!valid(email)) { setEmailErr("Enter a valid email address."); return; } setEmailErr(""); setStatus("loading"); setTimeout(() => setStatus("success"), 1400); };
  if (status === "success") return (
    <div style={{ textAlign: "center", border: "1px solid #3A3A3A25", padding: "36px 24px", background: "#090909" }}>
      <BrokenCircle size={36} color="#D0A900" />
      <div style={{ marginTop: 16, fontFamily: "'Barlow Condensed',sans-serif", fontSize: "1.4rem", fontWeight: 700, color: "#E8E1D5", letterSpacing: "0.04em" }}>YOU'RE ON THE LIST.</div>
      <div style={{ marginTop: 8 }}><TechLabel color="#B7B7B7">DROP 01 ACCESS WILL BE SENT FIRST.</TechLabel></div>
    </div>
  );
  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <div>
        <input type="email" placeholder="EMAIL ADDRESS *" value={email} onChange={e => setEmail(e.target.value)}
          onBlur={() => { if (email && !valid(email)) setEmailErr("Enter a valid email address."); else setEmailErr(""); }}
          style={{ width: "100%", background: "#090909", border: `1px solid ${emailErr ? "#5A1111" : "#3A3A3A35"}`, padding: "15px 16px", color: "#E8E1D5", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.7rem", letterSpacing: "0.08em", outline: "none", boxSizing: "border-box" }} />
        {emailErr && <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.58rem", color: "#5A1111", marginTop: 5 }}>{emailErr}</div>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
        <select value={size} onChange={e => setSize(e.target.value)} style={{ background: "#090909", border: "1px solid #3A3A3A35", padding: "13px 14px", color: size ? "#E8E1D5" : "#3A3A3A", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.65rem", letterSpacing: "0.08em", outline: "none" }}>
          <option value="">SIZE</option>
          {["XS","S","M","L","XL","XXL"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={piece} onChange={e => setPiece(e.target.value)} style={{ background: "#090909", border: "1px solid #3A3A3A35", padding: "13px 14px", color: piece ? "#E8E1D5" : "#3A3A3A", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.65rem", letterSpacing: "0.08em", outline: "none" }}>
          <option value="">PIECE</option>
          {PRODUCTS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <Btn style={{ width: "100%", padding: "15px", marginTop: 2 }} onClick={submit}>{status === "loading" ? "JOINING..." : "JOIN WAITLIST"}</Btn>
    </form>
  );
}

function ShatteredText({ heroVisible, children }) {
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div className={`shatter-layer base ${heroVisible ? 'cracked' : ''}`}>
        {children}
      </div>
      <div className={`shatter-layer top ${heroVisible ? 'cracked' : ''}`} aria-hidden="true">
        {children}
      </div>
      <div className={`shatter-layer bottom ${heroVisible ? 'cracked' : ''}`} aria-hidden="true">
        {children}
      </div>
      <svg 
        viewBox="0 0 100 100" 
        preserveAspectRatio="none" 
        style={{ 
          position: "absolute", 
          inset: 0, 
          width: "100%", 
          height: "100%", 
          pointerEvents: "none", 
          zIndex: 10,
          opacity: heroVisible ? 1 : 0,
          transition: "opacity 0.1s 1.2s"
        }}
      >
        <polyline 
          points="0,5 20,15 15,35 45,45 35,65 65,75 55,95 70,100" 
          fill="none" 
          stroke="#E8E1D5" 
          strokeWidth="0.5"
          className={heroVisible ? "crack-line" : ""}
        />
      </svg>
    </div>
  );
}

function HomePage({ setPage }) {
  const [heroVisible, setHeroVisible] = useState(false);
  const isMobile = useIsMobile();
  useEffect(() => { setTimeout(() => setHeroVisible(true), 100); }, []);

  return (
    <div>
      {/* â”€â”€ HERO with real photo background â”€â”€ */}
      <section style={{ minHeight: "100svh", display: "flex", flexDirection: "column", justifyContent: "flex-end", position: "relative", overflow: "hidden", paddingBottom: isMobile ? 56 : 80 }}>
        {/* Hero background video */}
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <OptimizedVideo
            desktopMp4="/images/f925.mp4"
            mobileMp4="/images/f925.mp4"
            posterDesktop={IMG.hero}
            posterMobile={IMG.hero}
            priority={true}
            objectPosition={isMobile ? "70% center" : "center center"}
            style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }}
          />
          {/* Dark overlay â€” heavier on left for text legibility */}
          <div style={{ position: "absolute", inset: 0, background: isMobile
            ? "linear-gradient(to top, #050505 35%, #050505cc 55%, #05050580 75%, transparent 100%)"
            : "linear-gradient(to right, #050505 38%, #050505cc 55%, #05050560 72%, transparent 100%), linear-gradient(to top, #050505 20%, transparent 60%)" }} />
        </div>

        <GridLines />
        <NoiseOverlay />

        {/* Content */}
        <div style={{ position: "relative", zIndex: 2, padding: isMobile ? "0 16px" : "0 48px", maxWidth: 1400, margin: "0 auto", width: "100%" }}>
          <div style={{ opacity: heroVisible ? 1 : 0, transition: "opacity 0.5s ease 0.3s", marginBottom: 16 }}>
            <TechLabel color="#B7B7B7">F.925 / SYSTEM EXIT UNIT</TechLabel>
          </div>
          <h1 style={{ margin: "0 0 22px", fontFamily: "'Barlow Condensed','Arial Narrow',Impact,sans-serif", fontSize: isMobile ? "clamp(5rem, 26vw, 8rem)" : "clamp(6rem, 16vw, 13rem)", fontWeight: 900, lineHeight: 0.84, letterSpacing: "-0.01em", color: "#E8E1D5", textTransform: "uppercase", opacity: heroVisible ? 1 : 0, transform: heroVisible ? "none" : "translateY(60px)", transition: "all 0.9s cubic-bezier(.16,1,.3,1) 0.5s" }}>
            <ShatteredText heroVisible={heroVisible}>
              BREAK<br />THE<br />CYCLE
            </ShatteredText>
          </h1>
          <div style={{ opacity: heroVisible ? 1 : 0, transition: "opacity 0.7s ease 1.1s", marginBottom: 32 }}>
            <p style={{ margin: 0, fontFamily: "'JetBrains Mono',monospace", fontSize: isMobile ? "0.62rem" : "0.8rem", letterSpacing: "0.14em", color: "#B7B7B7", textTransform: "uppercase" }}>NOT AGAINST WORK. AGAINST AUTOPILOT.</p>
            <p style={{ margin: "8px 0 0", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.56rem", color: "#3A3A3A", letterSpacing: "0.1em", textTransform: "uppercase", lineHeight: 1.7 }}>DROP 01 â€” THE UNIFORM FOR THOSE BUILDING OUTSIDE THE LOOP.</p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", opacity: heroVisible ? 1 : 0, transition: "opacity 0.7s ease 1.4s" }}>
            <Btn onClick={() => setPage("drop")} style={{ flex: isMobile ? 1 : "none" }}>ENTER DROP 01</Btn>
            <Btn variant="secondary" onClick={() => setPage("waitlist")} style={{ flex: isMobile ? 1 : "none" }}>JOIN WAITLIST</Btn>
          </div>
        </div>
      </section>

      <Marquee />

      {/* â”€â”€ PRODUCT LINEUP â”€â”€ */}
      <section style={{ background: "#050505", padding: isMobile ? "40px 12px" : "100px 32px" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          <Reveal>
            <div style={{ marginBottom: isMobile ? 16 : 28, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <div>
                <TechLabel color="#3A3A3A">DROP 01 / ARCHIVE</TechLabel>
                <h2 style={{ margin: "6px 0 0", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "1.5rem" : "clamp(2rem,4vw,3rem)", fontWeight: 800, color: "#E8E1D5", textTransform: "uppercase" }}>THE PIECES</h2>
              </div>
              <Btn variant="secondary" onClick={() => setPage("products")} style={{ fontSize: "0.55rem", padding: "7px 11px" }}>ALL â†’</Btn>
            </div>
          </Reveal>

          {/* 2-col compact grid on mobile, 5-col on desktop */}
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(5,1fr)", gap: isMobile ? 2 : 2 }}>
            {PRODUCTS.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.04}>
                {isMobile ? (
                  /* Compact mobile card */
                  <div onClick={() => setPage("pdp:" + p.slug)} style={{ cursor: "pointer", background: "#0B0B0B", border: "1px solid #3A3A3A28" }}>
                    <ProductImg slug={p.slug} aspectRatio="4/5" objectPos="center top" />
                    <div style={{ padding: "8px 10px 10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4, gap: 4 }}>
                        <TechLabel color="#3A3A3A">{p.styleCode}</TechLabel>
                        <StatusBadge status={p.status} small />
                      </div>
                      <div style={{ fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: "0.85rem", fontWeight: 800, color: "#E8E1D5", textTransform: "uppercase", lineHeight: 1.1, marginBottom: 4 }}>{p.name}</div>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.7rem", color: "#E8E1D5" }}>${p.price}</span>
                    </div>
                  </div>
                ) : (
                  <ProductCard product={p} onSelect={() => setPage("pdp:" + p.slug)} />
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* â”€â”€ MANIFESTO â”€â”€ */}
      <section style={{ background: "#0B0B0B", padding: isMobile ? "64px 16px" : "120px 32px", borderTop: "1px solid #3A3A3A18" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          <Reveal>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 36 : 72, alignItems: "start" }}>
              <h2 style={{ margin: 0, fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(2.8rem,12vw,5rem)" : "clamp(2.5rem,6vw,5rem)", fontWeight: 900, lineHeight: 0.88, color: "#E8E1D5", textTransform: "uppercase" }}>
                NOT AGAINST WORK.<br />AGAINST<br />AUTOPILOT.
              </h2>
              <div style={{ borderTop: isMobile ? "1px solid #3A3A3A20" : "none", paddingTop: isMobile ? 28 : 0, borderLeft: isMobile ? "none" : "1px solid #3A3A3A30", paddingLeft: isMobile ? 0 : 40 }}>
                <div style={{ border: "1px solid #3A3A3A22", padding: "22px", background: "#0A0A0A" }}>
                  <TechLabel color="#3A3A3A">F.925 / POSITION</TechLabel>
                  <p style={{ margin: "12px 0 0", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.68rem", lineHeight: 1.9, color: "#B7B7B7" }}>F.925 is not an escape fantasy. It is a uniform for intentional living. Work is not the enemy. Automatic living is.</p>
                  <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8 }}>
                    {["OWN YOUR TIME","CREATE THE EXIT","STILL BUILDING"].map(t => (
                      <div key={t} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <BrokenCircle size={9} stroke={1.5} color="#D0A900" />
                        <TechLabel color="#B7B7B7">{t}</TechLabel>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ marginTop: 18 }}><Btn variant="ghost" onClick={() => setPage("manifesto")}>READ MANIFESTO â†’</Btn></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* â”€â”€ SYMBOL â”€â”€ */}
      <section style={{ background: "#050505", padding: isMobile ? "64px 16px" : "120px 32px", borderTop: "1px solid #3A3A3A18" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <BrokenCircle size={44} stroke={1.1} color="#E8E1D5" />
              <h2 style={{ margin: "14px 0 12px", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(2rem,9vw,3.5rem)" : "clamp(2rem,5vw,3.5rem)", fontWeight: 800, color: "#E8E1D5", textTransform: "uppercase" }}>THE MARK</h2>
              <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.66rem", color: "#B7B7B7", maxWidth: 480, margin: "0 auto", lineHeight: 1.95 }}>The circle is the loop. The break is the exit. F.925 uses the broken circle as a reminder: the system repeats until you interrupt it.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: 2 }}>
              {[["THE LOOP","Routine. Repetition. Default settings. The path you didn't choose."],["THE BREAK","Awareness. Decision. Interruption. The moment the pattern becomes visible."],["THE EXIT","Ownership. Discipline. Time reclaimed from default settings."]].map(([title, body]) => (
                <div key={title} style={{ background: "#090909", border: "1px solid #3A3A3A18", padding: "26px 22px" }}>
                  <TechLabel color="#D0A900">{title}</TechLabel>
                  <p style={{ margin: "10px 0 0", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.66rem", color: "#B7B7B7", lineHeight: 1.9 }}>{body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* â”€â”€ WAITLIST â”€â”€ */}
      <section style={{ background: "#0B0B0B", padding: isMobile ? "64px 16px" : "120px 32px", borderTop: "1px solid #3A3A3A18" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 36 }}>
              <TechLabel color="#D0A900">FIRST ACCESS</TechLabel>
              <h2 style={{ margin: "12px 0", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(2rem,9vw,3.5rem)" : "clamp(2rem,5vw,3.5rem)", fontWeight: 800, color: "#E8E1D5", textTransform: "uppercase" }}>ENTER THE EXIT LIST</h2>
              <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.63rem", color: "#B7B7B7", lineHeight: 1.9 }}>Get first access to Drop 01 before the public release.</p>
            </div>
            <WaitlistForm />
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function ProductsPage({ setPage }) {
  const [filter, setFilter] = useState("ALL");
  const isMobile = useIsMobile();
  const cats = ["ALL","TEES","PANTS","OUTERWEAR","TRACKSUIT"];
  const fm = { TEES: "TEE", PANTS: "CARGO", OUTERWEAR: "JACKET", TRACKSUIT: "TRACK" };
  const filtered = filter === "ALL" ? PRODUCTS : PRODUCTS.filter(p => p.styleCode.includes(fm[filter]) || p.type.toUpperCase().includes(fm[filter]));
  return (
    <div style={{ paddingTop: 56, background: "#050505", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: isMobile ? "36px 16px" : "60px 32px" }}>
        <Reveal>
          <TechLabel color="#3A3A3A">F.925 / DROP 01 ARCHIVE</TechLabel>
          <h1 style={{ margin: "10px 0 28px", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(3rem,14vw,6rem)" : "clamp(2.5rem,7vw,6rem)", fontWeight: 900, lineHeight: 0.88, color: "#E8E1D5", textTransform: "uppercase" }}>ALL PIECES</h1>
        </Reveal>
        <Reveal delay={0.08}>
          <div style={{ display: "flex", gap: 2, marginBottom: 32, flexWrap: "wrap" }}>
            {cats.map(c => <button key={c} onClick={() => setFilter(c)} style={{ background: filter === c ? "#E8E1D5" : "transparent", border: `1px solid ${filter === c ? "#E8E1D5" : "#3A3A3A35"}`, padding: "9px 13px", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.58rem", letterSpacing: "0.12em", color: filter === c ? "#050505" : "#B7B7B7", cursor: "pointer", textTransform: "uppercase", transition: "all 0.15s" }}>{c}</button>)}
          </div>
        </Reveal>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: 60 }}>
            <BrokenCircle size={40} color="#3A3A3A" />
            <div style={{ marginTop: 18, fontFamily: "'Barlow Condensed',sans-serif", fontSize: "1.4rem", color: "#B7B7B7" }}>NO PIECES MATCH.</div>
            <div style={{ marginTop: 14 }}><Btn variant="secondary" onClick={() => setFilter("ALL")}>RESET FILTERS</Btn></div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(auto-fill,minmax(260px,1fr))", gap: 2 }}>
            {filtered.map((p, i) => <Reveal key={p.id} delay={i * 0.05}><ProductCard product={p} onSelect={() => setPage("pdp:" + p.slug)} /></Reveal>)}
          </div>
        )}
      </div>
    </div>
  );
}

function PDPPage({ slug, setPage, addToCart }) {
  const product = PRODUCTS.find(p => p.slug === slug);
  const [selColor, setSelColor] = useState(""), [selSize, setSelSize] = useState(""), [added, setAdded] = useState(false);
  const isMobile = useIsMobile();
  if (!product) return <div style={{ paddingTop: 56, background: "#050505", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><Btn onClick={() => setPage("products")}>BACK TO ARCHIVE</Btn></div>;
  const canAdd = selColor && selSize;
  const handleAdd = () => { if (!canAdd) return; addToCart({ id: `${product.id}-${selColor}-${selSize}`, slug: product.slug, name: product.name, styleCode: product.styleCode, price: product.price, color: selColor, size: selSize, qty: 1 }); setAdded(true); setTimeout(() => setAdded(false), 2200); };
  return (
    <div style={{ paddingTop: 56, background: "#050505", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: isMobile ? "20px 16px 100px" : "40px 32px" }}>
        <button onClick={() => setPage("products")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.58rem", letterSpacing: "0.12em", color: "#B7B7B7", textTransform: "uppercase", marginBottom: 18, padding: 0 }}>â† DROP 01 / {product.styleCode}</button>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 20 : 64 }}>
          <ProductImgFull slug={product.slug} style={{ border: "1px solid #3A3A3A20" }} />
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}><StatusBadge status={product.status} /><TechLabel color="#3A3A3A">{product.styleCode}</TechLabel></div>
            <h1 style={{ margin: "0 0 6px", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(2rem,9vw,3rem)" : "clamp(2rem,4vw,3.2rem)", fontWeight: 900, lineHeight: 0.9, color: "#E8E1D5", textTransform: "uppercase" }}>{product.name}</h1>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "1rem", color: "#E8E1D5", marginBottom: 16 }}>${product.price}</div>
            <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.67rem", lineHeight: 1.9, color: "#B7B7B7", marginBottom: 24 }}>{product.story}</p>
            <div style={{ marginBottom: 20 }}>
              <TechLabel color="#B7B7B7">COLORWAY{selColor ? ` / ${selColor}` : ""}</TechLabel>
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                {product.colors.map(c => <button key={c} onClick={() => setSelColor(c)} style={{ padding: "9px 12px", border: `1px solid ${selColor === c ? "#E8E1D5" : "#3A3A3A40"}`, background: "transparent", cursor: "pointer", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.58rem", letterSpacing: "0.1em", color: selColor === c ? "#E8E1D5" : "#B7B7B7", textTransform: "uppercase", transition: "all 0.15s" }}>{c}</button>)}
              </div>
            </div>
            <div style={{ marginBottom: 24 }}>
              <TechLabel color="#B7B7B7">SIZE{selSize ? ` / ${selSize}` : ""}</TechLabel>
              <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                {["XS","S","M","L","XL","XXL"].map(s => <button key={s} onClick={() => setSelSize(s)} style={{ width: 44, height: 44, border: `1px solid ${selSize === s ? "#E8E1D5" : "#3A3A3A40"}`, background: selSize === s ? "#E8E1D5" : "transparent", cursor: "pointer", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6rem", color: selSize === s ? "#050505" : "#B7B7B7", transition: "all 0.15s" }}>{s}</button>)}
              </div>
              {!selSize && <div style={{ marginTop: 8 }}><TechLabel color="#3A3A3A">SELECT A SIZE TO CONTINUE.</TechLabel></div>}
            </div>
            {!isMobile && <Btn onClick={handleAdd} disabled={!canAdd} style={{ width: "100%", padding: "15px" }}>{added ? "ADDED TO CART." : product.status === "waitlist" ? "JOIN WAITLIST" : "ADD TO CART"}</Btn>}
            <div style={{ marginTop: 24, borderTop: "1px solid #3A3A3A18", paddingTop: 20 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                {[["FIT",product.fit],["MATERIAL",product.material],["DROP","DROP 01"],["CODE",product.styleCode]].map(([k,v]) => (
                  <div key={k} style={{ padding: "11px 13px", background: "#090909", border: "1px solid #3A3A3A12" }}>
                    <TechLabel color="#3A3A3A">{k}</TechLabel>
                    <div style={{ marginTop: 5, fontFamily: "'JetBrains Mono',monospace", fontSize: "0.62rem", color: "#E8E1D5", lineHeight: 1.4 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {isMobile && (
        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#0B0B0BF8", backdropFilter: "blur(8px)", borderTop: "1px solid #3A3A3A30", padding: "12px 16px", zIndex: 50 }}>
          <Btn onClick={handleAdd} disabled={!canAdd} style={{ width: "100%", padding: "14px" }}>{added ? "ADDED." : !selColor || !selSize ? "SELECT SIZE & COLOR" : "ADD TO CART"}</Btn>
        </div>
      )}
    </div>
  );
}

function ManifestoPage({ setPage }) {
  const isMobile = useIsMobile();
  const sections = [["THE PROBLEM","Most people are not lazy. They are looped. Wake up, work, scroll, repeat. F.925 is built for the moment you notice the pattern."],["THE POSITION","We are not against work. We are against living without authorship."],["THE EXIT","The exit is not found. It is built. Through discipline, ownership, and time reclaimed from default settings."],["THE UNIFORM","Drop 01 is the first uniform of the System Exit Unit. Minimal front. Full signal beneath the surface."]];
  return (
    <div style={{ paddingTop: 56, background: "#050505", minHeight: "100vh" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: isMobile ? "44px 16px 80px" : "80px 32px 120px" }}>
        <Reveal><TechLabel color="#3A3A3A">F.925 / BRAND STATEMENT</TechLabel>
          <h1 style={{ margin: "16px 0 52px", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(3.2rem,15vw,7rem)" : "clamp(3rem,9vw,7rem)", fontWeight: 900, lineHeight: 0.85, color: "#E8E1D5", textTransform: "uppercase" }}>NOT AGAINST<br />WORK.<br />AGAINST<br />AUTOPILOT.</h1>
        </Reveal>
        {sections.map(([title, body], i) => (
          <Reveal key={title} delay={i * 0.08}>
            <div style={{ marginBottom: 52, paddingLeft: 20, borderLeft: "1px solid #3A3A3A28" }}>
              <TechLabel color="#D0A900">{title}</TechLabel>
              <p style={{ margin: "12px 0 0", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.7rem", lineHeight: 2, color: "#B7B7B7" }}>{body}</p>
            </div>
          </Reveal>
        ))}
        <Reveal>
          <div style={{ textAlign: "center", padding: "44px 0" }}>
            <BrokenCircle size={34} color="#E8E1D5" stroke={1} />
            <div style={{ margin: "18px 0", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(2.4rem,11vw,4rem)" : "clamp(2rem,5vw,4rem)", fontWeight: 900, color: "#E8E1D5", textTransform: "uppercase" }}>BREAK THE CYCLE.</div>
            <Btn onClick={() => setPage("drop")}>ENTER DROP 01</Btn>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

function DropPage({ setPage }) {
  const isMobile = useIsMobile();
  const [openFaq, setOpenFaq] = useState(null);
  const faq = [["WHEN DOES DROP 01 RELEASE?","Release timing will be announced to the waitlist first."],["WILL ITEMS RESTOCK?","Restocks are not guaranteed. Production stays controlled."],["WHAT IS THE FIT?","Most pieces are oversized, boxy, or relaxed. Check each product page for exact notes."],["WHERE DO YOU SHIP?","Shipping regions will be confirmed at launch. Join the waitlist for updates."]];
  return (
    <div style={{ paddingTop: 56, background: "#050505", minHeight: "100vh" }}>
      <section style={{ padding: isMobile ? "44px 16px 36px" : "80px 32px 60px", position: "relative", overflow: "hidden" }}>
        <GridLines />
        <div style={{ maxWidth: 1400, margin: "0 auto", position: "relative", zIndex: 2 }}>
          <Reveal>
            <TechLabel color="#D0A900">DROP 01</TechLabel>
            <h1 style={{ margin: "12px 0", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(4rem,20vw,9rem)" : "clamp(3rem,10vw,9rem)", fontWeight: 900, lineHeight: 0.85, color: "#E8E1D5", textTransform: "uppercase" }}>BREAK<br />THE CYCLE</h1>
            <p style={{ margin: "18px 0 28px", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.66rem", color: "#B7B7B7", lineHeight: 1.9, maxWidth: 400 }}>The first F.925 release. Built for those who refuse autopilot.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Btn onClick={() => setPage("products")} style={{ flex: isMobile ? 1 : "none" }}>SHOP DROP 01</Btn>
              <Btn variant="secondary" onClick={() => setPage("waitlist")} style={{ flex: isMobile ? 1 : "none" }}>JOIN WAITLIST</Btn>
            </div>
          </Reveal>
        </div>
      </section>
      <section style={{ padding: isMobile ? "0 0 72px" : "0 32px 120px" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          {isMobile ? (
            <div style={{ display: "flex", gap: 2, overflowX: "auto", scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}>
              {PRODUCTS.map(p => (
                <div key={p.id} onClick={() => setPage("pdp:" + p.slug)} style={{ minWidth: "72vw", scrollSnapAlign: "start", cursor: "pointer", flexShrink: 0 }}>
                  <ProductImg slug={p.slug} aspectRatio="4/5" objectPos="center top" />
                  <div style={{ padding: "12px 12px 14px", background: "#0B0B0B", borderTop: "1px solid #3A3A3A20" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}><TechLabel color="#3A3A3A">{p.styleCode}</TechLabel><StatusBadge status={p.status} /></div>
                    <div style={{ fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: "1rem", fontWeight: 800, color: "#E8E1D5", textTransform: "uppercase" }}>{p.name}</div>
                    <div style={{ marginTop: 5, fontFamily: "'JetBrains Mono',monospace", fontSize: "0.78rem", color: "#E8E1D5" }}>${p.price}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 2, marginBottom: 56 }}>
              {PRODUCTS.map((p, i) => <Reveal key={p.id} delay={i * 0.05}><ProductCard product={p} onSelect={() => setPage("pdp:" + p.slug)} /></Reveal>)}
            </div>
          )}
          <Reveal>
            <div style={{ maxWidth: 600, margin: "0 auto", padding: isMobile ? "0 16px" : 0 }}>
              <TechLabel color="#3A3A3A">DROP 01 / FAQ</TechLabel>
              <div style={{ marginTop: 18 }}>
                {faq.map(([q, a], i) => (
                  <div key={i} style={{ borderTop: "1px solid #3A3A3A18", paddingTop: 16, paddingBottom: 16 }}>
                    <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", textAlign: "left", gap: 12 }}>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.62rem", letterSpacing: "0.08em", color: "#E8E1D5", textTransform: "uppercase", lineHeight: 1.6 }}>{q}</span>
                      <span style={{ color: "#B7B7B7", fontSize: "1.1rem", lineHeight: 1, flexShrink: 0 }}>{openFaq === i ? "âˆ’" : "+"}</span>
                    </button>
                    {openFaq === i && <p style={{ margin: "10px 0 0", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.63rem", lineHeight: 1.9, color: "#B7B7B7" }}>{a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function WaitlistPage() {
  const isMobile = useIsMobile();
  return (
    <div style={{ paddingTop: 56, background: "#050505", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: isMobile ? "44px 16px 72px" : "80px 32px 120px" }}>
        <Reveal>
          <TechLabel color="#3A3A3A">F.925 / ACCESS</TechLabel>
          <h1 style={{ margin: "12px 0", fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: isMobile ? "clamp(3rem,14vw,6rem)" : "clamp(3rem,9vw,7rem)", fontWeight: 900, lineHeight: 0.85, color: "#E8E1D5", textTransform: "uppercase" }}>FIRST ACCESS<br />TO DROP 01</h1>
          <p style={{ margin: "14px 0 36px", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.62rem", color: "#B7B7B7", letterSpacing: "0.03em", textTransform: "uppercase" }}>JOIN THE EXIT LIST FOR EARLY ACCESS TO BREAK THE CYCLE.</p>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 32 : 80, alignItems: "start" }}>
          <Reveal>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {["EARLY DROP ACCESS","RELEASE TIMING FIRST","SIZE AVAILABILITY ALERTS","NO SPAM. NO NOISE."].map((b, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", border: "1px solid #3A3A3A18", background: "#090909" }}>
                  <BrokenCircle size={13} stroke={1.5} color="#D0A900" />
                  <TechLabel color="#E8E1D5">{b}</TechLabel>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1}><WaitlistForm /></Reveal>
        </div>
      </div>
    </div>
  );
}

function Footer({ setPage }) {
  const isMobile = useIsMobile();
  return (
    <footer style={{ background: "#0B0B0B", borderTop: "1px solid #3A3A3A18", padding: isMobile ? "52px 16px 28px" : "80px 32px 40px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", bottom: -20, right: -20, fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: "clamp(4rem,20vw,10rem)", fontWeight: 900, color: "#3A3A3A", opacity: 0.04, letterSpacing: "-0.02em", userSelect: "none", lineHeight: 1 }}>F.925</div>
      <div style={{ maxWidth: 1400, margin: "0 auto", position: "relative", zIndex: 2 }}>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "2fr 1fr 1fr", gap: isMobile ? "28px 20px" : 48, marginBottom: 40 }}>
          <div style={{ gridColumn: isMobile ? "1 / -1" : "auto" }}>
            <div style={{ fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", fontSize: "1.5rem", fontWeight: 900, color: "#E8E1D5", marginBottom: 6 }}>F.925</div>
            <TechLabel color="#3A3A3A">SYSTEM EXIT UNIT</TechLabel>
            <p style={{ margin: "10px 0 0", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.58rem", lineHeight: 1.9, color: "#3A3A3A" }}>NOT AGAINST WORK.<br />AGAINST AUTOPILOT.</p>
          </div>
          {[["NAVIGATE",[["DROP 01","drop"],["MANIFESTO","manifesto"],["PRODUCTS","products"],["WAITLIST","waitlist"]]],["LEGAL",[["PRIVACY",""],["TERMS",""],["SHIPPING",""],["RETURNS",""]]]].map(([title, links]) => (
            <div key={title}>
              <TechLabel color="#3A3A3A">{title}</TechLabel>
              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                {links.map(([label, pg]) => <button key={label} onClick={() => pg && setPage(pg)} style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.58rem", letterSpacing: "0.1em", color: "#B7B7B7", textTransform: "uppercase", padding: 0 }}>{label}</button>)}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid #3A3A3A18", paddingTop: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <TechLabel color="#3A3A3A">Â© F.925 / BREAK THE CYCLE</TechLabel>
          <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
            <BrokenCircle size={11} stroke={1.2} color="#3A3A3A" />
            <TechLabel color="#3A3A3A">THE EXIT IS BUILT, NOT FOUND.</TechLabel>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [page, setPage] = useState("home");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  const addToCart = item => { setCart(prev => { const ex = prev.find(i => i.id === item.id); return ex ? prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i) : [...prev, item]; }); setCartOpen(true); };
  const updateQty = (id, qty) => qty <= 0 ? setCart(c => c.filter(i => i.id !== id)) : setCart(c => c.map(i => i.id === id ? { ...i, qty } : i));
  const removeItem = id => setCart(c => c.filter(i => i.id !== id));
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const isPdp = page.startsWith("pdp:");
  const renderPage = () => {
    if (isPdp) return <PDPPage slug={page.replace("pdp:", "")} setPage={setPage} addToCart={addToCart} />;
    switch (page) {
      case "drop": return <DropPage setPage={setPage} />;
      case "products": return <ProductsPage setPage={setPage} />;
      case "manifesto": return <ManifestoPage setPage={setPage} />;
      case "waitlist": return <WaitlistPage />;
      default: return <HomePage setPage={setPage} />;
    }
  };
  return (
    <div style={{ background: "#050505", color: "#E8E1D5", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;700;800;900&family=JetBrains+Mono:wght@300;400;500&display=swap');
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #050505; -webkit-font-smoothing: antialiased; }
        ::selection { background: #D0A90038; color: #E8E1D5; }
        ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-track { background: #0B0B0B; } ::-webkit-scrollbar-thumb { background: #3A3A3A; }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes shatter-top {
          0% { transform: translate(0, 0) rotate(0); }
          20% { transform: translate(4px, -3px) rotate(1.5deg); }
          40% { transform: translate(-2px, 1px) rotate(-0.5deg); }
          60% { transform: translate(1px, -1px) rotate(0.5deg); }
          100% { transform: translate(3px, -2px) rotate(1deg); }
        }
        @keyframes shatter-bottom {
          0% { transform: translate(0, 0) rotate(0); }
          20% { transform: translate(-4px, 3px) rotate(-1.5deg); }
          40% { transform: translate(2px, -1px) rotate(0.5deg); }
          60% { transform: translate(-1px, 1px) rotate(-0.5deg); }
          100% { transform: translate(-3px, 2px) rotate(-1deg); }
        }
        @keyframes draw-crack {
          to { stroke-dashoffset: 0; }
        }
        @keyframes flash-crack {
          0% { stroke: #E8E1D5; stroke-width: 0.5; }
          30% { stroke: #D0A900; stroke-width: 1.5; }
          100% { stroke: transparent; stroke-width: 0; }
        }
        .shatter-layer { position: absolute; top: 0; left: 0; width: 100%; }
        .shatter-layer.base { position: relative; color: #E8E1D5; transition: color 0s 1.5s; }
        .shatter-layer.base.cracked { color: transparent; }
        .shatter-layer.top, .shatter-layer.bottom { color: #E8E1D5; opacity: 0; transition: opacity 0s 1.5s; }
        .shatter-layer.top { clip-path: polygon(0 0, 100% 0, 100% 100%, 70% 100%, 55% 95%, 65% 75%, 35% 65%, 45% 45%, 15% 35%, 20% 15%, 0 5%); }
        .shatter-layer.bottom { clip-path: polygon(0 5%, 20% 15%, 15% 35%, 45% 45%, 35% 65%, 65% 75%, 55% 95%, 70% 100%, 0 100%); }
        .shatter-layer.top.cracked { opacity: 1; animation: shatter-top 0.5s cubic-bezier(.16,1,.3,1) 1.5s forwards; }
        .shatter-layer.bottom.cracked { opacity: 1; animation: shatter-bottom 0.5s cubic-bezier(.16,1,.3,1) 1.5s forwards; }
        .crack-line { stroke-dasharray: 160; stroke-dashoffset: 160; animation: draw-crack 0.25s ease-in 1.25s forwards, flash-crack 0.3s 1.5s forwards; }
        input::placeholder { color: #3A3A3A; }
        button, input, select { -webkit-tap-highlight-color: transparent; }
        input, select { font-size: 16px; }
        select option { background: #0B0B0B; color: #E8E1D5; }
        div::-webkit-scrollbar { display: none; }
      `}</style>
      <Header page={page} setPage={setPage} cartCount={cartCount} setCartOpen={setCartOpen} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} updateQty={updateQty} removeItem={removeItem} />
      <main>{renderPage()}</main>
      <Footer setPage={setPage} />
    </div>
  );
}

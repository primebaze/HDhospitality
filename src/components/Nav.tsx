"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useIsMobile } from "@/hooks/useIsMobile";

const links: [string, string][] = [["/#portfolio", "Portfolio"], ["/contact", "Contact"], ["/careers", "Careers"]];

export default function Nav({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { if (!isMobile) setMenuOpen(false); }, [isMobile]);

  const active = solid || scrolled || menuOpen;

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: isMobile ? "18px 24px" : "24px 48px",
          background: solid ? "#14120F" : active ? "rgba(10,9,7,0.92)" : "transparent",
          backdropFilter: active ? "blur(20px)" : "none",
          borderBottom: active ? "1px solid rgba(244,239,228,0.07)" : "1px solid transparent",
          transition: "background 0.4s, border-color 0.4s",
        }}
      >
        <Link href="/" style={{ fontFamily:"var(--font-montserrat)", fontSize: isMobile ? 14 : 17, fontWeight:500, letterSpacing:"0.1em", color:"var(--cream)", textDecoration:"none", textTransform:"uppercase" }}>
          HD Restaurant Group
        </Link>

        {!isMobile && (
          <div style={{ display:"flex", alignItems:"center", gap:40 }}>
            {links.map(([href, label]) => (
              <Link key={href} href={href}
                style={{ fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", color:"rgba(244,239,228,0.8)", textDecoration:"none", transition:"color 0.2s" }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "var(--cream)")}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "rgba(244,239,228,0.8)")}
              >{label}</Link>
            ))}
            <Link href="/careers" style={{
              padding:"9px 22px", border:"1px solid rgba(244,239,228,0.25)",
              color:"var(--cream)", textDecoration:"none",
              fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase",
              transition:"border-color 0.3s, color 0.3s",
            }}
              onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.borderColor="var(--rust)"; el.style.color="var(--rust)"; }}
              onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.borderColor="rgba(244,239,228,0.25)"; el.style.color="var(--cream)"; }}
            >Work With Us</Link>
          </div>
        )}

        {isMobile && (
          <button onClick={() => setMenuOpen(o => !o)} aria-label="Toggle menu"
            style={{ background:"none", border:"none", padding:"4px", display:"flex", flexDirection:"column", gap:5, cursor:"pointer" }}>
            <motion.span animate={{ rotate: menuOpen ? 45 : 0, y: menuOpen ? 6.5 : 0 }} transition={{ duration:0.25 }}
              style={{ display:"block", width:22, height:1.5, background:"var(--cream)", transformOrigin:"center", borderRadius:1 }} />
            <motion.span animate={{ opacity: menuOpen ? 0 : 1 }} transition={{ duration:0.2 }}
              style={{ display:"block", width:22, height:1.5, background:"var(--cream)", borderRadius:1 }} />
            <motion.span animate={{ rotate: menuOpen ? -45 : 0, y: menuOpen ? -6.5 : 0 }} transition={{ duration:0.25 }}
              style={{ display:"block", width:22, height:1.5, background:"var(--cream)", transformOrigin:"center", borderRadius:1 }} />
          </button>
        )}
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div key="mobile-menu"
            initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
            transition={{ duration:0.25, ease:"easeOut" }}
            style={{ position:"fixed", top:61, left:0, right:0, zIndex:99, background:"rgba(10,9,7,0.97)", backdropFilter:"blur(24px)", padding:"32px 24px 40px", borderBottom:"1px solid rgba(244,239,228,0.07)" }}
          >
            <div style={{ display:"flex", flexDirection:"column" }}>
              {links.map(([href, label], i) => (
                <motion.div key={href} initial={{ opacity:0, x:-12 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.07, duration:0.28 }}>
                  <Link href={href} onClick={() => setMenuOpen(false)}
                    style={{ fontFamily:"var(--font-montserrat)", fontSize:28, fontWeight:300, color:"var(--cream)", textDecoration:"none", padding:"14px 0", borderBottom:"1px solid rgba(244,239,228,0.07)", display:"block" }}
                  >{label}</Link>
                </motion.div>
              ))}
              <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.25 }}>
                <Link href="/careers" onClick={() => setMenuOpen(false)}
                  style={{ marginTop:24, padding:"15px 0", border:"1px solid rgba(244,239,228,0.2)", color:"var(--cream)", textDecoration:"none", fontSize:11, letterSpacing:"0.2em", textTransform:"uppercase", textAlign:"center", display:"block" }}
                >Work With Us</Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

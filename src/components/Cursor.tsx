"use client";
import { useEffect, useRef } from "react";

export default function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const raf = useRef<number>(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + "px";
        cursorRef.current.style.top  = e.clientY + "px";
      }
    };

    const animate = () => { raf.current = requestAnimationFrame(animate); };

    const onEnter = () => {
      hovering.current = true;
      if (cursorRef.current) {
        cursorRef.current.style.transform = "translate(-50%,-50%) scale(1.25) rotate(-20deg)";
      }
    };
    const onLeave = () => {
      hovering.current = false;
      if (cursorRef.current) {
        cursorRef.current.style.transform = "translate(-50%,-50%) scale(1) rotate(0deg)";
      }
    };

    document.addEventListener("mousemove", onMove);

    const bindHover = () => {
      document.querySelectorAll("a, button").forEach(el => {
        el.addEventListener("mouseenter", onEnter);
        el.addEventListener("mouseleave", onLeave);
      });
    };
    bindHover();
    // Re-bind when DOM updates
    const observer = new MutationObserver(bindHover);
    observer.observe(document.body, { childList: true, subtree: true });

    raf.current = requestAnimationFrame(animate);
    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      style={{
        position: "fixed",
        top: 0, left: 0,
        pointerEvents: "none",
        zIndex: 9999,
        transform: "translate(-50%,-50%)",
        transition: "transform 0.2s cubic-bezier(0.34,1.56,0.64,1)",
        mixBlendMode: "difference",
      }}
    >
      {/* Fork & knife SVG — white + mix-blend-mode:difference = visible on any bg */}
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">

        {/* ── FORK (left) ── */}
        {/* Left tine */}
        <line x1="9"  y1="3" x2="9"  y2="11" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
        {/* Middle tine */}
        <line x1="12" y1="3" x2="12" y2="11" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
        {/* Right tine */}
        <line x1="15" y1="3" x2="15" y2="11" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
        {/* Arch joining tines */}
        <path d="M9 11 Q9 15 12 15.5 Q15 15 15 11" stroke="white" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
        {/* Handle */}
        <line x1="12" y1="15.5" x2="12" y2="29" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>

        {/* ── KNIFE (right) ── */}
        {/* Blade — tapers from spine to tip */}
        <path d="M22 3 L22 13 Q25.5 10.5 25.5 7 Q25.5 3 22 3 Z"
              stroke="white" strokeWidth="1.6" fill="none" strokeLinejoin="round" strokeLinecap="round"/>
        {/* Handle */}
        <line x1="22" y1="13" x2="22" y2="29" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
        {/* Handle guard — small horizontal tick */}
        <line x1="20" y1="13" x2="24" y2="13" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    </div>
  );
}

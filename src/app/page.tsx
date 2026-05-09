"use client";
import dynamic from "next/dynamic";
import VideoHero from "@/sections/VideoHero";
import Portfolio from "@/sections/Portfolio";
import Contact from "@/sections/Contact";
import Footer from "@/sections/Footer";

const Cursor = dynamic(() => import("@/components/Cursor"), { ssr: false });
const Nav    = dynamic(() => import("@/components/Nav"),    { ssr: false });

export default function Home() {
  return (
    <>
      <Cursor />
      <Nav />
      <main>
        <VideoHero />
        <Portfolio />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

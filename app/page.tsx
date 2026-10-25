import Ambient from "@/components/Ambient";
import BagDrawer from "@/components/BagDrawer";
import CursorSmoke from "@/components/CursorSmoke";
import Nav from "@/components/Nav";
import RefreshOnFonts from "@/components/RefreshOnFonts";
import SmoothScroll from "@/components/SmoothScroll";
import GLCanvas from "@/components/three/GLCanvas";
import Atelier from "@/components/sections/Atelier";
import Collection from "@/components/sections/Collection";
import Contact from "@/components/sections/Contact";
import Hero from "@/components/sections/Hero";
import Notes from "@/components/sections/Notes";
import Products from "@/components/sections/Products";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <RefreshOnFonts />
      <div className="page-bg" aria-hidden="true" />
      <Ambient />
      <Nav />
      <BagDrawer />
      <main>
        <Hero />
        <Notes />
        <Collection />
        <Products />
        <Atelier />
        <Contact />
      </main>
      <GLCanvas />
      <CursorSmoke />
    </>
  );
}

import { useCallback, useEffect, useState } from "react";
import "./animations.css";
import "./video.css";
import "./slices.css";
import { initAnimations } from "./animations.js";
import Preloader from "./components/Preloader.jsx";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Projects from "./components/Projects.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const handleLoaded = useCallback(() => setLoaded(true), []);

  useEffect(() => {
    const stopAnimations = initAnimations();
    return () => {
      stopAnimations();
    };
  }, []);

  return (
    <>
      <Preloader onComplete={handleLoaded} />
      <Navbar />
      <main>
        <Hero isLoaded={loaded} />
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

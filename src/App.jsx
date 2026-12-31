
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import LoadingScreen from './components/LoadingScreen';
import CursorTrail from './components/CursorTrail';
import BackToTop from './components/BackToTop';
import Navbar from './components/Navbar';
// import OpeningNotification from './components/OpeningNotification';
import SeaHacksSignup from './components/SeaHacksSignup';
import SwissHero from './components/SwissHero';
import WrappedBanner from './components/wrapped/WrappedBanner';
import WrappedPopup from './components/wrapped/WrappedPopup';
import WhatIsSea from './components/WhatIsSea';
import ProcessAbout from './components/ProcessAbout';
import FoundersNote from './components/FoundersNote';
import MasonryTeam from './components/MasonryTeam';
import TimelineEvents from './components/TimelineEvents';
import BLabsSessions from './components/blabs/BLabsSessions';
import CohortTicker from './components/CohortTicker';
import Partners from './components/Partners';
import TerminalFooter from './components/TerminalFooter';
import NotFound from './components/NotFound';
import AdminDashboard from './components/AdminDashboard';
import HackathonPage from './components/hackathon/HackathonPage';
import FashionExpoPage from './components/fashion-expo/FashionExpoPage';
import './styles/index.css';

// Open each new page at the top instead of keeping the previous page's scroll
// position. Back/forward (POP) is left alone so the browser can restore it.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, navigationType]);

  return null;
};

const HomePage = () => {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return undefined;
    const timer = window.setTimeout(() => {
      // getElementById, not querySelector: deep links like #blabs-cohort3/session-2 aren't valid selectors.
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    }, 80);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Skip to content link for accessibility */}
      <a href="#about" className="skip-link">Skip to content</a>

      <Navbar />
      <main>
        <SwissHero />
        <WrappedBanner />
        <WhatIsSea />
        <ProcessAbout />
        <FoundersNote />
        <MasonryTeam />
        <TimelineEvents />
        <BLabsSessions />
        <CohortTicker />
        <Partners />
      </main>
      <TerminalFooter />
    </>
  );
};

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Intersection Observer for scroll animations
  useEffect(() => {
    if (isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    const timer = setTimeout(() => {
      document
        .querySelectorAll('.section-animate, .fade-in-section')
        .forEach(el => observer.observe(el));
    }, 100);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [isLoading]);

  return (
    <ThemeProvider>
      {isLoading && (
        <LoadingScreen onComplete={() => setIsLoading(false)} />
      )}

      {/* First thing visitors see on the home page, once per visit */}
      {!isLoading && <WrappedPopup />}

      {/* Old opening popup disabled; new SEA HACKS signup popup */}
      {!isLoading && <SeaHacksSignup ready />}

      <div
        style={{
          opacity: isLoading ? 0 : 1,
          transition: 'opacity 0.5s ease',
          minHeight: '100vh',
        }}
      >
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/hackathon" element={<HackathonPage />} />
            <Route path="/fashion-founder-expo" element={<FashionExpoPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>

        <BackToTop />

        {/* Cursor trail - desktop only */}
        {!isMobile && <CursorTrail />}
      </div>

      {/* Analytics: add a real measurement ID when ready. */}
    </ThemeProvider>
  );
}

export default App;

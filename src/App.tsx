import { useEffect, useState } from 'react';
import { CELESTIAL_SECTIONS, SectionId } from './data/portfolioData';
import { useInputParallax, usePrefersReducedMotion } from './hooks/useInputParallax';
import { UniverseCanvas } from './scene/UniverseCanvas';
import { TopNav } from './components/TopNav';
import { SectionOverlay } from './components/SectionOverlay';
import { StaticFallback } from './components/StaticFallback';
import './styles/universe.css';

export function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('sun');
  const reducedMotion = usePrefersReducedMotion();
  const pointer = useInputParallax(reducedMotion);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && activeSection !== 'sun') {
        setActiveSection('sun');
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const currentIdx = CELESTIAL_SECTIONS.findIndex((s) => s.id === activeSection);
        if (event.key === 'ArrowRight') {
          const nextIdx = (currentIdx + 1) % CELESTIAL_SECTIONS.length;
          setActiveSection(CELESTIAL_SECTIONS[nextIdx].id);
        } else {
          const prevIdx =
            (currentIdx - 1 + CELESTIAL_SECTIONS.length) % CELESTIAL_SECTIONS.length;
          setActiveSection(CELESTIAL_SECTIONS[prevIdx].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSection]);

  return (
    <main className="app-shell">
      <TopNav activeSection={activeSection} onSelect={setActiveSection} />

      <UniverseCanvas
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        pointer={pointer}
        reducedMotion={reducedMotion}
        fallback={
          <StaticFallback
            activeSection={activeSection}
            onSelectSection={setActiveSection}
          />
        }
      />

      <SectionOverlay activeSection={activeSection} onNavigate={setActiveSection} />
    </main>
  );
}

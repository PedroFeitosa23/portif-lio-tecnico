import { CELESTIAL_SECTIONS, SectionId } from '../data/portfolioData';

interface StaticFallbackProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
}

export function StaticFallback({ activeSection, onSelectSection }: StaticFallbackProps) {
  return (
    <div className="static-universe" role="region" aria-label="Mapa Orbital">
      <div className="static-universe__grid">
        {CELESTIAL_SECTIONS.map((section) => {
          const isSelected = activeSection === section.id;
          return (
            <button
              key={section.id}
              type="button"
              className={`static-node ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onSelectSection(section.id)}
            >
              <span
                className="static-node__sphere"
                style={{
                  background: `radial-gradient(circle at 30% 28%, ${section.palette.primary}, ${section.palette.secondary} 68%, ${section.palette.tertiary})`,
                }}
              />
              <span className="static-node__index">{section.index}</span>
              <span className="static-node__label">{section.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

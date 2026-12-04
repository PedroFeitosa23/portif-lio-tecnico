import { CELESTIAL_SECTIONS, PROFILE_INFO, SectionId } from '../data/portfolioData';

interface TopNavProps {
  activeSection: SectionId;
  onSelect: (id: SectionId) => void;
}

export function TopNav({ activeSection, onSelect }: TopNavProps) {
  return (
    <header className="top-bar">
      <button
        type="button"
        className="brand-mark"
        onClick={() => onSelect('sun')}
        title="Retornar ao Sol (Visão Geral)"
      >
        <span className="brand-mark__row">
          <span className="brand-mark__code">{PROFILE_INFO.brandCode}</span>
          <span className="brand-mark__square" />
        </span>
        <span className="brand-mark__sub">{PROFILE_INFO.institutionTag}</span>
      </button>

      <nav className="orbit-nav" aria-label="Navegação Planetária">
        {CELESTIAL_SECTIONS.map((section) => {
          const active = activeSection === section.id;
          return (
            <button
              key={section.id}
              type="button"
              className={`orbit-nav__item ${active ? 'is-active' : ''}`}
              onClick={() => onSelect(section.id)}
              aria-current={active ? 'page' : undefined}
            >
              <span className="orbit-nav__idx">{section.index}</span>
              <span className="orbit-nav__lbl">{section.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}

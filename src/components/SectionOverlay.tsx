import {
  CASE_STUDIES,
  CELESTIAL_SECTIONS,
  CERTIFICATIONS,
  CertificationSymbolType,
  EXPERIENCE_ITEMS,
  LANGUAGES,
  PROFILE_INFO,
  SectionId,
  SKILL_GROUPS,
} from '../data/portfolioData';

interface SectionOverlayProps {
  activeSection: SectionId;
  onNavigate: (id: SectionId) => void;
}

function CertificationSymbolicEmblem({ type }: { type: CertificationSymbolType }) {
  return (
    <div className="cert-emblem" aria-hidden="true">
      <span className="cert-emblem__corner cert-emblem__corner--tl" />
      <span className="cert-emblem__corner cert-emblem__corner--br" />

      {type === 'cloud-infrastructure' && (
        <svg viewBox="0 0 64 64" fill="none" className="cert-emblem__svg">
          <circle cx="32" cy="32" r="24" stroke="rgba(255,255,255,0.14)" strokeWidth="1" strokeDasharray="2 3" />
          <path
            d="M21 39.5H43.5C47.09 39.5 50 36.59 50 33C50 29.66 47.48 26.91 44.24 26.54C42.98 21.63 38.53 18 33.25 18C27.54 18 22.82 22.25 22.09 27.76C18.67 28.29 16 31.24 16 34.8C16 37.4 18.24 39.5 21 39.5Z"
            stroke="#F4F4F6"
            strokeWidth="1.25"
          />
          <line x1="25" y1="45" x2="39" y2="45" stroke="#E6B87D" strokeWidth="1.25" />
          <circle cx="25" cy="45" r="1.8" fill="#E6B87D" />
          <circle cx="32" cy="45" r="1.8" fill="#E6B87D" />
          <circle cx="39" cy="45" r="1.8" fill="#E6B87D" />
          <line x1="32" y1="39.5" x2="32" y2="43.2" stroke="#E6B87D" strokeWidth="1" />
        </svg>
      )}

      {type === 'generative-ai' && (
        <svg viewBox="0 0 64 64" fill="none" className="cert-emblem__svg">
          <circle cx="32" cy="32" r="23" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          <circle cx="32" cy="32" r="15" stroke="rgba(230,184,125,0.32)" strokeWidth="1" strokeDasharray="3 3" />
          <path
            d="M32 16L35.4 28.6L48 32L35.4 35.4L32 48L28.6 35.4L16 32L28.6 28.6L32 16Z"
            stroke="#E6B87D"
            strokeWidth="1.3"
            fill="rgba(230, 184, 125, 0.08)"
          />
          <circle cx="32" cy="32" r="2.2" fill="#F4F4F6" />
          <circle cx="46" cy="18" r="1.6" fill="#E6B87D" />
          <circle cx="18" cy="46" r="1.6" fill="#E6B87D" />
        </svg>
      )}

      {type === 'aws-foundation' && (
        <svg viewBox="0 0 64 64" fill="none" className="cert-emblem__svg">
          <polygon
            points="32,15 47,23.5 32,32 17,23.5"
            stroke="#F4F4F6"
            strokeWidth="1.25"
            fill="rgba(244,244,246,0.04)"
          />
          <polyline points="17,31 32,39.5 47,31" stroke="#E6B87D" strokeWidth="1.25" />
          <polyline points="17,38 32,46.5 47,38" stroke="rgba(230,184,125,0.65)" strokeWidth="1.15" />
          <line x1="32" y1="32" x2="32" y2="46.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <path
            d="M19 50.5C27.2 54.2 36.8 54.2 45 50.5"
            stroke="#E6B87D"
            strokeWidth="1.3"
          />
        </svg>
      )}

      {type === 'language-cefr' && (
        <svg viewBox="0 0 64 64" fill="none" className="cert-emblem__svg">
          <circle cx="32" cy="32" r="19" stroke="#F4F4F6" strokeWidth="1.25" />
          <ellipse cx="32" cy="32" rx="9.5" ry="19" stroke="rgba(230,184,125,0.75)" strokeWidth="1.15" />
          <line x1="13" y1="32" x2="51" y2="32" stroke="rgba(255,255,255,0.26)" strokeWidth="1" />
          <path d="M16 23.5C21 25.5 43 25.5 48 23.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <path d="M16 40.5C21 38.5 43 38.5 48 40.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <circle cx="45.5" cy="18.5" r="2.2" fill="#E6B87D" />
        </svg>
      )}
    </div>
  );
}

export function SectionOverlay({ activeSection, onNavigate }: SectionOverlayProps) {
  if (activeSection === 'sun') {
    return (
      <section className="hero-editorial" aria-label="Apresentação">
        <div className="hero-editorial__left">
          <span className="hero-editorial__kicker">
            00 — {PROFILE_INFO.name.toUpperCase()}
          </span>
          <h1 className="hero-editorial__display">
            <span>{PROFILE_INFO.heroLines[0]}</span>
            <span>{PROFILE_INFO.heroLines[1]}</span>
            <span className="hero-editorial__serif">{PROFILE_INFO.heroLines[2]}</span>
          </h1>
        </div>

        <div className="hero-editorial__right">
          <p className="hero-editorial__desc">{PROFILE_INFO.headline}</p>
          <div className="hero-editorial__actions">
            <button
              type="button"
              className="btn-architectural"
              onClick={() => onNavigate('projects')}
            >
              <span>EXPLORAR PROJETOS</span>
              <span aria-hidden="true">↓</span>
            </button>
            <button
              type="button"
              className="btn-architectural btn-architectural--ghost"
              onClick={() => onNavigate('about')}
            >
              <span>INICIAR ÓRBITA (01)</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const currentIndex = CELESTIAL_SECTIONS.findIndex((s) => s.id === activeSection);
  const current = CELESTIAL_SECTIONS[currentIndex];
  const prevSection =
    currentIndex > 1
      ? CELESTIAL_SECTIONS[currentIndex - 1]
      : CELESTIAL_SECTIONS[CELESTIAL_SECTIONS.length - 1];
  const nextSection =
    currentIndex < CELESTIAL_SECTIONS.length - 1
      ? CELESTIAL_SECTIONS[currentIndex + 1]
      : CELESTIAL_SECTIONS[1];

  return (
    <aside className="editorial-panel" aria-labelledby="section-heading">
      <header className="editorial-panel__header">
        <div className="editorial-panel__meta">
          <span className="editorial-panel__number">{current.index}</span>
          <span className="editorial-panel__sep">/</span>
          <span className="editorial-panel__planet">{current.planetName}</span>
        </div>
        <button
          type="button"
          className="btn-return"
          onClick={() => onNavigate('sun')}
        >
          RETORNAR AO UNIVERSO
        </button>
      </header>

      <div className="editorial-panel__body">
        <h2 id="section-heading" className="editorial-panel__title">
          {current.label}
        </h2>
        <p className="editorial-panel__subtitle">{current.subtitle}</p>

        {activeSection === 'about' && (
          <div className="editorial-block">
            {PROFILE_INFO.aboutParagraphs.map((paragraph, index) => (
              <p key={index} className="editorial-paragraph">
                {paragraph}
              </p>
            ))}

            <div className="spec-grid">
              <div className="spec-item">
                <span className="spec-item__label">Localização</span>
                <span className="spec-item__value">{PROFILE_INFO.location}</span>
              </div>
              <div className="spec-item">
                <span className="spec-item__label">Instituição</span>
                <span className="spec-item__value">FATEC Paulínia</span>
              </div>
              <div className="spec-item">
                <span className="spec-item__label">Direcionamento</span>
                <span className="spec-item__value">Back-end, APIs REST & Bancos de Dados</span>
              </div>
              <div className="spec-item">
                <span className="spec-item__label">Idioma</span>
                <span className="spec-item__value">Inglês — B1 (EF Education First)</span>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'education' && (
          <div className="editorial-block">
            <div className="editorial-subsection">
              <div className="editorial-subsection__header">
                <span className="editorial-subsection__index">02.1</span>
                <h3 className="editorial-subsection__title">Formação Acadêmica</h3>
              </div>

              <article className="timeline-card">
                <span className="timeline-card__badge">Graduação Tecnológica</span>
                <h3>Análise e Desenvolvimento de Sistemas</h3>
                <p className="timeline-card__org">FATEC Paulínia — Paulínia, SP</p>
                <p className="timeline-card__desc">
                  Formação orientada à engenharia de software, algoritmos e estruturas de dados, programação orientada a objetos, engenharia de requisitos, modelagem UML e projeto de bancos de dados relacionais.
                </p>
                <div className="tag-row">
                  <span className="tech-pill">Engenharia de Software</span>
                  <span className="tech-pill">Algoritmos</span>
                  <span className="tech-pill">Bancos de Dados</span>
                  <span className="tech-pill">Modelagem UML</span>
                </div>
              </article>
            </div>

            <div className="editorial-subsection">
              <div className="editorial-subsection__header">
                <span className="editorial-subsection__index">02.2</span>
                <h3 className="editorial-subsection__title">Certificações</h3>
              </div>

              <div className="editorial-block">
                {CERTIFICATIONS.map((cert) => (
                  <article key={cert.id} className="timeline-card cert-card">
                    <div className="cert-card__layout">
                      <CertificationSymbolicEmblem type={cert.symbolType} />

                      <div className="cert-card__content">
                        <span className="timeline-card__badge">{cert.category}</span>
                        <h3>{cert.officialName}</h3>
                        {cert.detailNote && (
                          <p className="timeline-card__org" style={{ marginBottom: '0.5rem' }}>
                            {cert.detailNote}
                          </p>
                        )}
                        <div className="spec-grid" style={{ marginTop: '0.65rem' }}>
                          <div className="spec-item">
                            <span className="spec-item__label">Organização Emissora</span>
                            <span className="spec-item__value">{cert.issuer}</span>
                          </div>
                          <div className="spec-item">
                            <span className="spec-item__label">Data de Obtenção</span>
                            <span className="spec-item__value">
                              {cert.issuedDate ?? 'Não informada'}
                            </span>
                          </div>
                        </div>
                        {cert.credentialUrl && (
                          <div className="tag-row" style={{ marginTop: '0.85rem' }}>
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="tech-pill"
                            >
                              Verificar Credencial ↗
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'experience' && (
          <div className="editorial-block">
            {EXPERIENCE_ITEMS.map((exp) => (
              <article key={exp.id} className="timeline-card">
                <span className="timeline-card__badge">{exp.areaBadge}</span>
                <h3>{exp.role}</h3>

                <p className="timeline-card__desc">{exp.summary}</p>

                <div className="activity-group">
                  <span className="activity-group__label">
                    Principais Atividades — Desenvolvimento de Sistemas & Dados
                  </span>
                  <ul className="editorial-list">
                    {exp.developmentActivities.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                {exp.supportActivities.length > 0 && (
                  <div className="activity-group activity-group--secondary">
                    <span className="activity-group__label">
                      Atividade Complementar — Suporte Técnico
                    </span>
                    <ul className="editorial-list">
                      {exp.supportActivities.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {activeSection === 'projects' && (
          <div className="editorial-block case-list">
            {CASE_STUDIES.map((project, idx) => (
              <article key={project.id} className="case-card">
                <div className="case-card__top">
                  <span className="case-card__index">04.{idx + 1}</span>
                  <h3>{project.title}</h3>
                  <p className="case-card__sub">{project.subtitle}</p>
                </div>

                <dl className="case-card__dl">
                  <div>
                    <dt>Contexto</dt>
                    <dd>{project.context}</dd>
                  </div>
                  <div>
                    <dt>Arquitetura</dt>
                    <dd>{project.architecture}</dd>
                  </div>
                  <div>
                    <dt>Funcionalidades Principais</dt>
                    <dd>
                      <ul className="compact-list">
                        {project.features.map((feat) => (
                          <li key={feat}>{feat}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div>
                    <dt>Minha Contribuição</dt>
                    <dd>{project.contribution}</dd>
                  </div>
                </dl>

                <div className="tag-row">
                  {project.stack.map((tech) => (
                    <span key={tech} className="tech-pill">
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        {activeSection === 'skills' && (
          <div className="editorial-block">
            <div className="editorial-subsection">
              <div className="editorial-subsection__header">
                <span className="editorial-subsection__index">05.1</span>
                <h3 className="editorial-subsection__title">Competências Técnicas</h3>
              </div>

              <div className="editorial-block skill-grid">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.category} className="skill-group">
                    <h3>{group.category}</h3>
                    <div className="tag-row">
                      {group.items.map((item) => (
                        <span key={item} className="tech-pill">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="editorial-subsection">
              <div className="editorial-subsection__header">
                <span className="editorial-subsection__index">05.2</span>
                <h3 className="editorial-subsection__title">Idiomas</h3>
              </div>

              <div className="editorial-block">
                {LANGUAGES.map((lang) => (
                  <article key={lang.id} className="timeline-card">
                    <span className="timeline-card__badge">{lang.framework}</span>
                    <h3>
                      {lang.language} — {lang.cefrLevel} ({lang.descriptor})
                    </h3>
                    <div className="spec-grid" style={{ marginTop: '0.75rem' }}>
                      <div className="spec-item">
                        <span className="spec-item__label">Certificação</span>
                        <span className="spec-item__value">{lang.issuer}</span>
                      </div>
                      <div className="spec-item">
                        <span className="spec-item__label">Nível CEFR</span>
                        <span className="spec-item__value">
                          {lang.cefrLevel} — {lang.descriptor}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'contact' && (
          <div className="editorial-block">
            <p className="editorial-paragraph">
              Aberto a oportunidades de estágio ou posições júnior em desenvolvimento back-end, engenharia de software e arquitetura de sistemas.
            </p>
            <div className="contact-links">
              <a href={`mailto:${PROFILE_INFO.email}`} className="contact-row">
                <span className="contact-row__label">E-mail</span>
                <strong className="contact-row__value">{PROFILE_INFO.email}</strong>
              </a>
              <a
                href={PROFILE_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-row"
              >
                <span className="contact-row__label">GitHub</span>
                <strong className="contact-row__value">github.com/pedrofeitosa</strong>
              </a>
              <a
                href={PROFILE_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-row"
              >
                <span className="contact-row__label">LinkedIn</span>
                <strong className="contact-row__value">linkedin.com/in/pedrofeitosa</strong>
              </a>
            </div>
          </div>
        )}
      </div>

      <footer className="editorial-panel__footer">
        <button
          type="button"
          className="nav-step"
          onClick={() => onNavigate(prevSection.id)}
        >
          ← {prevSection.index} {prevSection.label}
        </button>
        <button
          type="button"
          className="nav-step"
          onClick={() => onNavigate(nextSection.id)}
        >
          {nextSection.index} {nextSection.label} →
        </button>
      </footer>
    </aside>
  );
}

export type SectionId =
  | 'sun'
  | 'about'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'contact';

export interface ExperienceItem {
  id: string;
  areaBadge: string;
  role: string;
  summary: string;
  developmentActivities: string[];
  supportActivities: string[];
}

export type CertificationSymbolType =
  | 'cloud-infrastructure'
  | 'generative-ai'
  | 'aws-foundation'
  | 'language-cefr';

export interface CertificationItem {
  id: string;
  officialName: string;
  issuer: string;
  category: string;
  symbolType: CertificationSymbolType;
  issuedDate?: string;
  credentialUrl?: string;
  detailNote?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  cefrLevel: string;
  descriptor: string;
  issuer: string;
  framework: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  context: string;
  architecture: string;
  features: string[];
  contribution: string;
  stack: string[];
}

export interface CelestialSection {
  id: SectionId;
  index: string;
  planetName: string;
  label: string;
  subtitle: string;
  orbitRadius: number;
  orbitEccentricity: number;
  orbitInclination: number;
  orbitAscendingNode: number;
  orbitSpeed: number;
  initialAngle: number;
  size: number;
  axialTilt: number;
  palette: {
    primary: string;
    secondary: string;
    tertiary: string;
    atmosphereDay: string;
    atmosphereRim: string;
  };
  hasRings?: boolean;
  bodyType: 'sun' | 'silicate' | 'arid' | 'terrestrial' | 'gas' | 'ringed' | 'ice';
}

export const PROFILE_INFO = {
  name: 'Pedro André Feitosa',
  brandCode: 'PEDRO / FEITOSA',
  institutionTag: 'ADS — FATEC PAULÍNIA',
  role: 'Desenvolvimento Back-end & Engenharia de Software',
  location: 'Paulínia, SP — Brasil',
  heroLines: ['ENGENHARIA', 'DE SOFTWARE', 'Arquitetura'],
  headline:
    'Desenvolvimento back-end, APIs REST, modelagem de bancos de dados e sistemas corporativos orientados à confiabilidade operacional.',
  aboutParagraphs: [
    'Estudante de Análise e Desenvolvimento de Sistemas na FATEC Paulínia, com direcionamento técnico concentrado em desenvolvimento back-end, construção de APIs REST, modelagem de bancos de dados e arquitetura de sistemas.',
    'Atuo na interseção entre engenharia de software e operações reais de negócio, projetando soluções modulares que substituem controles manuais fragmentados por fluxos rastreáveis, regras de negócio bem definidas e integridade de dados.',
  ],
  githubUrl: 'https://github.com/pedrofeitosa',
  linkedinUrl: 'https://www.linkedin.com/in/pedrofeitosa',
  email: 'pedro.feitosa@fatec.sp.gov.br',
};

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'jovem-aprendiz-ti',
    areaBadge: 'Tecnologia da Informação',
    role: 'Jovem Aprendiz de TI | Desenvolvimento de Sistemas',
    summary:
      'Atuação como aprendiz na área de Tecnologia da Informação, com direcionamento para desenvolvimento de sistemas e participação complementar em atividades de suporte técnico.',
    developmentActivities: [
      'Apoio no desenvolvimento, manutenção e aprimoramento de aplicações e sistemas internos.',
      'Desenvolvimento e manutenção de funcionalidades utilizando linguagens de programação.',
      'Manipulação, consulta e organização de bancos de dados relacionais.',
      'Apoio na integração de sistemas, APIs e serviços.',
      'Identificação, análise e auxílio na correção de erros em aplicações.',
      'Participação em testes funcionais e validação de funcionalidades.',
      'Documentação técnica e organização de projetos.',
    ],
    supportActivities: [
      'Suporte técnico básico aos usuários, auxiliando na resolução de problemas relacionados a sistemas, softwares e ferramentas corporativas.',
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'gcp-digital-leader',
    officialName: 'Google Cloud Digital Leader',
    issuer: 'Google Cloud',
    category: 'Cloud Computing',
    symbolType: 'cloud-infrastructure',
    issuedDate: '2026',
  },
  {
    id: 'gcp-generative-ai-leader',
    officialName: 'Google Cloud Generative AI Leader',
    issuer: 'Google Cloud',
    category: 'Generative AI',
    symbolType: 'generative-ai',
    issuedDate: '2026',
  },
  {
    id: 'aws-cloud-practitioner',
    officialName: 'AWS Certified Cloud Practitioner (Foundational)',
    issuer: 'Amazon Web Services (AWS)',
    category: 'Cloud Computing',
    symbolType: 'aws-foundation',
    issuedDate: '2026',
  },
  {
    id: 'ef-english-b1',
    officialName: 'EF SET English Certificate — B1 (Intermediário)',
    issuer: 'EF Education First',
    category: 'Idiomas — CEFR B1',
    symbolType: 'language-cefr',
    issuedDate: 'Novembro de 2025',
    detailNote: 'Quadro Europeu Comum de Referência para Línguas (CEFR)',
  },
];

export const LANGUAGES: LanguageItem[] = [
  {
    id: 'english',
    language: 'Inglês',
    cefrLevel: 'B1',
    descriptor: 'Intermediário',
    issuer: 'EF Education First',
    framework: 'CEFR — Quadro Europeu Comum de Referência para Línguas',
  },
];

export const CELESTIAL_SECTIONS: CelestialSection[] = [
  {
    id: 'sun',
    index: '00',
    planetName: 'Sol',
    label: 'Início',
    subtitle: 'Sistema Orbital — Visão Geral',
    orbitRadius: 0,
    orbitEccentricity: 1,
    orbitInclination: 0,
    orbitAscendingNode: 0,
    orbitSpeed: 0,
    initialAngle: 0,
    size: 2.35,
    axialTilt: 0.04,
    palette: {
      primary: '#FFF4DC',
      secondary: '#E39A4B',
      tertiary: '#B85D19',
      atmosphereDay: '#F5C478',
      atmosphereRim: '#D98638',
    },
    bodyType: 'sun',
  },
  {
    id: 'about',
    index: '01',
    planetName: 'Planeta 01',
    label: 'Sobre Mim',
    subtitle: 'Perfil Técnico & Direcionamento',
    orbitRadius: 6.4,
    orbitEccentricity: 0.94,
    orbitInclination: 0.045,
    orbitAscendingNode: 0.4,
    orbitSpeed: 0.036,
    initialAngle: 0.42,
    size: 0.56,
    axialTilt: 0.08,
    palette: {
      primary: '#A39B8E',
      secondary: '#595248',
      tertiary: '#2F2B26',
      atmosphereDay: '#D4C7B4',
      atmosphereRim: '#78889C',
    },
    bodyType: 'silicate',
  },
  {
    id: 'education',
    index: '02',
    planetName: 'Planeta 02',
    label: 'Formação',
    subtitle: 'Formação Acadêmica & Certificações',
    orbitRadius: 9.8,
    orbitEccentricity: 0.92,
    orbitInclination: -0.035,
    orbitAscendingNode: 1.2,
    orbitSpeed: 0.026,
    initialAngle: 2.15,
    size: 0.72,
    axialTilt: 0.24,
    palette: {
      primary: '#B57F65',
      secondary: '#634335',
      tertiary: '#36231B',
      atmosphereDay: '#E0B296',
      atmosphereRim: '#6E8CA8',
    },
    bodyType: 'arid',
  },
  {
    id: 'experience',
    index: '03',
    planetName: 'Planeta 03',
    label: 'Experiência',
    subtitle: 'Atuação Profissional em Tecnologia da Informação',
    orbitRadius: 13.8,
    orbitEccentricity: 0.95,
    orbitInclination: 0.028,
    orbitAscendingNode: 2.3,
    orbitSpeed: 0.019,
    initialAngle: 3.92,
    size: 0.88,
    axialTilt: 0.41,
    palette: {
      primary: '#1E3F63',
      secondary: '#486958',
      tertiary: '#8C8274',
      atmosphereDay: '#8AB8E6',
      atmosphereRim: '#4E7AA8',
    },
    bodyType: 'terrestrial',
  },
  {
    id: 'projects',
    index: '04',
    planetName: 'Planeta 04',
    label: 'Projetos',
    subtitle: 'Estudos de Caso & Arquitetura Aplicada',
    orbitRadius: 18.6,
    orbitEccentricity: 0.93,
    orbitInclination: -0.022,
    orbitAscendingNode: 3.1,
    orbitSpeed: 0.013,
    initialAngle: 5.32,
    size: 1.3,
    axialTilt: 0.14,
    palette: {
      primary: '#CCBFA8',
      secondary: '#8A7860',
      tertiary: '#524638',
      atmosphereDay: '#E8D8BE',
      atmosphereRim: '#6E8AA8',
    },
    bodyType: 'gas',
  },
  {
    id: 'skills',
    index: '05',
    planetName: 'Planeta 05',
    label: 'Skills & Tecnologias',
    subtitle: 'Competências Técnicas, Cloud & Idiomas',
    orbitRadius: 24.0,
    orbitEccentricity: 0.91,
    orbitInclination: 0.052,
    orbitAscendingNode: 0.85,
    orbitSpeed: 0.009,
    initialAngle: 1.28,
    size: 1.12,
    axialTilt: 0.46,
    palette: {
      primary: '#C9BEA9',
      secondary: '#7D7262',
      tertiary: '#453F36',
      atmosphereDay: '#F0DEC0',
      atmosphereRim: '#6B8FB5',
    },
    hasRings: true,
    bodyType: 'ringed',
  },
  {
    id: 'contact',
    index: '06',
    planetName: 'Planeta 06',
    label: 'Contato',
    subtitle: 'Canais Profissionais & Repositórios',
    orbitRadius: 29.0,
    orbitEccentricity: 0.94,
    orbitInclination: -0.038,
    orbitAscendingNode: 1.9,
    orbitSpeed: 0.006,
    initialAngle: 4.58,
    size: 0.92,
    axialTilt: 0.34,
    palette: {
      primary: '#36587A',
      secondary: '#1D3247',
      tertiary: '#111E2B',
      atmosphereDay: '#8AB4DB',
      atmosphereRim: '#4A749E',
    },
    bodyType: 'ice',
  },
];

export function computeOrbitalPosition(
  section: CelestialSection,
  angle: number,
  target = { x: 0, y: 0, z: 0 }
) {
  if (section.orbitRadius <= 0) {
    target.x = 0;
    target.y = 0;
    target.z = 0;
    return target;
  }

  const localX = Math.cos(angle) * section.orbitRadius;
  const localZ = Math.sin(angle) * section.orbitRadius * section.orbitEccentricity;

  const cosNode = Math.cos(section.orbitAscendingNode);
  const sinNode = Math.sin(section.orbitAscendingNode);

  const rotX = localX * cosNode - localZ * sinNode;
  const rotZ = localX * sinNode + localZ * cosNode;

  const inc = section.orbitInclination;
  target.x = rotX;
  target.y = rotZ * Math.sin(inc);
  target.z = rotZ * Math.cos(inc);
  return target;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'transjordano-crm',
    title: 'Transjordano-CRM',
    subtitle: 'Gestão de Pipeline Comercial, Controle de SLA e Exportação BI',
    context:
      'Necessidade de centralizar o fluxo de oportunidades comerciais, monitorar prazos de atendimento (SLA) e estruturar o histórico de conversões e perdas no setor de transporte de cargas.',
    architecture:
      'Aplicação web modular desenvolvida em React e TypeScript integrada ao Firebase Firestore para persistência e sincronização em tempo real, com modelo de dados orientado a etapas de funil e camada de exportação para Business Intelligence.',
    features: [
      'Pipeline Kanban com transição estruturada de estágios comerciais',
      'Monitoramento de indicadores de SLA por oportunidade',
      'Registro categorizado de ganhos e motivos de perda',
      'Exportação estruturada de dados para consumo analítico',
    ],
    contribution:
      'Modelagem das entidades de dados, arquitetura do estado da aplicação, implementação das regras de movimentação do funil e integração com Firestore e Vercel.',
    stack: ['React', 'TypeScript', 'Vite', 'Firebase Firestore', 'Vercel'],
  },
  {
    id: 'smart-match',
    title: 'Smart-Match',
    subtitle: 'Compatibilização Operacional entre Cargas e Motoristas',
    context:
      'Desafio operacional de cruzar perfis de cargas disponíveis com motoristas aptos, considerando histórico real de rotas e especificações de veículos.',
    architecture:
      'Sistema independente desenvolvido com separação entre regras de filtragem operacional e interface de consulta, avaliando aderência entre origem, destino, familiaridade de trecho e tipologia veicular.',
    features: [
      'Cruzamento de histórico de origem e destino por motorista',
      'Filtragem por compatibilidade de veículo e operação',
      'Priorização objetiva de aderência para apoio à decisão logística',
    ],
    contribution:
      'Concepção da lógica de compatibilização de critérios, estruturação do repositório desacoplado e implementação da interface de consulta.',
    stack: ['TypeScript', 'React', 'Vite', 'Git & GitHub'],
  },
  {
    id: 'fatesck',
    title: 'Fatesck',
    subtitle: 'Ambiente Web Colaborativo para Organização Acadêmica',
    context:
      'Demanda por uma interface estruturada, inspirada em ambientes corporativos de comunicação, para centralizar fluxos de estudo e organização acadêmica.',
    architecture:
      'Aplicação front-end modular construída com HTML5, CSS3 e JavaScript, organizando áreas temáticas, navegação persistente e interação direta no navegador.',
    features: [
      'Navegação estruturada por canais e áreas de trabalho',
      'Interface responsiva com hierarquia visual clara',
      'Gerenciamento de estado e interações no cliente em JavaScript',
    ],
    contribution:
      'Estruturação da arquitetura de interface, design responsivo e desenvolvimento das interações principais.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
  },
];

export const SKILL_GROUPS = [
  {
    category: 'Linguagens de Programação',
    items: ['Python', 'Java', 'C# (.NET / Windows Forms / WPF)', 'TypeScript', 'JavaScript'],
  },
  {
    category: 'Bancos de Dados',
    items: ['SQL Server', 'MySQL', 'Azure SQL', 'SQL', 'Modelagem Relacional'],
  },
  {
    category: 'Backend e Serviços',
    items: ['Firebase', 'Firebase Firestore'],
  },
  {
    category: 'Cloud Computing e Arquitetura',
    items: ['Microsoft Azure Architecture', 'AWS EC2', 'AWS S3'],
  },
  {
    category: 'Containers e Infraestrutura',
    items: ['Docker'],
  },
  {
    category: 'Deploy e Hospedagem',
    items: ['Deploy de aplicações na Vercel'],
  },
  {
    category: 'Front-end & Interfaces',
    items: ['React', 'Vite', 'HTML5', 'CSS3', 'Three.js'],
  },
  {
    category: 'Dados, Engenharia & Processos',
    items: ['Power BI', 'Excel', 'Git & GitHub', 'Modelagem UML'],
  },
];

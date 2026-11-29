import type { L10n, Locale } from "@/i18n/config";

/**
 * Single source of truth for the portfolio and the CV.
 * Edit here and both the home page and /cv update in every language.
 */

export const person = {
  name: "Gonzalo Meana Balseiro",
  short: "GMB",
  nameKo: "곤살로 메아나 발세이로",
  role: {
    en: "Cloud Architect · Full-Stack Engineer",
    es: "Arquitecto Cloud · Ingeniero Full-Stack",
    ko: "클라우드 아키텍트 · 풀스택 엔지니어",
  } satisfies L10n,
  location: {
    en: "Seoul, South Korea",
    es: "Seúl, Corea del Sur",
    ko: "대한민국 서울",
  } satisfies L10n,
  coordinates: "37.5665° N · 126.9780° E",
  languagesShort: "es · en · ko",
};

export const links = {
  email: "gonzalomeanabalseiro@gmail.com",
  linkedin: "https://www.linkedin.com/in/gonzalo-meana-balseiro-90a523188/",
  github: "https://github.com/GonzaloMB",
  site: "https://gonzalomb.github.io",
};

/** Portfolio opener: one line of attitude, one of substance. */
export const intro: { kicker: L10n; body: L10n } = {
  kicker: { en: "Engineering since 2019.", es: "Ingeniando desde 2019.", ko: "2019년부터 엔지니어링." },
  body: {
    en: "I design cloud architectures and build them end to end: from the infrastructure to the last pixel, with the AI in between.",
    es: "Diseño arquitecturas cloud y las construyo de punta a punta: de la infraestructura al último píxel, con la IA en medio.",
    ko: "클라우드 아키텍처를 설계하고 처음부터 끝까지 직접 만듭니다. 인프라에서 마지막 픽셀까지, 그 사이의 AI까지.",
  },
};

/** CV profile. */
export const summary: L10n = {
  en: "Cloud architect and full-stack engineer, building production systems since 2019. End-to-end ownership from architecture and cloud infrastructure to APIs and frontends, specialised in distributed microservices, event-driven design and AI platforms built on LLMs, agents and retrieval. Engineering manager who turns ambiguous requirements into systems that are secure, observable and simple to operate.",
  es: "Arquitecto cloud e ingeniero full-stack, construyendo sistemas en producción desde 2019. De la arquitectura y la infraestructura cloud a las APIs y los frontends, especializado en microservicios distribuidos, diseño orientado a eventos y plataformas de IA con LLM, agentes y RAG. Engineering manager que convierte requisitos ambiguos en sistemas seguros, observables y fáciles de operar.",
  ko: "2019년부터 프로덕션 시스템을 만들어 온 클라우드 아키텍트이자 풀스택 엔지니어입니다. 아키텍처와 클라우드 인프라부터 API와 프론트엔드까지 책임지며, 분산 마이크로서비스, 이벤트 기반 설계, LLM·에이전트·검색 기반 AI 플랫폼을 전문으로 합니다. 모호한 요구사항을 안전하고 관측 가능하며 운영하기 쉬운 시스템으로 만드는 엔지니어링 매니저입니다.",
};

/** First day of the first role. Every "N+ years" on the site counts from here. */
export const CAREER_START = "2019-07";

/** Whole years since CAREER_START. Read at build time; the deploy workflow rebuilds monthly, so it stays current. */
export function careerYears(now = new Date()): number {
  const [y, m] = CAREER_START.split("-").map(Number);
  return Math.floor((now.getUTCFullYear() * 12 + now.getUTCMonth() - (y * 12 + m - 1)) / 12);
}

const years = careerYears();

/** Lead lines for the CV, right under the profile. */
export const highlights: L10n[] = [
  {
    en: "Design and build the cloud and full-stack architecture of Samil PwC's generative-AI products: XBRL AI, Document Builder, Business Report Translation and Tax Agent.",
    es: "Diseño y construyo la arquitectura cloud y full-stack de los productos de IA generativa de Samil PwC: XBRL AI, Document Builder, Business Report Translation y Tax Agent.",
    ko: "삼일PwC 생성형 AI 제품(XBRL AI, Document Builder, Business Report Translation, Tax Agent)의 클라우드·풀스택 아키텍처 설계·구축.",
  },
  {
    en: "Built Tax Agent, a tax AI grounded in 400,000+ expert documents, now sold as SaaS to hundreds of companies.",
    es: "Desarrollé Tax Agent, una IA fiscal basada en más de 400.000 documentos expertos que hoy se vende como SaaS a cientos de empresas.",
    ko: "40만 건 이상의 전문 자료 기반 세무 AI Tax Agent 구축, 수백 개 법인에 SaaS로 판매 중.",
  },
  {
    en: "Built Business Report Translation on the team's translation research: #1 in the WMT 2024 patent task, presented at EMNLP 2024 in Miami.",
    es: "Desarrollé Business Report Translation sobre la investigación de traducción del equipo: #1 en la tarea de patentes de WMT 2024, presentada en EMNLP 2024 en Miami.",
    ko: "팀의 번역 연구를 바탕으로 Business Report Translation 구축: WMT 2024 특허 부문 1위, 마이애미 EMNLP 2024 발표.",
  },
  {
    en: `${years}+ years of international experience with teams and clients in South Korea, Spain, the United Kingdom, Australia, Mexico and the United States.`,
    es: `Más de ${years} años de experiencia internacional con equipos y clientes de Corea del Sur, España, Reino Unido, Australia, México y Estados Unidos.`,
    ko: `한국, 스페인, 영국, 호주, 멕시코, 미국의 팀·고객과 함께한 ${years}년 이상의 글로벌 경험.`,
  },
];

export type Project = { name: string; text: L10n };

export type Role = {
  id: string;
  company: string;
  city: L10n;
  start: string;
  end: string | null;
  title: L10n;
  projects: Project[];
};

const seoul: L10n = { en: "Seoul", es: "Seúl", ko: "서울" };
const madrid: L10n = { en: "Madrid", es: "Madrid", ko: "마드리드" };

export const experience: Role[] = [
  {
    id: "pwc-manager",
    company: "Samil PwC",
    city: seoul,
    start: "2026-01",
    end: null,
    title: {
      en: "Manager · Cloud & Full-Stack Engineer, Generative AI",
      es: "Manager · Ingeniero Cloud y Full-Stack, IA Generativa",
      ko: "매니저 · 클라우드 & 풀스택 엔지니어, 생성형 AI 팀",
    },
    projects: [
      {
        name: "XBRL AI",
        text: {
          en: "Design and build an XBRL financial-reporting review platform (React/TypeScript, FastAPI, Python agent services): AI pipelines compare DSD and XBRL filings, flag tagging inconsistencies, stream results in real time and update mappings from prior reports, taxonomies and DART.",
          es: "Diseño y construyo una plataforma de revisión de reportes financieros XBRL (React/TypeScript, FastAPI, servicios de agentes en Python): pipelines con IA comparan DSD y XBRL, detectan inconsistencias de tagging, transmiten resultados en tiempo real y actualizan los mapeos a partir de reportes previos, taxonomías y DART.",
          ko: "XBRL 재무 보고 검토 플랫폼 설계·구축(React/TypeScript, FastAPI, Python 에이전트 서비스): AI 파이프라인이 DSD와 XBRL을 비교해 태깅 불일치를 찾고, 결과를 실시간 스트리밍하며, 이전 보고서·택소노미·DART로 매핑 갱신.",
        },
      },
      {
        name: "Document Builder",
        text: {
          en: "Design and build an AI platform that runs multi-agent research over the web and DART filings and delivers reports, PPTX decks, DOCX documents and infographics: React/TypeScript frontend and FastAPI microservices, with slides generated from a custom markup language.",
          es: "Diseño y construyo una plataforma de IA que investiga con flujos multiagente sobre la web y DART y entrega informes, presentaciones PPTX, documentos DOCX e infografías: frontend React/TypeScript y microservicios FastAPI, con slides generadas desde un lenguaje de marcado propio.",
          ko: "웹·DART 대상 멀티 에이전트 리서치로 보고서, PPTX, DOCX, 인포그래픽을 만드는 AI 플랫폼 설계·구축: React/TypeScript 프론트엔드와 FastAPI 마이크로서비스, 자체 마크업 언어 기반 슬라이드 생성.",
        },
      },
    ],
  },
  {
    id: "pwc-senior",
    company: "Samil PwC",
    city: seoul,
    start: "2024-06",
    end: "2026-01",
    title: {
      en: "Senior Associate · Cloud & Full-Stack Engineer, Generative AI",
      es: "Senior Associate · Ingeniero Cloud y Full-Stack, IA Generativa",
      ko: "시니어 어소시에이트 · 클라우드 & 풀스택 엔지니어, 생성형 AI 팀",
    },
    projects: [
      {
        name: "Business Report Translation",
        text: {
          en: "Built an LLM translation platform for business and financial reports (SvelteKit/TypeScript, Python, NATS JetStream, Azure) with expert glossaries and terminology selection. The team's model ranked #1 in the WMT 2024 patent task; research presented at EMNLP 2024.",
          es: "Desarrollé una plataforma de traducción con LLM para informes empresariales y financieros (SvelteKit/TypeScript, Python, NATS JetStream, Azure) con glosarios expertos y selección terminológica. El modelo del equipo quedó #1 en la tarea de patentes de WMT 2024; investigación presentada en EMNLP 2024.",
          ko: "전문가 용어집과 용어 선택을 갖춘 비즈니스·재무 보고서 LLM 번역 플랫폼 구축(SvelteKit/TypeScript, Python, NATS JetStream, Azure). 팀 모델이 WMT 2024 특허 부문 1위, EMNLP 2024에서 연구 발표.",
        },
      },
      {
        name: "Tax Agent",
        text: {
          en: "Built a tax AI agent that answers in real time from 400,000+ expert documents, with the evidence: hybrid retrieval (search engine and vector database) behind a Python API, validated on millions of internal queries and sold as SaaS to hundreds of companies.",
          es: "Agente de IA fiscal que responde en tiempo real, con evidencias, sobre más de 400.000 documentos expertos: búsqueda híbrida (motor de búsqueda y base vectorial) tras una API en Python, validado con millones de consultas internas y vendido como SaaS a cientos de empresas.",
          ko: "40만 건 이상의 전문 자료로 근거와 함께 실시간 답변하는 세무 AI 에이전트 구축: Python API 뒤의 하이브리드 검색(검색 엔진 + 벡터 DB), 사내 수백만 건 사용으로 검증 후 수백 개 법인에 SaaS로 판매.",
        },
      },
      {
        name: "Web AI 365",
        text: {
          en: "Built a chat over Microsoft service documentation: scraped pages become an LLM-generated tree of metadata nodes that a RAG traversal walks to the precise answer and its sources.",
          es: "Desarrollé un chat sobre la documentación de servicios de Microsoft: las páginas extraídas se convierten en un árbol de nodos generado por LLM que un recorrido RAG baja hasta la respuesta precisa y sus fuentes.",
          ko: "Microsoft 서비스 문서 기반 채팅 구축: 수집한 페이지를 LLM이 메타데이터 노드 트리로 만들고, RAG 탐색이 트리를 따라 정확한 답과 출처를 찾음.",
        },
      },
      {
        name: "Proposal · DeepResearch",
        text: {
          en: "Designed a gRPC microservice architecture in which Go services orchestrate DART search, Python processing and PDF/PPT generation for complex research queries.",
          es: "Diseñé una arquitectura de microservicios sobre gRPC en la que servicios en Go orquestan la búsqueda en DART, el procesamiento en Python y la generación de PDF/PPT para consultas de investigación complejas.",
          ko: "Go 서비스가 DART 검색, Python 처리, PDF/PPT 생성을 오케스트레이션하는 복합 리서치용 gRPC 마이크로서비스 아키텍처 설계.",
        },
      },
      {
        name: "Samsung Knowledge Chatbot",
        text: {
          en: "Built an internal Q&A app over Samsung technical documentation (SvelteKit/TypeScript, Python/FastAPI): RAG over a vector database with cited sources and structured outputs.",
          es: "Desarrollé una app interna de preguntas y respuestas sobre documentación técnica de Samsung (SvelteKit/TypeScript, Python/FastAPI): RAG sobre base vectorial con fuentes citadas y salidas estructuradas.",
          ko: "삼성 기술 문서 기반 사내 Q&A 앱 구축(SvelteKit/TypeScript, Python/FastAPI): 출처 인용과 구조화된 출력을 갖춘 벡터 DB 기반 RAG.",
        },
      },
    ],
  },
  {
    id: "deloitte",
    company: "Deloitte",
    city: madrid,
    start: "2022-09",
    end: "2024-06",
    title: {
      en: "Consultant Developer · Full-Stack & Cloud, SAP BTP",
      es: "Consultor desarrollador · Full-Stack y Cloud, SAP BTP",
      ko: "컨설턴트 개발자 · 풀스택·클라우드, SAP BTP",
    },
    projects: [
      {
        name: "Keystone · Woodside",
        text: {
          en: "Clean-core migration of Woodside's on-premise SAP system (energy, Australia) to SAP BTP and HANA Cloud: standard transactions stay on-premise, custom Z developments rebuilt on CAP (Node.js) and HANA scripts connected to it. Launchpad with XSUAA and per-app roles, customised Fiori Elements and freestyle UI5 apps and reports, HDI containers for local development, CI/CD with MTA.",
          es: "Migración clean core del SAP on-premise de Woodside (energía, Australia) a SAP BTP y HANA Cloud: el estándar sigue on-premise y los desarrollos Z pasan a CAP (Node.js) y scripts HANA conectados a él. Launchpad con XSUAA y roles por app, Fiori Elements personalizado, UI5 freestyle e informes, contenedores HDI en local y CI/CD con MTA.",
          ko: "Woodside(호주 에너지 기업)의 온프레미스 SAP를 SAP BTP·HANA Cloud로 클린 코어 마이그레이션: 표준 트랜잭션은 온프레미스에 두고, Z 커스텀 개발은 온프레미스와 연결된 CAP(Node.js)와 HANA 스크립트로 재구축. XSUAA·앱별 역할의 런치패드, 커스터마이징한 Fiori Elements·프리스타일 UI5 앱과 리포트, 로컬 개발용 HDI 컨테이너, MTA 기반 CI/CD.",
        },
      },
      {
        name: "HR · time reporting",
        text: {
          en: "Built time reporting on SAP BTP for a project-based workforce: SAPUI5 apps for entry, approvals and administration on CAP (Node.js) and HANA Cloud, with validation rules, reminders, notifications, role-based access and CI/CD.",
          es: "Desarrollé el registro de horas en SAP BTP para una plantilla por proyectos: apps SAPUI5 de registro, aprobaciones y administración sobre CAP (Node.js) y HANA Cloud, con reglas de validación, recordatorios, notificaciones, acceso por roles y CI/CD.",
          ko: "프로젝트 기반 인력을 위한 SAP BTP 근무시간 보고 구축: CAP(Node.js)·HANA Cloud 위의 입력·승인·관리 SAPUI5 앱, 검증 규칙, 알림, 역할 기반 접근, CI/CD.",
        },
      },
      {
        name: "Innovation · seasonal staffing",
        text: {
          en: "Built a profile and job-offer manager for seasonal staff: AppGyver frontend, CAP (Node.js) backend and SQL database, delivered with Agile and Jira.",
          es: "Desarrollé un gestor de perfiles y ofertas de trabajo para fijos discontinuos: frontend en AppGyver, backend CAP (Node.js) y base de datos SQL, con Agile y Jira.",
          ko: "계절 고용직을 위한 프로필·채용 공고 관리 앱 구축: AppGyver 프론트엔드, CAP(Node.js) 백엔드, SQL DB, Agile과 Jira로 진행.",
        },
      },
    ],
  },
  {
    id: "unisys-ui5",
    company: "Unisys",
    city: madrid,
    start: "2021-01",
    end: "2022-09",
    title: {
      en: "SAP UI5 & Fiori UX Analyst-Developer",
      es: "Analista-desarrollador UX, SAP UI5 y Fiori",
      ko: "SAP UI5·Fiori UX 분석가·개발자",
    },
    projects: [
      {
        name: "Repsol RIGEL",
        text: {
          en: "Built maintenance tables with CDS and Fiori Elements list reports extended with UI5, and UI5 tools that moved laboratory hours into SAP CO, where they become euros to allocate across areas.",
          es: "Tablas de mantenimiento con CDS y list reports de Fiori Elements extendidos con UI5, y herramientas UI5 que llevaron las horas de laboratorio a SAP CO, donde se convierten en euros para repartir entre áreas.",
          ko: "CDS와 UI5로 확장한 Fiori Elements 리스트 리포트 유지보수 테이블, 실험실 근무시간을 SAP CO로 옮겨 금액으로 환산·부서 간 배분하는 UI5 도구 개발.",
        },
      },
      {
        name: "Repsol ADA",
        text: {
          en: "Built project approvals under Regulation 060 on investments, divestments and expenses (CDS, BOPF, Fiori Elements, SAPUI5), with mobile access and SAP and non-SAP integration.",
          es: "Aprobación de proyectos según el Reglamento 060 de inversiones, desinversiones y gastos (CDS, BOPF, Fiori Elements, SAPUI5), con acceso móvil e integración SAP y no SAP.",
          ko: "투자·매각·비용에 관한 규정 060에 따른 프로젝트 승인 개발(CDS, BOPF, Fiori Elements, SAPUI5), 모바일 지원과 SAP·비SAP 연동.",
        },
      },
      {
        name: "Naturgy",
        text: {
          en: "Moved SAP PPM to a Fiori Elements list report (CDS, BOPF), extended with UI5 for file upload and validation.",
          es: "Migré SAP PPM a un list report de Fiori Elements (CDS, BOPF), extendido con UI5 para carga y validación de ficheros.",
          ko: "SAP PPM을 Fiori Elements 리스트 리포트(CDS, BOPF)로 이전하고 파일 업로드·검증용 UI5 확장 개발.",
        },
      },
    ],
  },
  {
    id: "unisys-basis",
    company: "Unisys",
    city: madrid,
    start: CAREER_START,
    end: "2020-12",
    title: {
      en: "Systems Technician · SAP Basis NetWeaver Consultant",
      es: "Técnico de sistemas · Consultor SAP Basis NetWeaver",
      ko: "시스템 엔지니어 · SAP Basis NetWeaver 컨설턴트",
    },
    projects: [
      {
        name: "Heineken (MX)",
        text: {
          en: "Assessed SAP vendor management: mapped the previous vendor's tasks, proposed improvements, routed tickets between maintenance and Basis and wrote one team how-to.",
          es: "Assessment de SAP Vendor Management: tareas del proveedor anterior, propuestas de mejora, tickets entre mantenimiento y Basis y un how-to único del equipo.",
          ko: "SAP 벤더 관리 평가: 이전 벤더 업무 정리, 개선안 제안, 유지보수·Basis 간 티켓 처리, 팀 how-to 문서 통합.",
        },
      },
      {
        name: "Heineken (US)",
        text: {
          en: "OCC monitoring with Solution Manager, user administration and EWA report analysis.",
          es: "Monitorización OCC con Solution Manager, alta de usuarios y análisis de informes EWA.",
          ko: "Solution Manager 기반 OCC 모니터링, 사용자 생성, EWA 리포트 분석.",
        },
      },
      {
        name: "Montesano",
        text: {
          en: "SAP system audits, EWA analysis and technical reports.",
          es: "Auditorías de sistemas SAP, análisis EWA e informes técnicos.",
          ko: "SAP 시스템 감사, EWA 분석, 기술 리포트 작성.",
        },
      },
    ],
  },
];

export type System = {
  id: string;
  name: string;
  org: string;
  year: string;
  /** Short proof point shown as a stamp on the sheet, e.g. a ranking or scale. */
  badge?: string;
  text: L10n;
  stack: string[];
  /** Architecture drawing in the blueprint DSL (src/lib/blueprint.ts). Keep it to three columns. */
  diagram: string;
};

export const systems: System[] = [
  {
    id: "xbrl",
    name: "XBRL AI",
    org: "Samil PwC",
    year: "2026–",
    text: {
      en: "Reviews XBRL financial filings against their DSD source, flags tagging errors and streams the fixes back to the analyst in real time.",
      es: "Revisa reportes financieros XBRL contra su documento DSD, detecta errores de tagging y devuelve las correcciones al analista en tiempo real.",
      ko: "XBRL 재무 공시를 원본 DSD와 대조해 태깅 오류를 찾고, 수정안을 분석가에게 실시간으로 전달합니다.",
    },
    stack: ["React", "TypeScript", "FastAPI", "Python agents", "SSE"],
    diagram: `
group 0,2 3x1 "reference data"
node user   0,0 "analyst" actor
node ui     1,0 "React · TS" "review console" app
node api    2,0 "FastAPI" "jobs · streaming" service
node docs   0,1 "DSD + XBRL" "filing pair" doc
node agents 1,1 "agent services" "Python" agent
node llm    2,1 "LLM" "diff · tag check" model
node prior  0,2 "prior reports" "mappings" db
node tax    1,2 "taxonomies" "XBRL" db
node dart   2,2 "DART" "public filings" ext
edge user -> ui
edge ui <-> api "SSE"
edge api -> agents "jobs"
edge docs -> agents
edge agents <-> llm
edge agents -> prior
edge agents -> tax
edge agents -> dart`,
  },
  {
    id: "documentbuilder",
    name: "Document Builder",
    org: "Samil PwC",
    year: "2026–",
    text: {
      en: "Turns one complex question into a multi-agent research run over the web and DART, and ships the result as slides, documents and infographics.",
      es: "Convierte una pregunta compleja en una investigación multiagente sobre la web y DART, y entrega el resultado como slides, documentos e infografías.",
      ko: "하나의 복잡한 질문을 웹과 DART를 대상으로 한 멀티 에이전트 리서치로 바꾸고, 결과를 슬라이드·문서·인포그래픽으로 제공합니다.",
    },
    stack: ["React", "TypeScript", "FastAPI", "Multi-agent", "Microservices"],
    diagram: `
node user    0,0 "analyst" actor
node ui      1,0 "React · TS" "workspace" app
node gw      2,0 "FastAPI" "gateway" service
node src     0,1 "web · DART" "sources" ext
node agents  1,1 "research agents" "deep research" agent
node planner 2,1 "planner" "multi-agent flow" agent
node docproc 0,2 "doc processing" "FastAPI" service
node writer  1,2 "report writer" "outline → report" agent
node slides  2,2 "slide service" "PPTX · DOCX" service
edge user -> ui
edge ui <-> gw "stream"
edge gw -> planner
edge planner -> agents "tasks"
edge agents <-> src
edge src -> docproc
edge docproc -> writer
edge agents -> writer
edge writer -> slides`,
  },
  {
    id: "brt",
    name: "Business Report Translation",
    org: "Samil PwC",
    year: "2024–",
    badge: "WMT 2024 · #1 patent task",
    text: {
      en: "Translation for business reports that keeps domain terminology exact, using expert glossaries and a term-selection step before the LLM. Presented at EMNLP 2024 in Miami.",
      es: "Traducción de informes empresariales que mantiene exacta la terminología del dominio, con glosarios expertos y un paso de selección de términos antes del LLM. Presentado en EMNLP 2024 en Miami.",
      ko: "전문가 용어집과 LLM 이전의 용어 선택 단계로 도메인 용어를 정확하게 지키는 비즈니스 보고서 번역. 마이애미 EMNLP 2024에서 발표.",
    },
    stack: ["SvelteKit", "TypeScript", "Python", "NATS JetStream", "Azure", "LLM"],
    diagram: `
group 1,0 2x3 "backend · Azure"
node user  0,0 "analyst" actor
node ui    0,1 "SvelteKit · TS" "upload · review" app
node gloss 2,0 "expert glossaries" "term dictionaries" db
node api   1,1 "Python API" "translation jobs" service
node terms 2,1 "term selection" "trie matcher" service
node llm   1,2 "LLM" "terminology-aware" model
node out   2,2 "translated report" "terms preserved" doc
edge user -> ui
edge ui <-> api
edge api -> terms
edge gloss -> terms
edge terms -> llm "constraints"
edge llm -> out`,
  },
  {
    id: "taxagent",
    name: "Tax Agent",
    org: "Samil PwC",
    year: "2024–",
    badge: "SaaS · 400k+ documents",
    text: {
      en: "Answers tax questions from 400,000+ expert documents in real time, always with its evidence. Sold as SaaS to hundreds of companies.",
      es: "Responde preguntas fiscales a partir de más de 400.000 documentos expertos en tiempo real, siempre con su evidencia. Comercializado como SaaS a cientos de empresas.",
      ko: "40만 건 이상의 전문 자료로 세무 질문에 실시간으로 답하고, 항상 근거를 함께 제시합니다. 수백 개 법인에 SaaS로 판매 중.",
    },
    stack: ["Python", "Hybrid RAG", "Vector DB", "Search", "SaaS"],
    diagram: `
group 0,1 2x1 "hybrid retrieval"
node user   0,0 "client" actor
node ui     1,0 "Tax Agent" "SaaS web app" app
node api    2,0 "Python API" "agent" agent
node search 0,1 "search engine" "lexical" service
node vec    1,1 "vector DB" "semantic" vector
node llm    2,1 "LLM" "grounded answer" model
node corpus 0,2 "expert corpus" "400k+ documents" db w=2
node answer 2,2 "answer" "+ evidence" doc
edge user -> ui
edge ui <-> api
edge api -> vec "retrieve"
edge api -> llm
edge corpus -> search
edge corpus -> vec
edge vec -> llm "top-k"
edge llm -> answer`,
  },
  {
    id: "keystone",
    name: "Keystone · Clean Core on BTP",
    org: "Deloitte · Woodside",
    year: "2022–24",
    text: {
      en: "Clean-core migration to SAP BTP for Woodside (Australia): standard transactions stay on-premise, custom Z developments rebuilt on CAP and HANA Cloud, behind a launchpad with per-app roles.",
      es: "Migración clean core a SAP BTP para Woodside (Australia): las transacciones estándar se quedan on-premise y los desarrollos Z se reconstruyen en CAP y HANA Cloud, tras un launchpad con roles por aplicación.",
      ko: "Woodside(호주)를 위한 SAP BTP 클린 코어 마이그레이션: 표준 트랜잭션은 온프레미스에 두고, Z 커스텀 개발은 CAP와 HANA Cloud로 재구축해 앱별 역할을 갖춘 런치패드로 제공.",
    },
    stack: ["CAP", "HANA Cloud", "XSUAA", "Fiori Elements", "UI5", "MTA"],
    diagram: `
group 1,0 2x3 "SAP BTP"
node user  0,0 "business users" actor
node lp    1,0 "Fiori launchpad" "Elements + UI5 apps" app
node xsuaa 2,0 "XSUAA" "roles per app" service
node cicd  0,1 "CI/CD" "MTA build" ext
node cap   1,1 "CAP · Node.js" "Z logic, clean core" service
node hana  2,1 "HANA Cloud" "HDI · SQLScript" db
node onp   0,2 "SAP on-premise" "standard transactions" ext
node rep   2,2 "reports" "analytical apps" app
edge user -> lp
edge lp -> xsuaa "login"
edge lp <-> cap "OData v4"
edge cicd --> cap "deploy"
edge cap <-> hana
edge hana -> rep
edge cap <-> onp "Cloud Connector" v`,
  },
  {
    id: "timesheets",
    name: "HR Time Reporting",
    org: "Deloitte",
    year: "2022–24",
    text: {
      en: "Timesheets, approvals and an admin console for a project-based workforce, with rules, reminders and role-based access.",
      es: "Partes de horas, aprobaciones y consola de administración para una plantilla por proyectos, con reglas, recordatorios y acceso por roles.",
      ko: "프로젝트 기반 인력을 위한 근무시간 입력, 승인, 관리 콘솔. 규칙, 알림, 역할 기반 접근.",
    },
    stack: ["UI5", "CAP", "HANA Cloud", "CI/CD"],
    diagram: `
group 1,0 2x3 "SAP BTP"
node emp   0,0 "employees" actor
node mgr   0,1 "managers" actor
node admin 0,2 "admins" actor
node entry 1,0 "time entry" "UI5" app
node appr  1,1 "approvals" "UI5" app
node cons  1,2 "admin console" "UI5" app
node inbox 2,0 "task inbox" "notifications" ext
node cap   2,1 "CAP · Node.js" "rules · reminders" service
node hana  2,2 "HANA Cloud" "roles · data" db
edge emp -> entry
edge mgr -> appr
edge admin -> cons
edge entry -> cap h
edge appr -> cap
edge cons -> cap h
edge cap -> inbox "notify"
edge cap <-> hana`,
  },
];

/** What the home page's Side projects section draws for each project. */
export type Figure = "planet" | "chain" | "plant" | "saucer" | "ripple" | "jellyfish" | "lorenz";

export type Repo = { name: string; url: string; stars: number; lang: string; text: L10n; figure: Figure };

export const repos: Repo[] = [
  {
    name: "z_demo_flight_cds",
    url: "https://github.com/GonzaloMB/z_demo_flight_cds",
    stars: 12,
    lang: "ABAP CDS",
    figure: "saucer",
    text: {
      en: "Analytical List Page with ABAP CDS views and annotations.",
      es: "Analytical List Page con vistas ABAP CDS y anotaciones.",
      ko: "ABAP CDS 뷰와 어노테이션으로 만든 Analytical List Page.",
    },
  },
  {
    name: "SmartTable-App-UI5",
    url: "https://github.com/GonzaloMB/SmartTable-App-UI5",
    stars: 10,
    lang: "UI5",
    figure: "ripple",
    text: {
      en: "A SmartTable app built from scratch.",
      es: "Una app con SmartTable desde cero.",
      ko: "처음부터 만든 SmartTable 앱.",
    },
  },
  {
    name: "Upload-CSV_SAP-CAP",
    url: "https://github.com/GonzaloMB/Upload-CSV_SAP-CAP",
    stars: 7,
    lang: "CAP",
    figure: "jellyfish",
    text: {
      en: "Bulk CSV upload for an extended Fiori Elements app on CAP.",
      es: "Carga masiva de CSV para una app Fiori Elements extendida sobre CAP.",
      ko: "CAP 기반 확장 Fiori Elements 앱의 CSV 대량 업로드.",
    },
  },
  {
    name: "smartchart_pdf_print_ui5",
    url: "https://github.com/GonzaloMB/smartchart_pdf_print_ui5",
    stars: 3,
    lang: "UI5",
    figure: "lorenz",
    text: {
      en: "Print a SmartChart from an Analytical List Page to PDF.",
      es: "Imprimir a PDF un SmartChart de una Analytical List Page.",
      ko: "Analytical List Page의 SmartChart를 PDF로 인쇄.",
    },
  },
];

export type SideProject = {
  name: string;
  url: string;
  /** Running for real customers, as opposed to an open-source tool. */
  live: boolean;
  kind: L10n;
  text: L10n;
  stack: string[];
  /** Slug of the blog post that tells the story. */
  post: string;
  /** Short right-hand column in the home page's listing. */
  tagline: L10n;
  /** How the home page draws it. */
  figure: Figure;
};

export const sideProjects: SideProject[] = [
  {
    name: "HostForGames",
    url: "https://www.hostforgames.com",
    live: true,
    kind: { en: "live · game-server hosting", es: "en producción · hosting de juegos", ko: "운영 중 · 게임 서버 호스팅" },
    text: {
      en: "Game-server hosting with 100+ users. From payment to a running server, automated: PayPal, Pterodactyl and Docker, with Cloudflare in front.",
      es: "Hosting de servidores de juegos con más de 100 usuarios. Del pago al servidor encendido, automatizado: PayPal, Pterodactyl y Docker, con Cloudflare delante.",
      ko: "100명 이상이 쓰는 게임 서버 호스팅. 결제부터 서버 실행까지 자동화: PayPal, Pterodactyl, Docker, 그리고 앞단의 Cloudflare.",
    },
    stack: ["SvelteKit", "SQLite", "Pterodactyl", "Docker", "Cloudflare"],
    post: "hostforgames-game-server-hosting",
    tagline: { en: "100+ users", es: "+100 usuarios", ko: "사용자 100명+" },
    figure: "planet",
  },
  {
    name: "claude-multi",
    url: "https://github.com/GonzaloMB/claude-multi",
    live: false,
    kind: { en: "open source · Claude Code", es: "open source · Claude Code", ko: "오픈소스 · Claude Code" },
    text: {
      en: "Two or more Claude Pro accounts as one Claude Code session: when one hits its limit, the conversation carries on in the next.",
      es: "Dos o más cuentas Claude Pro como una sola sesión de Claude Code: cuando una llega al límite, la conversación sigue en la siguiente.",
      ko: "Claude Pro 계정 여러 개를 하나의 Claude Code 세션처럼: 한 계정이 한도에 닿으면 대화가 다음 계정에서 이어집니다.",
    },
    stack: ["zsh", "TypeScript", "Claude Code"],
    post: "claude-multi-pro-max",
    tagline: { en: "N× Claude Pro", es: "N× Claude Pro", ko: "Claude Pro N개" },
    figure: "chain",
  },
  {
    name: "gonnawork",
    url: "https://github.com/GonzaloMB/gonnawork",
    live: false,
    kind: { en: "open source · macOS", es: "open source · macOS", ko: "오픈소스 · macOS" },
    text: {
      en: "My macOS workspace as code: one idempotent installer for the terminal, the dotfiles and a Herdr layout for coding with agents.",
      es: "Mi entorno macOS como código: un instalador idempotente para la terminal, los dotfiles y un layout de Herdr para programar con agentes.",
      ko: "코드로 관리하는 macOS 작업 환경: 터미널, dotfiles, 에이전트 코딩용 Herdr 레이아웃을 설치하는 멱등성 있는 스크립트 하나.",
    },
    stack: ["zsh", "Herdr", "Homebrew", "Neovim"],
    post: "gonnawork-macos-workspace",
    tagline: { en: "macOS setup", es: "entorno macOS", ko: "macOS 환경" },
    figure: "plant",
  },
];

export const skills: { group: string; label: L10n; items: string[] }[] = [
  {
    group: "architecture",
    label: { en: "Architecture", es: "Arquitectura", ko: "아키텍처" },
    items: ["Microservices", "Multi-agent systems", "RAG", "Event-driven", "gRPC", "Streaming (SSE)", "Idempotency", "Distributed locks"],
  },
  {
    group: "messaging",
    label: { en: "Messaging", es: "Mensajería", ko: "메시징" },
    items: ["NATS", "JetStream", "Redis Streams", "Azure Queue Storage"],
  },
  {
    group: "cloud",
    label: { en: "Cloud", es: "Cloud", ko: "클라우드" },
    items: ["Azure", "Kubernetes (AKS)", "Docker", "CI/CD", "Entra ID", "IAM", "SAP BTP"],
  },
  {
    group: "ai",
    label: { en: "AI engineering", es: "Ingeniería de IA", ko: "AI 엔지니어링" },
    items: ["LLMs", "Agents", "Vector DBs", "Hybrid search", "Prompt engineering"],
  },
  {
    group: "backend",
    label: { en: "Backend", es: "Backend", ko: "백엔드" },
    items: ["Python (FastAPI)", "Node.js", "Go"],
  },
  {
    group: "frontend",
    label: { en: "Frontend", es: "Frontend", ko: "프론트엔드" },
    items: ["React", "TypeScript", "SvelteKit", "Next.js", "Tailwind CSS"],
  },
  {
    group: "sap",
    label: { en: "SAP", es: "SAP", ko: "SAP" },
    items: ["CAP", "CDS", "UI5 / Fiori", "HANA Cloud", "ABAP", "OData"],
  },
  {
    group: "data",
    label: { en: "Data", es: "Datos", ko: "데이터" },
    items: ["SQL", "HANA", "MongoDB", "Redis"],
  },
];

export const certifications: { code: string; name: string; url: string }[] = [
  {
    code: "C_ABAPD_2309",
    name: "SAP Certified Associate – Back-End Developer – ABAP Cloud",
    url: "https://www.credly.com/badges/d32b1ebe-a03b-4c4b-981f-efcd3aec09a5/linked_in_profile",
  },
  {
    code: "C_FIORDEV_22",
    name: "SAP Certified Development Associate – SAP Fiori Application Developer",
    url: "https://www.credly.com/badges/78a7ecd2-6b09-4eb5-80a7-a95e44277c4e/linked_in_profile",
  },
  {
    code: "C_LCNC_02",
    name: "SAP Certified Citizen Developer Associate – SAP Build Low-Code/No-Code",
    url: "https://www.credly.com/badges/2f711bad-ca09-4f8d-84c5-f812a4c3226b/linked_in_profile",
  },
  {
    code: "C_FIOAD_1909",
    name: "SAP Certified Technology Associate – SAP Fiori System Administration",
    url: "https://www.credly.com/badges/8b5791bc-b41d-4700-a69d-199344e537ed/linked_in",
  },
];

export const education: { title: L10n; school: L10n; years: string }[] = [
  {
    title: {
      en: "Higher Technician in Networked Computer Systems Administration",
      es: "Técnico Superior en Administración de Sistemas Informáticos en Red",
      ko: "네트워크 컴퓨터 시스템 관리 고등 기술 과정",
    },
    school: {
      en: "Andel Technological Institute",
      es: "Instituto Tecnológico Andel",
      ko: "Andel Technological Institute",
    },
    years: "2018–2020",
  },
  {
    title: {
      en: "Technician in Telecommunications Installations",
      es: "Técnico en Instalaciones de Telecomunicaciones",
      ko: "통신 설비 기술 과정",
    },
    school: {
      en: "Andel Technological Institute",
      es: "Instituto Tecnológico Andel",
      ko: "Andel Technological Institute",
    },
    years: "2016–2018",
  },
];

export const spokenLanguages: { name: L10n; level: L10n }[] = [
  { name: { en: "Spanish", es: "Español", ko: "스페인어" }, level: { en: "Native", es: "Nativo", ko: "원어민" } },
  { name: { en: "English", es: "Inglés", ko: "영어" }, level: { en: "Advanced", es: "Avanzado", ko: "고급" } },
  { name: { en: "Korean", es: "Coreano", ko: "한국어" }, level: { en: "A2 · basic", es: "A2 · básico", ko: "A2 · 초급" } },
];

export type PressItem = {
  outlet: string;
  kind: "press" | "paper";
  /** Language the source is published in, flagged for readers of the other languages. */
  sourceLang?: Locale;
  /** Edition in another language, served to readers who do not read the original's. */
  alt?: { lang: Locale; url: string };
  /** Headline as published. */
  original: string;
  title: L10n;
  note: L10n;
  date: string;
  url: string;
};

/** Press and publications. The Press section only renders when this list has entries. */
export const press: PressItem[] = [
  {
    outlet: "매일경제 · Maeil Business",
    kind: "press",
    original: "삼일이 만든 세무AI, 수백개 회사가 사갔죠",
    title: {
      en: "“Hundreds of companies bought the tax AI Samil built”",
      es: "«Cientos de empresas compraron la IA fiscal que creó Samil»",
      ko: "“삼일이 만든 세무AI, 수백개 회사가 사갔죠”",
    },
    note: {
      en: "Profile of the Samil PwC GenAI team and Tax Agent.",
      es: "Reportaje sobre el equipo GenAI de Samil PwC y Tax Agent.",
      ko: "삼일PwC GenAI 팀과 택스 에이전트 소개.",
    },
    date: "2026-07-14",
    sourceLang: "ko",
    url: "https://www.mk.co.kr/news/stock/12098503",
    alt: { lang: "en", url: "https://www.mk.co.kr/en/stock/12098503" },
  },
  {
    outlet: "arXiv · WMT 2024",
    kind: "paper",
    original: "Efficient Terminology Integration for LLM-based Translation in Specialized Domains",
    title: {
      en: "Efficient Terminology Integration for LLM-based Translation in Specialized Domains",
      es: "Efficient Terminology Integration for LLM-based Translation in Specialized Domains",
      ko: "Efficient Terminology Integration for LLM-based Translation in Specialized Domains",
    },
    note: {
      en: "Team research behind Business Report Translation, presented at EMNLP 2024 in Miami.",
      es: "Investigación del equipo detrás de Business Report Translation, presentada en EMNLP 2024 en Miami.",
      ko: "Business Report Translation의 기반이 된 팀 연구, 마이애미 EMNLP 2024에서 발표.",
    },
    date: "2024-10-21",
    url: "https://arxiv.org/abs/2410.15690",
  },
  {
    outlet: "한국경제TV · Hankyung TV",
    kind: "press",
    original: "삼일PwC 번역AI, 국제대회서 1위…'챗GPT보다 정확'",
    title: {
      en: "Samil PwC's translation AI ranks first at an international competition: “more accurate than ChatGPT”",
      es: "La IA de traducción de Samil PwC, primera en una competición internacional: «más precisa que ChatGPT»",
      ko: "삼일PwC 번역AI, 국제대회서 1위…'챗GPT보다 정확'",
    },
    note: {
      en: "WMT 2024, patent translation task.",
      es: "WMT 2024, tarea de traducción de patentes.",
      ko: "WMT 2024 특허 번역 부문.",
    },
    date: "2024-10-07",
    sourceLang: "ko",
    url: "https://www.wowtv.co.kr/NewsCenter/News/Read?articleId=202410078651i",
  },
];

/** The edition a reader gets: the original in their language, else the alternate edition, else the original. */
export function pressLink(item: PressItem, lang: Locale): { url: string; lang?: Locale } {
  if (item.alt && item.sourceLang !== lang) return item.alt;
  return { url: item.url, lang: item.sourceLang };
}

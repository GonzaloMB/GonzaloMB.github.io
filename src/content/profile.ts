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
  es: "Arquitecto cloud e ingeniero full-stack, construyendo sistemas en producción desde 2019. De la arquitectura y la infraestructura cloud a las APIs y los frontends, especializado en microservicios distribuidos, diseño orientado a eventos y plataformas de IA basadas en LLM, agentes y recuperación de información. Engineering manager que convierte requisitos ambiguos en sistemas seguros, observables y fáciles de operar.",
  ko: "2019년부터 프로덕션 시스템을 만들어 온 클라우드 아키텍트이자 풀스택 엔지니어입니다. 아키텍처와 클라우드 인프라부터 API와 프론트엔드까지 책임지며, 분산 마이크로서비스, 이벤트 기반 설계, LLM·에이전트·검색 기반 AI 플랫폼을 전문으로 합니다. 모호한 요구사항을 안전하고 관측 가능하며 운영하기 쉬운 시스템으로 만드는 엔지니어링 매니저입니다.",
};

/** Lead lines for the CV, right under the profile. */
export const highlights: L10n[] = [
  {
    en: "Designs and builds the cloud and full-stack architecture of Samil PwC's GenAI products: XBRL AI, ResearchAgent, BRT and Tax Agent.",
    es: "Diseña y construye la arquitectura cloud y full-stack de los productos GenAI de Samil PwC: XBRL AI, ResearchAgent, BRT y Tax Agent.",
    ko: "삼일PwC 생성형 AI 제품(XBRL AI, ResearchAgent, BRT, Tax Agent)의 클라우드·풀스택 아키텍처를 설계하고 구축합니다.",
  },
  {
    en: "Tax Agent: tax AI grounded in 400,000+ expert documents, sold as SaaS to hundreds of companies.",
    es: "Tax Agent: IA fiscal sobre más de 400.000 documentos expertos, comercializada como SaaS a cientos de empresas.",
    ko: "Tax Agent: 40만 건 이상의 전문 자료 기반 세무 AI, 수백 개 법인에 SaaS로 판매.",
  },
  {
    en: "BRT: the team's translation model ranked #1 in the WMT 2024 patent task; research presented at EMNLP 2024, Miami.",
    es: "BRT: el modelo de traducción del equipo quedó #1 en la tarea de patentes de WMT 2024; investigación presentada en EMNLP 2024, Miami.",
    ko: "BRT: 팀의 번역 모델이 WMT 2024 특허 부문 1위, 마이애미 EMNLP 2024에서 연구 발표.",
  },
  {
    en: "6+ years across Seoul and Madrid: cloud-native microservices, multi-agent systems, RAG, Kubernetes and SAP BTP.",
    es: "Más de 6 años entre Seúl y Madrid: microservicios cloud-native, sistemas multiagente, RAG, Kubernetes y SAP BTP.",
    ko: "서울과 마드리드에서 6년 이상: 클라우드 네이티브 마이크로서비스, 멀티 에이전트 시스템, RAG, Kubernetes, SAP BTP.",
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
          en: "Review and automation platform for XBRL financial reporting. React/TypeScript frontend, FastAPI backend and Python agent services. AI pipelines compare DSD and XBRL documents, flag tagging inconsistencies, stream results in real time and update mappings automatically from prior reports, taxonomies and DART filings.",
          es: "Plataforma de revisión y automatización XBRL para reportes financieros. Frontend React/TypeScript, backend FastAPI y servicios de agentes en Python. Pipelines con IA que comparan documentos DSD y XBRL, detectan inconsistencias de tagging, transmiten resultados en tiempo real y actualizan los mapeos automáticamente a partir de reportes previos, taxonomías y documentos de DART.",
          ko: "재무 보고용 XBRL 검토·자동화 플랫폼. React/TypeScript 프론트엔드, FastAPI 백엔드, Python 에이전트 서비스. AI 파이프라인이 DSD와 XBRL 문서를 비교해 태깅 불일치를 찾아내고, 결과를 실시간으로 스트리밍하며, 이전 보고서·택소노미·DART 공시를 참고해 매핑을 자동으로 갱신합니다.",
        },
      },
      {
        name: "ResearchAgent",
        text: {
          en: "AI research and deliverables platform. Breaks complex questions into multi-agent flows, researches the web and DART filings, drafts outlines and structured reports, and produces PPTX decks, DOCX documents and infographics. Microservice architecture: React/TypeScript frontend and FastAPI services for deep research, document processing and slide generation through a custom slide markup language.",
          es: "Plataforma de investigación y generación de entregables con IA. Descompone consultas complejas en flujos multiagente, investiga en la web y en documentos de DART, genera outlines e informes estructurados y produce presentaciones PPTX, documentos DOCX e infografías. Arquitectura de microservicios: frontend React/TypeScript y servicios FastAPI para deep research, procesamiento documental y generación de slides con un lenguaje de marcado propio.",
          ko: "AI 리서치·산출물 생성 플랫폼. 복잡한 질문을 멀티 에이전트 흐름으로 분해해 웹과 DART 공시를 조사하고, 아웃라인과 구조화된 보고서를 작성하며, PPTX 발표 자료·DOCX 문서·인포그래픽을 생성합니다. 마이크로서비스 아키텍처: React/TypeScript 프론트엔드와 딥 리서치, 문서 처리, 자체 슬라이드 마크업 언어 기반 슬라이드 생성을 담당하는 FastAPI 서비스.",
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
        name: "BRT · Business Report Translation",
        text: {
          en: "LLM translation platform for business and financial reports. SvelteKit/TypeScript frontend, Python backend and Azure services, with expert-curated glossaries and a terminology-selection algorithm. The team's model ranked first in the WMT 2024 patent translation task, and we presented the research at EMNLP 2024 in Miami.",
          es: "Plataforma de traducción con LLM para informes empresariales y financieros. Frontend SvelteKit/TypeScript, backend Python y servicios de Azure, con glosarios elaborados por expertos y un algoritmo de selección terminológica. El modelo del equipo quedó primero en la tarea de traducción de patentes de WMT 2024, y presentamos la investigación en EMNLP 2024 en Miami.",
          ko: "비즈니스·재무 보고서를 위한 LLM 번역 플랫폼. SvelteKit/TypeScript 프론트엔드, Python 백엔드, Azure 서비스, 전문가가 구축한 용어집과 용어 선택 알고리즘. 팀의 모델이 WMT 2024 특허 번역 부문에서 1위를 차지했고, 마이애미 EMNLP 2024에서 연구를 발표했습니다.",
        },
      },
      {
        name: "Tax Agent",
        text: {
          en: "Tax-specialised AI agent that searches 400,000+ expert documents in real time and answers with the evidence behind it. Hybrid retrieval (search engine plus vector database) behind a Python API. Validated with millions of internal queries, then sold as SaaS to hundreds of companies.",
          es: "Agente de IA especializado en fiscalidad que busca en tiempo real entre más de 400.000 documentos expertos y responde con la evidencia que lo respalda. Recuperación híbrida (motor de búsqueda y base de datos vectorial) tras una API en Python. Validado con millones de consultas internas y comercializado después como SaaS a cientos de empresas.",
          ko: "40만 건 이상의 전문 자료를 실시간으로 검색해 근거와 함께 답하는 세무 특화 AI 에이전트. Python API 뒤의 하이브리드 검색(검색 엔진 + 벡터 DB). 사내에서 수백만 건의 사용으로 검증한 뒤 SaaS로 출시해 수백 개 법인이 유료로 사용 중입니다.",
        },
      },
      {
        name: "Web AI 365",
        text: {
          en: "Chat over Microsoft service documentation. Scrapers collect the full HTML, Python cleans it, and an LLM builds tree-structured metadata into a node database. A RAG algorithm walks the tree to find the most precise answer and links the original sources.",
          es: "Chat sobre la documentación de servicios de Microsoft. Los scrapers extraen el HTML completo, Python lo limpia y un LLM genera metadatos en forma de árbol que forman una base de datos de nodos. Un algoritmo RAG recorre el árbol para dar la respuesta más precisa y enlaza las fuentes originales.",
          ko: "Microsoft 서비스 문서 기반 채팅. 스크래퍼가 HTML 전체를 수집하고 Python으로 정제한 뒤, LLM이 트리 구조 메타데이터를 생성해 노드 데이터베이스를 구성합니다. RAG 알고리즘이 트리를 탐색해 가장 정확한 답을 찾고 원문 출처를 함께 제공합니다.",
        },
      },
      {
        name: "Proposal · DeepResearch",
        text: {
          en: "Microservice architecture over gRPC: Go services orchestrating DART search, Python processing and PDF/PPT generation for complex research queries.",
          es: "Arquitectura de microservicios sobre gRPC: servicios en Go que orquestan la búsqueda en DART, el procesamiento en Python y la generación de PDF/PPT para consultas de investigación complejas.",
          ko: "gRPC 기반 마이크로서비스 아키텍처: Go 서비스가 DART 검색, Python 처리, PDF/PPT 생성을 오케스트레이션하는 복합 리서치 질의 시스템.",
        },
      },
      {
        name: "Samsung Knowledge Chatbot",
        text: {
          en: "Internal Q&A app over Samsung technical documentation. SvelteKit/TypeScript frontend, Python/FastAPI backend, RAG over a vector database with cited sources and structured outputs.",
          es: "App interna de preguntas y respuestas sobre documentación técnica de Samsung. Frontend SvelteKit/TypeScript, backend Python/FastAPI, RAG sobre base de datos vectorial con fuentes citadas y salidas estructuradas.",
          ko: "삼성 기술 문서 기반 사내 Q&A 앱. SvelteKit/TypeScript 프론트엔드, Python/FastAPI 백엔드, 출처 인용과 구조화된 출력을 제공하는 벡터 DB 기반 RAG.",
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
      en: "Consultant · Full-Stack Engineer, SAP BTP",
      es: "Consultor · Ingeniero Full-Stack, SAP BTP",
      ko: "컨설턴트 · 풀스택 엔지니어, SAP BTP",
    },
    projects: [
      {
        name: "Oil & Gas",
        text: {
          en: "End-to-end CAP solution on SAP BTP: extended Fiori Elements and freestyle UI5, Node.js services, CDS models, HDI containers and HANA procedures, delivered through continuous cloud deployment.",
          es: "Solución CAP de extremo a extremo en SAP BTP: Fiori Elements extendido y UI5 freestyle, servicios Node.js, modelos CDS, contenedores HDI y procedimientos HANA, entregada con despliegue continuo en la nube.",
          ko: "SAP BTP 기반 엔드투엔드 CAP 솔루션: 확장 Fiori Elements와 프리스타일 UI5, Node.js 서비스, CDS 모델, HDI 컨테이너, HANA 프로시저, 클라우드 지속 배포.",
        },
      },
      {
        name: "HR · time reporting",
        text: {
          en: "Time reporting on SAP BTP for a project-based workforce: SAPUI5 freestyle apps (entry, approvals, admin console) on CAP (Node.js) and HANA Cloud, with validation rules, reminders, task-inbox notifications, role-based access and CI/CD.",
          es: "Registro de horas en SAP BTP para plantilla por proyectos: apps SAPUI5 freestyle (registro, aprobaciones, consola de administración) sobre CAP (Node.js) y HANA Cloud, con reglas de validación, recordatorios, notificaciones en bandeja de tareas, acceso por roles y CI/CD.",
          ko: "프로젝트 기반 인력을 위한 SAP BTP 근무시간 보고 솔루션: CAP(Node.js)·HANA Cloud 위의 SAPUI5 프리스타일 앱(입력, 승인, 관리 콘솔). 검증 규칙, 미입력 알림, 작업함 알림, 역할 기반 접근, CI/CD.",
        },
      },
      {
        name: "Innovation · seasonal staffing",
        text: {
          en: "Employment management for seasonal contracts. AppGyver frontend, CAP (Node.js) backend and SQL database, run with Agile and Jira.",
          es: "Gestión de empleo para contratos de temporada. Frontend en AppGyver, backend CAP (Node.js) y base de datos SQL, con metodología Agile y Jira.",
          ko: "계절 계약직 고용 관리 앱. AppGyver 프론트엔드, CAP(Node.js) 백엔드, SQL DB. Agile과 Jira로 진행.",
        },
      },
    ],
  },
  {
    id: "unisys",
    company: "Unisys",
    city: madrid,
    start: "2019-07",
    end: "2022-09",
    title: {
      en: "Consultant · Full-Stack Engineer & SAP Basis",
      es: "Consultor · Ingeniero Full-Stack y SAP Basis",
      ko: "컨설턴트 · 풀스택 엔지니어 & SAP Basis",
    },
    projects: [
      {
        name: "Repsol RIGEL",
        text: {
          en: "Maintenance tables with CDS and Fiori Elements extended with UI5, plus a UI5 tool for laboratory hours integrated with SAP CO.",
          es: "Tablas de mantenimiento con CDS y Fiori Elements extendido con UI5, y una herramienta UI5 de registro de horas de laboratorio integrada con SAP CO.",
          ko: "CDS와 UI5로 확장한 Fiori Elements 유지보수 테이블, SAP CO와 연동된 실험실 근무시간 입력 UI5 도구.",
        },
      },
      {
        name: "Repsol ADA",
        text: {
          en: "Approval-flow management under regulation 060 with CDS, BOPF, Fiori Elements and SAPUI5.",
          es: "Gestión de flujos de aprobación según la normativa 060 con CDS, BOPF, Fiori Elements y SAPUI5.",
          ko: "규정 060에 따른 승인 흐름 관리. CDS, BOPF, Fiori Elements, SAPUI5.",
        },
      },
      {
        name: "Naturgy",
        text: {
          en: "SAP PPM migration to Fiori Elements, with UI5 extensions for file upload and validation.",
          es: "Migración de SAP PPM a Fiori Elements, con extensiones UI5 para carga y validación de ficheros.",
          ko: "SAP PPM을 Fiori Elements로 마이그레이션, 파일 업로드·검증용 UI5 확장.",
        },
      },
      {
        name: "Heineken · Montesano",
        text: {
          en: "SAP Basis: vendor-management evaluation and process documentation (Heineken Mexico), Solution Manager monitoring and EWA analysis (Heineken USA), and a technical audit (Montesano).",
          es: "SAP Basis: evaluación de gestión de proveedores y documentación de procesos (Heineken México), monitorización con Solution Manager y análisis EWA (Heineken USA) y auditoría técnica (Montesano).",
          ko: "SAP Basis: 공급업체 관리 평가와 프로세스 문서화(Heineken 멕시코), Solution Manager 모니터링과 EWA 분석(Heineken 미국), 기술 감사(Montesano).",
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
    id: "researchagent",
    name: "ResearchAgent",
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
    name: "BRT · Business Report Translation",
    org: "Samil PwC",
    year: "2024–",
    badge: "WMT 2024 · #1 patent task",
    text: {
      en: "Translation for business reports that keeps domain terminology exact, using expert glossaries and a term-selection step before the LLM. Presented at EMNLP 2024 in Miami.",
      es: "Traducción de informes empresariales que mantiene exacta la terminología del dominio, con glosarios expertos y un paso de selección de términos antes del LLM. Presentado en EMNLP 2024 en Miami.",
      ko: "전문가 용어집과 LLM 이전의 용어 선택 단계로 도메인 용어를 정확하게 지키는 비즈니스 보고서 번역. 마이애미 EMNLP 2024에서 발표.",
    },
    stack: ["SvelteKit", "TypeScript", "Python", "Azure", "LLM"],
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
    id: "webai365",
    name: "Web AI 365",
    org: "Samil PwC",
    year: "2024–25",
    text: {
      en: "Scraped Microsoft documentation turned into a tree of LLM-generated nodes that a RAG traversal walks to the exact answer and its source.",
      es: "Documentación de Microsoft convertida en un árbol de nodos generados por LLM que un recorrido RAG atraviesa hasta la respuesta exacta y su fuente.",
      ko: "수집한 Microsoft 문서를 LLM이 생성한 노드 트리로 바꾸고, RAG 탐색으로 정확한 답과 출처까지 찾아갑니다.",
    },
    stack: ["Python", "Scraping", "LLM", "Tree RAG"],
    diagram: `
node ms     0,0 "Microsoft docs" "service pages" ext
node scrape 1,0 "scraper" "full HTML" service
node clean  2,0 "HTML cleaner" "Python" service
node user   0,1 "user" actor
node tree   1,1 "node database" "doc tree" db
node meta   2,1 "LLM" "tree metadata" model
node chat   0,2 "chat UI" "answer + sources" app
node rag    1,2 "tree traversal" "RAG" agent
edge ms -> scrape
edge scrape -> clean
edge clean -> meta
edge meta -> tree "nodes"
edge tree -> rag
edge rag <-> chat
edge user <-> chat`,
  },
  {
    id: "samsung",
    name: "Samsung Knowledge Chatbot",
    org: "Samil PwC",
    year: "2024–25",
    text: {
      en: "Internal Q&A over technical documentation, with cited sources and structured outputs.",
      es: "Preguntas y respuestas internas sobre documentación técnica, con fuentes citadas y salidas estructuradas.",
      ko: "기술 문서 기반 사내 Q&A. 출처 인용과 구조화된 출력을 제공합니다.",
    },
    stack: ["SvelteKit", "FastAPI", "RAG", "Vector DB"],
    diagram: `
node user 0,0 "engineer" actor
node ui   1,0 "SvelteKit · TS" "chat" app
node api  2,0 "FastAPI" "Python" service
node ans  0,1 "cited answer" "structured" doc
node llm  1,1 "LLM" "structured output" model
node vec  2,1 "vector DB" "embeddings" vector
node docs 2,2 "technical docs" "ingestion" ext
edge user -> ui
edge ui <-> api
edge api -> vec "retrieve"
edge api -> llm
edge docs -> vec
edge llm -> ans`,
  },
  {
    id: "oilgas",
    name: "Oil & Gas on BTP",
    org: "Deloitte",
    year: "2022–24",
    text: {
      en: "CAP application on SAP BTP with extended Fiori Elements, HANA procedures and continuous deployment.",
      es: "Aplicación CAP en SAP BTP con Fiori Elements extendido, procedimientos HANA y despliegue continuo.",
      ko: "확장 Fiori Elements, HANA 프로시저, 지속 배포를 갖춘 SAP BTP 기반 CAP 애플리케이션.",
    },
    stack: ["CAP", "CDS", "UI5", "HANA", "CI/CD"],
    diagram: `
group 1,0 2x3 "SAP BTP"
node user 0,0 "business users" actor
node fe   1,0 "Fiori Elements" "+ freestyle UI5" app
node cicd 0,1 "CI/CD" "cloud deploy" ext
node cap  1,1 "CAP · Node.js" "CDS services" service
node hdi  1,2 "HANA Cloud" "HDI container" db
node proc 2,2 "procedures" "SQLScript" service
edge user -> fe
edge fe <-> cap "OData v4"
edge cicd --> cap "deploy"
edge cap <-> hdi
edge hdi <-> proc`,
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

export type Repo = { name: string; url: string; stars: number; lang: string; text: L10n };

export const repos: Repo[] = [
  {
    name: "z_demo_flight_cds",
    url: "https://github.com/GonzaloMB/z_demo_flight_cds",
    stars: 12,
    lang: "ABAP CDS",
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
    text: {
      en: "Bulk CSV upload for an extended Fiori Elements app on CAP.",
      es: "Carga masiva de CSV para una app Fiori Elements extendida sobre CAP.",
      ko: "CAP 기반 확장 Fiori Elements 앱의 CSV 대량 업로드.",
    },
  },
  {
    name: "Documentacion_Fiori_ES",
    url: "https://github.com/GonzaloMB/Documentacion_Fiori_ES",
    stars: 4,
    lang: "docs",
    text: {
      en: "UI5 and Fiori documentation, in Spanish.",
      es: "Documentación de UI5 y Fiori en español.",
      ko: "스페인어 UI5·Fiori 문서 모음.",
    },
  },
  {
    name: "smartchart_pdf_print_ui5",
    url: "https://github.com/GonzaloMB/smartchart_pdf_print_ui5",
    stars: 3,
    lang: "UI5",
    text: {
      en: "Print a SmartChart from an Analytical List Page to PDF.",
      es: "Imprimir a PDF un SmartChart de una Analytical List Page.",
      ko: "Analytical List Page의 SmartChart를 PDF로 인쇄.",
    },
  },
  {
    name: "claude-multi",
    url: "https://github.com/GonzaloMB/claude-multi",
    stars: 3,
    lang: "TypeScript",
    text: {
      en: "Run several Claude Code accounts as one session.",
      es: "Usa varias cuentas de Claude Code como una sola sesión.",
      ko: "여러 Claude Code 계정을 하나의 세션처럼 사용.",
    },
  },
];

export const skills: { group: string; label: L10n; items: string[] }[] = [
  {
    group: "architecture",
    label: { en: "Architecture", es: "Arquitectura", ko: "아키텍처" },
    items: ["Microservices", "Multi-agent systems", "RAG", "Event-driven (NATS)", "gRPC", "Streaming (SSE)"],
  },
  {
    group: "cloud",
    label: { en: "Cloud", es: "Cloud", ko: "클라우드" },
    items: ["Azure", "Kubernetes (AKS)", "Docker", "CI/CD", "SAP BTP"],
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
    items: ["SQL", "HANA", "MongoDB"],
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
      en: "Team research behind BRT, presented at EMNLP 2024 in Miami.",
      es: "Investigación del equipo detrás de BRT, presentada en EMNLP 2024 en Miami.",
      ko: "BRT의 기반이 된 팀 연구, 마이애미 EMNLP 2024에서 발표.",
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

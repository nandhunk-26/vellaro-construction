export interface ConstructionService {
  numeral: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export interface FeaturedProject {
  id: string;
  category: "Commercial" | "Residential";
  title: string;
  location: string;
  areaSqFt: string;
  duration: string;
  system: string;
  description: string;
  imageKey: "overview" | "commercial" | "story";
}

export interface BuildStandard {
  step: string;
  title: string;
  detail: string;
}

export interface ClientStory {
  id: string;
  initials: string;
  name: string;
  projectLabel: string;
  quote: string;
  highlight: string;
  hasVerticalPhoto?: boolean;
}

export const NAV_ITEMS: ReadonlyArray<{ id: string; label: string }> = [
  { id: "overview", label: "OVERVIEW" },
  { id: "services", label: "SERVICES" },
  { id: "projects", label: "PROJECTS" },
  { id: "standards", label: "STANDARDS" },
  { id: "stories", label: "STORIES" },
];

export const HERO_METRICS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "140+", label: "completed\nstructures" },
  { value: "22", label: "licensed\nengineers" },
  { value: "99.4%", label: "on-schedule\nhandover" },
];

export const SERVICES_LIST: ConstructionService[] = [
  {
    numeral: "01",
    title: "Commercial & Mixed-Use",
    summary:
      "Turnkey structural concrete, steel-frame, and timber-hybrid commercial facilities engineered for long-term operational resilience.",
    deliverables: ["Structural Steel & Concrete", "MEP Coordination", "LEED Commissioning"],
  },
  {
    numeral: "02",
    title: "Architectural Residences",
    summary:
      "Bespoke board-formed concrete and limestone residences built in close partnership with leading architectural studios.",
    deliverables: ["Hillside Foundations", "Custom Curtain Wall", "Acoustic & Thermal Envelope"],
  },
  {
    numeral: "03",
    title: "Pre-Construction & BIM",
    summary:
      "Digital twin clash detection, value engineering, and fixed-milestone cost scheduling before ground is broken.",
    deliverables: ["3D BIM Modeling", "Geotechnical Audits", "Permit & Code Compliance"],
  },
];

export const PROJECTS_LIST: FeaturedProject[] = [
  {
    id: "malibu-ridge-pavilion",
    category: "Residential",
    title: "Malibu Ridge Limestone Villa",
    location: "Malibu, California",
    areaSqFt: "9,400 sq ft",
    duration: "16 Months",
    system: "Post-Tensioned Concrete & Travertine",
    description:
      "Cantilevered coastal residence engineered for seismic Zone 4 lateral stability, featuring recessed bronze glazing and zero-threshold indoor-outdoor stone decks.",
    imageKey: "overview",
  },
  {
    id: "pacific-atrium-hq",
    category: "Commercial",
    title: "Pacific Atrium Timber Pavilion",
    location: "Santa Monica, California",
    areaSqFt: "28,500 sq ft",
    duration: "14 Months",
    system: "Exposed Steel & Cedar Hybrid",
    description:
      "Two-story net-zero commercial headquarters combining structural steel colonnades, warm cedar soffits, and high-efficiency solar glazing.",
    imageKey: "commercial",
  },
  {
    id: "carmel-horizon-estate",
    category: "Residential",
    title: "Carmel Horizon Courtyard",
    location: "Carmel-by-the-Sea, California",
    areaSqFt: "6,800 sq ft",
    duration: "13 Months",
    system: "Board-Formed Architectural Concrete",
    description:
      "Monolithic coastal concrete sanctuary anchored on micropile foundations with a heated 65-foot lap pool and marine-grade architectural finishes.",
    imageKey: "story",
  },
];

export const BUILD_STANDARDS: BuildStandard[] = [
  {
    step: "01",
    title: "Feasibility & BIM Twin",
    detail:
      "Every structural joint, MEP conduit, and elevation grade is clash-tested digitally before excavation begins.",
  },
  {
    step: "02",
    title: "Fixed-Milestone Transparency",
    detail:
      "Open-book procurement, weekly drone & structural progress logs, and verified lien releases at every phase.",
  },
  {
    step: "03",
    title: "OSHA & Structural QA",
    detail:
      "Third-party concrete cylinder testing, weld ultrasonic inspection, and daily site safety protocols with zero shortcuts.",
  },
  {
    step: "04",
    title: "Turnkey Commissioning",
    detail:
      "Full building envelope pressure testing, as-built digital documentation, and a dedicated 5-year structural warranty.",
  },
];

export const CLIENT_STORIES: ClientStory[] = [
  {
    id: "andrew-carter",
    initials: "AC",
    name: "ANDREW CARTER",
    projectLabel: "COASTAL CONCRETE RESIDENCE",
    quote:
      "We expected hillside permitting and structural framing to drag on for years, but Vellaro handled every geotechnical audit and milestone with total clarity. Their site superintendent walked us through each pour, verified every inspection report, and delivered on the exact handover date.",
    highlight: "Everything was crystal clear from excavation to final commissioning.",
    hasVerticalPhoto: true,
  },
  {
    id: "jessica-rodriguez",
    initials: "JR",
    name: "JESSICA RODRIGUEZ",
    projectLabel: "COMMERCIAL ATRIUM PAVILION",
    quote:
      "Managing a commercial build across multiple trades used to feel overwhelming. Vellaro's BIM scheduling eliminated costly change orders before steel arrived on site. Weekly cost tracking matched our approved budget to the dollar, and our team felt completely protected.",
    highlight: "Zero change-order surprises — they built exactly what they promised.",
  },
  {
    id: "emily-johnson",
    initials: "EJ",
    name: "EMILY JOHNSON",
    projectLabel: "CUSTOM MIXED-USE DEVELOPMENT",
    quote:
      "Safety standards and craftsmanship are rarely paired at this level. Every structural detail, acoustic barrier, and limestone joint was inspected twice before sign-off. We received full digital as-builts at handover and never once chased an update.",
    highlight: "Precision engineering paired with rare transparency from start to finish.",
  },
];

import { useState, useEffect } from "react";
import { ArrowRight, Menu, ShieldCheck, X, Phone, MapPin } from "lucide-react";
import heroBuildImg from "./assets/hero-build.jpg";
import overviewImg from "./assets/overview-structure.jpg";
import projectCommercialImg from "./assets/project-commercial.jpg";
import storySiteImg from "./assets/story-site.jpg";
import mainlogo from "./assets/Zeru Logo.png";

import {
  BUILD_STANDARDS,
  CLIENT_STORIES,
  HERO_METRICS,
  NAV_ITEMS,
  PROJECTS_LIST,
  SERVICES_LIST,
  type FeaturedProject,
} from "./data/constructionData";
import { ProjectModal } from "./components/ProjectModal";
import { QuoteModal } from "./components/QuoteModal";
import { SecurityModal } from "./components/SecurityModal";

const PROJECT_IMAGES: Record<FeaturedProject["imageKey"], string> = {
  overview: overviewImg,
  commercial: projectCommercialImg,
  story: storySiteImg,
};

export function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState<"All" | "Commercial" | "Residential">("All");
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteType, setQuoteType] = useState<
    "Commercial Build" | "Custom Residence" | "Structural Engineering" | "Renovation & Retrofit"
  >("Commercial Build");
  const [selectedProject, setSelectedProject] = useState<FeaturedProject | null>(null);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const visibleProjects =
    projectFilter === "All"
      ? PROJECTS_LIST
      : PROJECTS_LIST.filter((p) => p.category === projectFilter);

  const featuredStory = CLIENT_STORIES[0];
  const secondaryStories = CLIENT_STORIES.slice(1);

  function openQuote(
    type: "Commercial Build" | "Custom Residence" | "Structural Engineering" | "Renovation & Retrofit" = "Commercial Build",
  ) {
    setQuoteType(type);
    setQuoteModalOpen(true);
    setMobileMenuOpen(false);
  }

  return (
    <div className="page-shell">
      {/* ── Ghost background display title ── */}
      <div className="bg-display-title" aria-hidden="true">CONSTRUCTION</div>

      {/* ═══════════════════════════════════════
          HERO — 12-column grid
      ═══════════════════════════════════════ */}
      <div className="container">
        <section className="hero-frame" aria-label="Zerubbabel Build Hero">
          {/* Background image */}
          <img
            src={heroBuildImg}
            alt="Modern limestone construction complex at golden hour"
            className="hero-bg-image"
          />
          <div className="hero-scrim" />

          {/* ── NAV — spans all 12 cols ── */}
          <header className={`hero-header${scrolled ? " hero-header--scrolled" : ""}`}>
            {/* Col 1-2: Brand */}
            <a href="#overview" className="brand-mark">
              {/* <span>Vellaro</span> */}
              <img
                src={mainlogo}
                alt="companylogo"
                className="logo-image"
                 width="100"
                height="100"
              />
              {/* <span className="brand-tag">Build</span> */}
            </a>

            {/* Col 3-8: Nav links (desktop) */}
            <nav className="hero-nav" aria-label="Primary navigation">
              <ul className="nav-links">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="nav-link">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Col 9-12: Contact + CTA */}
            <div className="header-actions">
              <div className="header-contact">
                <span className="hc-phone">
                  <Phone size={11} strokeWidth={2.2} />
                  +91 99413 59651
                </span>
                <span className="header-contact-sub">Tamilnadu · Chennai</span>
              </div>
              <button
                type="button"
                className="btn-hero-top"
                onClick={() => openQuote()}
              >
                GET A QUOTE
              </button>

              {/* Mobile hamburger */}
              <button
                type="button"
                className="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </header>

          {/* Mobile drawer */}
          {mobileMenuOpen && (
            <div className="mobile-drawer" role="navigation" aria-label="Mobile navigation">
              <ul className="mobile-drawer-links">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="mobile-nav-link"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn-hero-top"
                onClick={() => openQuote()}
                style={{ alignSelf: "flex-start", marginTop: "0.5rem" }}
              >
                GET A QUOTE
              </button>
            </div>
          )}

          {/* ── HERO BODY — 12-column grid ── */}
          {/*
            Desktop layout (12 cols):
              Col 1-6  → Headline copy
              Col 7-9  → Aside note (pushed right)
              Col 10-12 → empty / image bleed space

            The 12-col grid uses CSS grid-template-columns: repeat(12, 1fr)
            Children use grid-column to span desired columns.
          */}
          <div className="hero-grid">
            {/* Headline: cols 1–7 */}
            <div className="hero-col-headline">
              <h1 className="hero-headline">
                LUXURY
                <br />
                <span className="hero-headline-alt">CONSTRUCTION</span>
              </h1>
              <p className="hero-subtitle">with full service engineering</p>
            </div>

            {/* Aside note: cols 9–12 */}
            <p className="hero-col-aside">
              We build structural clarity from soil audit to final
              commissioning — on time and on budget.
            </p>
          </div>

          {/* ── HERO FOOTER — metrics + CTA (12-col) ── */}
          <div className="hero-footer-grid">
            {/* Metrics: cols 1–8 */}
            <div className="hero-metrics">
              {HERO_METRICS.map((m) => (
                <div key={m.label} className="metric-item">
                  <span className="metric-value">{m.value}</span>
                  <span className="metric-label">{m.label}</span>
                </div>
              ))}
            </div>

            {/* CTA: cols 9–12 */}
            <button
              type="button"
              className="btn-hero-cta"
              onClick={() => openQuote()}
            >
              <span>GET A CONSULTATION</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      </div>

      {/* ═══════════════════════════════════════
          MAIN CONTENT
      ═══════════════════════════════════════ */}
      <main>
        {/* ── Overview ── */}
        <section id="overview" className="editorial-section">
          <div className="container">
            <div className="overview-grid">
              <div className="overview-heading-col">
                <div>
                  <h2 className="section-kicker-upper">PROJECT</h2>
                  <p className="section-kicker-serif">overview</p>
                </div>
                <div className="overview-meta">
                  <span>Zerubbabel Build Group</span>
                  <span>Est. 2022</span>
                </div>
              </div>

              <div className="overview-copy-col">
                <p>
                  The goal was to design a premium construction firm website focused on building
                  trust, simplifying navigation, and presenting projects in a clear and elegant way.
                </p>
                <p>
                  The result is a clean, structured interface with strong visual hierarchy and a
                  seamless user flow focused on conversion.
                </p>
                <div className="overview-cta-row">
                  <a href="#projects" className="overview-link-pill">
                    View all projects <ArrowRight size={12} />
                  </a>
                </div>
              </div>

              <div className="overview-image-wrap">
                <img
                  src={overviewImg}
                  alt="Travertine stone and architectural concrete pavilion"
                  className="overview-image"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA Band ── */}
        <section className="centered-cta-band" aria-label="Proposal Call to Action">
          <div className="container cta-inner">
            <p className="centered-cta-eyebrow">
              Have the perfect space? We will turn it into something special.
            </p>
            <p className="centered-cta-copy">
              Just send a request and we will share more listings tailored to your build scope.
            </p>
            <button type="button" className="btn-olive-solid" onClick={() => openQuote()}>
              GET MORE OPTIONS
            </button>
          </div>
        </section>

        {/* ── Services ── */}
        <section id="services" className="editorial-section">
          <div className="container">
            <div className="section-header-row">
              <div>
                <h2 className="section-kicker-upper">CORE</h2>
                <p className="section-kicker-serif">capabilities</p>
              </div>
              <p className="section-aside">
                Integrated structural engineering, pre-construction planning, and general contracting
                under single-point accountability.
              </p>
            </div>
            <div className="services-grid">
              {SERVICES_LIST.map((service) => (
                <article key={service.numeral} className="service-card">
                  <div>
                    <span className="service-numeral">{service.numeral}</span>
                    <h3 className="service-title">{service.title}</h3>
                    <p className="service-summary">{service.summary}</p>
                  </div>
                  <div className="tag-row">
                    {service.deliverables.map((tag) => (
                      <span key={tag} className="pill-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Projects ── */}
        <section id="projects" className="editorial-section">
          <div className="container">
            <div className="section-header-row">
              <div>
                <h2 className="section-kicker-upper">BUILT</h2>
                <p className="section-kicker-serif">portfolio</p>
              </div>
              <div className="filter-pills" role="group" aria-label="Filter projects">
                {(["All", "Commercial", "Residential"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-btn${projectFilter === cat ? " filter-btn--active" : ""}`}
                    onClick={() => setProjectFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="projects-grid">
              {visibleProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  className="project-card"
                  onClick={() => setSelectedProject(project)}
                >
                  <div className="project-thumb-wrap">
                    <img
                      src={PROJECT_IMAGES[project.imageKey]}
                      alt={project.title}
                      className="project-thumb"
                    />
                    <span className="project-thumb-label">{project.category}</span>
                  </div>
                  <div className="project-card-body">
                    <div>
                      <h3 className="project-title">{project.title}</h3>
                      <p className="project-location">
                        <MapPin size={11} />
                        {project.location}
                      </p>
                    </div>
                    <div className="project-specs">
                      <span>{project.areaSqFt}</span>
                      <span>{project.duration}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── Standards ── */}
        <section id="standards" className="editorial-section">
          <div className="container">
            <div className="section-header-row">
              <div>
                <h2 className="section-kicker-upper">ENGINEERING</h2>
                <p className="section-kicker-serif">standards</p>
              </div>
              <p className="section-aside">
                Four verified phases protect structural quality, budget certainty, and site safety on
                every build.
              </p>
            </div>
            <div className="standards-grid">
              {BUILD_STANDARDS.map((item) => (
                <article key={item.step} className="standard-card">
                  <span className="standard-step">{item.step}</span>
                  <h3 className="standard-title">{item.title}</h3>
                  <p className="standard-detail">{item.detail}</p>
                </article>
              ))}
            </div>

            <div className="security-banner">
              <div className="security-banner-left">
                <span className="security-icon-badge" aria-hidden="true">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <p className="security-banner-title">Client Communications — Privacy First</p>
                  <p className="security-banner-sub">
                    Zero third-party scripts, honeypot bot filtering, and self-hosted fonts.
                    Cloudflare edge protection ready to connect.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn-security-inspect"
                onClick={() => setSecurityModalOpen(true)}
              >
                View Details
              </button>
            </div>
          </div>
        </section>

        {/* ── Stories ── */}
        <section id="stories" className="editorial-section-clean">
          <div className="container">
            <div className="stories-header">
              <div>
                <h2 className="stories-title">
                  REAL <span className="stories-title-muted">STORIES</span>
                </h2>
                <span className="stories-ampersand" aria-hidden="true">&amp;</span>
              </div>
              <p className="stories-side-note">
                100% safety, clarity,
                <br />
                and delivery
              </p>
            </div>

            <div className="stories-grid">
              {/* Featured story */}
              <article className="story-card story-card--featured">
                <div className="story-featured-copy">
                  <div>
                    <div className="story-author-row">
                      <span className="story-avatar">{featuredStory.initials}</span>
                      <div>
                        <p className="story-author-name">{featuredStory.name}</p>
                        <p className="story-project-label">{featuredStory.projectLabel}</p>
                      </div>
                    </div>
                    <p className="story-quote">{featuredStory.quote}</p>
                  </div>
                  <p className="story-highlight">"{featuredStory.highlight}"</p>
                </div>
                <div className="story-photo-wrap">
                  <img
                    src={storySiteImg}
                    alt="Completed coastal limestone villa and lap pool"
                    className="story-photo"
                  />
                </div>
              </article>

              {/* Secondary stories */}
              {secondaryStories.map((story) => (
                <article key={story.id} className="story-card">
                  <div>
                    <div className="story-author-row">
                      <span className="story-avatar">{story.initials}</span>
                      <div>
                        <p className="story-author-name">{story.name}</p>
                        <p className="story-project-label">{story.projectLabel}</p>
                      </div>
                    </div>
                    <p className="story-quote">{story.quote}</p>
                  </div>
                  <p className="story-highlight">"{story.highlight}"</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="footer-logo">
              Zerubbabel <em>Build</em>
            </span>
            <span className="footer-copy">
              © {new Date().getFullYear()} Zerubbabel Build Group · Tamilnadu · Chennai
            </span>
          </div>
          <ul className="footer-nav">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="footer-security-pill"
            onClick={() => setSecurityModalOpen(true)}
          >
            <ShieldCheck size={14} />
            <span>Privacy &amp; Security</span>
          </button>
        </div>
      </footer>

      {/* ── Modals ── */}
      <QuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        initialProjectType={quoteType}
      />
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onRequestSimilar={(cat) => {
          setSelectedProject(null);
          openQuote(cat);
        }}
      />
      <SecurityModal
        isOpen={securityModalOpen}
        onClose={() => setSecurityModalOpen(false)}
      />
    </div>
  );
}

export default App;

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Lock, X } from "lucide-react";

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProjectType?:
    | "Commercial Build"
    | "Custom Residence"
    | "Structural Engineering"
    | "Renovation & Retrofit";
}

interface QuoteConfirmation {
  referenceId: string;
  projectType: string;
}

function generateRefId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "VB-";
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  for (const b of arr) id += chars[b % chars.length];
  return id;
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function QuoteModal({ isOpen, onClose, initialProjectType = "Commercial Build" }: QuoteModalProps) {
  const [renderedAt] = useState(() => Date.now());
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState(initialProjectType);
  const [estimatedBudget, setEstimatedBudget] = useState("$750K - $2M");
  const [timeline, setTimeline] = useState("Next Quarter (3-6 mo)");
  const [scopeDetails, setScopeDetails] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<QuoteConfirmation | null>(null);

  useEffect(() => { setProjectType(initialProjectType); }, [initialProjectType]);

  if (!isOpen) return null;

  function validateForm(): string | null {
    if (website) return "Automated submission rejected.";
    if (fullName.trim().length < 2) return "Please enter your full name (at least 2 characters).";
    if (!validateEmail(email)) return "Please enter a valid work email address.";
    if (phone.trim().length < 7) return "Please enter a valid phone number.";
    if (scopeDetails.trim().length < 15) return "Please describe your project scope (at least 15 characters).";
    const elapsed = Date.now() - renderedAt;
    if (elapsed < 1500) return "Please take a moment to fill in the form before submitting.";
    return null;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    const err = validateForm();
    if (err) { setErrorMsg(err); return; }
    setSubmitting(true);
    // Simulate a short async processing delay (replace with real API call when backend is ready)
    await new Promise((r) => setTimeout(r, 900));
    setConfirmation({ referenceId: generateRefId(), projectType });
    setSubmitting(false);
    setFullName(""); setCompany(""); setEmail(""); setPhone(""); setScopeDetails("");
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="quote-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="quote-modal-title" className="modal-title">Request Engineering Consultation</h2>
            <p className="modal-subtitle">Share your construction brief for a milestone &amp; structural estimate.</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="security-chip-bar">
          <Lock size={14} />
          <span>Client-side validated · Cloudflare edge protection coming soon</span>
        </div>

        {confirmation ? (
          <div className="form-success-box">
            <CheckCircle2 size={34} />
            <h3>Engineering Brief Received</h3>
            <div className="ref-badge">{confirmation.referenceId}</div>
            <p className="modal-subtitle">
              Thank you! Our senior structural estimator will review your <strong>{confirmation.projectType}</strong> scope within 1 business day.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn-olive-solid" onClick={onClose}>Return to Site</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {/* Honeypot */}
            <div style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} aria-hidden="true">
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            <div className="form-grid">
              <div>
                <label className="field-label" htmlFor="q-name">Full Name *</label>
                <input id="q-name" className="field-input" type="text" required placeholder="Elena Vance"
                  value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="q-company">Company</label>
                <input id="q-company" className="field-input" type="text" placeholder="Vance Capital Partners"
                  value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="q-email">Work Email *</label>
                <input id="q-email" className="field-input" type="email" required placeholder="elena@company.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="q-phone">Phone *</label>
                <input id="q-phone" className="field-input" type="tel" required placeholder="+1 (310) 555-0148"
                  value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="q-type">Construction Type</label>
                <select id="q-type" className="field-select" value={projectType}
                  onChange={(e) => setProjectType(e.target.value as typeof projectType)}>
                  <option value="Commercial Build">Commercial Build</option>
                  <option value="Custom Residence">Custom Residence</option>
                  <option value="Structural Engineering">Structural Engineering</option>
                  <option value="Renovation & Retrofit">Renovation &amp; Retrofit</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="q-budget">Estimated Budget</label>
                <select id="q-budget" className="field-select" value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(e.target.value)}>
                  <option value="$250K - $750K">$250K – $750K</option>
                  <option value="$750K - $2M">$750K – $2M</option>
                  <option value="$2M - $5M">$2M – $5M</option>
                  <option value="$5M+">$5M+</option>
                </select>
              </div>
              <div className="form-field-full">
                <label className="field-label" htmlFor="q-timeline">Target Start Window</label>
                <select id="q-timeline" className="field-select" value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}>
                  <option value="Immediate (1-3 mo)">Immediate (1–3 months)</option>
                  <option value="Next Quarter (3-6 mo)">Next Quarter (3–6 months)</option>
                  <option value="Planning (6-12 mo)">Planning (6–12 months)</option>
                </select>
              </div>
              <div className="form-field-full">
                <label className="field-label" htmlFor="q-scope">Site Location &amp; Project Scope *</label>
                <textarea id="q-scope" className="field-textarea" rows={3} required placeholder="Describe approximate square footage, site location, and structural requirements..."
                  value={scopeDetails} onChange={(e) => setScopeDetails(e.target.value)} />
              </div>
            </div>

            {errorMsg && <div className="form-error-box">{errorMsg}</div>}

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-olive-solid" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Engineering Brief"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

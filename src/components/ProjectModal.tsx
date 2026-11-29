import { X } from "lucide-react";
import type { FeaturedProject } from "../data/constructionData";

const PROJECT_IMAGES: Record<FeaturedProject["imageKey"], string> = {
  overview: new URL("../assets/overview-structure.jpg", import.meta.url).href,
  commercial: new URL("../assets/project-commercial.jpg", import.meta.url).href,
  story: new URL("../assets/story-site.jpg", import.meta.url).href,
};

interface ProjectModalProps {
  project: FeaturedProject | null;
  onClose: () => void;
  onRequestSimilar: (category: "Commercial Build" | "Custom Residence") => void;
}

export function ProjectModal({ project, onClose, onRequestSimilar }: ProjectModalProps) {
  if (!project) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="proj-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <span className="project-category">{project.category}</span>
            <h2 id="proj-modal-title" className="modal-title">{project.title}</h2>
            <p className="modal-subtitle">{project.location}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <div className="overview-image-wrap">
          <img src={PROJECT_IMAGES[project.imageKey]} alt={project.title} className="overview-image" />
        </div>
        <p className="service-summary" style={{ marginTop: "1rem" }}>{project.description}</p>
        <ul className="security-status-list">
          <li className="security-status-item"><span>Floor Area</span><span className="security-status-val">{project.areaSqFt}</span></li>
          <li className="security-status-item"><span>Structural System</span><span className="security-status-val">{project.system}</span></li>
          <li className="security-status-item"><span>Completion Timeline</span><span className="security-status-val">{project.duration}</span></li>
        </ul>
        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>Close</button>
          <button type="button" className="btn-olive-solid"
            onClick={() => onRequestSimilar(project.category === "Commercial" ? "Commercial Build" : "Custom Residence")}>
            Estimate Similar Build
          </button>
        </div>
      </div>
    </div>
  );
}

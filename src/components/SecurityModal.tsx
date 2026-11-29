import { X } from "lucide-react";

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SecurityModal({ isOpen, onClose }: SecurityModalProps) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sec-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="sec-modal-title" className="modal-title">Security & Privacy Posture</h2>
            <p className="modal-subtitle">How client data is handled on this site.</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <ul className="security-status-list">
          <li className="security-status-item"><span>Form Data Storage</span><span className="security-status-val">Client-side only (never sent)</span></li>
          <li className="security-status-item"><span>Honeypot Bot Filter</span><span className="security-status-val">Active</span></li>
          <li className="security-status-item"><span>Interaction Timing Check</span><span className="security-status-val">Active (≥ 1.5 s)</span></li>
          <li className="security-status-item"><span>Third-party Scripts</span><span className="security-status-val">None — zero CDN dependencies</span></li>
          <li className="security-status-item"><span>Fonts &amp; Assets</span><span className="security-status-val">Self-hosted, bundled</span></li>
          <li className="security-status-item"><span>Cloudflare Edge Protection</span><span className="security-status-val">Ready to connect</span></li>
        </ul>
        <div className="modal-actions">
          <button type="button" className="btn-olive-solid" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

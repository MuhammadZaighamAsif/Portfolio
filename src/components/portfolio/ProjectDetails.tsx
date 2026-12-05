import { Check, Lock, X } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/data/portfolio";
import BrowserFrame from "./BrowserFrame";
import ProjectCover from "./ProjectCover";
import ProjectLinks from "./ProjectLinks";
import { getProjectHue, getProjectLabel, getProjectStatus, hostOf } from "./projectMeta";
import "@/styles/projects.css";

interface ProjectDetailsProps {
  project: Project;
  /** Zero-based position in the full project list (drives the cover numeral). */
  index: number;
  onClose: () => void;
}

/**
 * Full project write-up in a native modal <dialog>: the browser provides the focus trap, Escape to
 * close, an inert page behind it, and returns focus to the button that opened it.
 */
export default function ProjectDetails({ project, index, onClose }: ProjectDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = `project-${project.id}-details-title`;
  const status = getProjectStatus(project);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, []);

  const close = () => dialogRef.current?.close();

  return createPortal(
    <dialog
      ref={dialogRef}
      className="pmodal"
      aria-labelledby={titleId}
      style={{ "--h": getProjectHue(project) } as CSSProperties}
      onClose={(e) => {
        // The close event is queued, so ignore a stale one if the dialog has been reopened since.
        if (!e.currentTarget.open) onClose();
      }}
      onClick={(e) => {
        // Only a click on the backdrop targets the dialog element itself.
        if (e.target === e.currentTarget) close();
      }}
    >
      <button type="button" className="icon-btn pmodal-close" onClick={close} aria-label="Close project details">
        <X size={18} aria-hidden="true" />
      </button>

      <div className="pmodal-scroll">
        {project.thumbnail ? (
          <div className="pmodal-stage">
            <BrowserFrame
              src={project.thumbnail}
              alt={`${project.title} — screenshot`}
              host={project.live ? hostOf(project.live) : undefined}
              width={1424}
              height={815}
              eager
            />
          </div>
        ) : (
          <div className="pmodal-art">
            <ProjectCover project={project} index={index} />
          </div>
        )}

        <div className="pmodal-body">
          <div className="pmodal-meta">
            <span className="chip chip-neutral">{getProjectLabel(project)}</span>
            <span className="pmodal-status" data-tone={status.tone}>
              <span className="pcard-status-dot" aria-hidden="true" />
              {status.label}
            </span>
          </div>

          <h2 id={titleId} className="pmodal-title">
            {project.title}
          </h2>
          <p className="pmodal-desc">{project.description}</p>

          {project.highlights.length > 0 && (
            <section>
              <h3 className="pmodal-heading">Highlights</h3>
              <ul className="pcard-highlights pmodal-highlights">
                {project.highlights.map((h) => (
                  <li key={h}>
                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h3 className="pmodal-heading">Built with</h3>
            <ul className="ptags">
              {project.tags.map((tag) => (
                <li key={tag} className="ptag">
                  {tag}
                </li>
              ))}
            </ul>
          </section>

          <div className="pmodal-foot">
            {project.live || project.github ? (
              <ProjectLinks project={project} variant="featured" />
            ) : (
              <span className="pcard-private">
                <Lock size={14} aria-hidden="true" />
                Source not public
              </span>
            )}
          </div>
        </div>
      </div>
    </dialog>,
    document.body
  );
}

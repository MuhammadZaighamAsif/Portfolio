import { ArrowRight, Check, Lock, Maximize2 } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { Project } from "@/data/portfolio";
import ProjectCover from "./ProjectCover";
import ProjectDetails from "./ProjectDetails";
import ProjectLinks from "./ProjectLinks";
import { getProjectHue, getProjectLabel, getProjectStatus } from "./projectMeta";
import "@/styles/projects.css";

interface ProjectCardProps {
  project: Project;
  /** Zero-based position in the full project list (drives the cover numeral + hue). */
  index: number;
  hidden?: boolean;
}

const MAX_TAGS = 4;

export default function ProjectCard({ project, index, hidden }: ProjectCardProps) {
  const titleId = `project-${project.id}-title`;
  const status = getProjectStatus(project);
  const extraTags = Math.max(0, project.tags.length - MAX_TAGS);
  const hasLinks = Boolean(project.live || project.github);
  const [open, setOpen] = useState(false);
  const showDetails = () => setOpen(true);
  const [keyPoint] = project.highlights;

  return (
    <article
      className="pcard card card-interactive spotlight"
      aria-labelledby={titleId}
      hidden={hidden}
      data-project-id={project.id}
      style={{ "--h": getProjectHue(project) } as CSSProperties}
    >
      {/* Pointer shortcut only: keyboard and screen-reader users have the "View details" button. */}
      <div className="pcard-media" onClick={showDetails}>
        <ProjectCover project={project} index={index} />
        <span className="pcard-label">{getProjectLabel(project)}</span>
        <span className="pcard-status" data-tone={status.tone}>
          <span className="pcard-status-dot" aria-hidden="true" />
          {status.label}
        </span>
        <span className="pcard-peek" aria-hidden="true">
          <Maximize2 size={13} />
          View details
        </span>
      </div>

      <div className="pcard-body">
        <h3 id={titleId} className="pcard-title">
          {project.title}
        </h3>
        <p className="pcard-desc">{project.description}</p>

        {keyPoint && (
          <ul className="pcard-highlights pcard-keypoint" aria-label="Key highlight">
            <li>
              <Check size={13} strokeWidth={2.5} aria-hidden="true" />
              <span>{keyPoint}</span>
            </li>
          </ul>
        )}

        <button type="button" className="pcard-more" onClick={showDetails} aria-haspopup="dialog">
          View details
          <span className="sr-only"> for {project.title}</span>
          <ArrowRight size={15} aria-hidden="true" className="pcard-more-arrow" />
        </button>

        <ul className="ptags" aria-label="Technologies">
          {project.tags.slice(0, MAX_TAGS).map((tag) => (
            <li key={tag} className="ptag">
              {tag}
            </li>
          ))}
          {extraTags > 0 && (
            <li>
              <button
                type="button"
                className="ptag ptag-more"
                onClick={showDetails}
                aria-haspopup="dialog"
                aria-label={`Show ${extraTags} more technologies`}
              >
                +{extraTags}
              </button>
            </li>
          )}
        </ul>

        <div className="pcard-foot">
          {hasLinks ? (
            <ProjectLinks project={project} />
          ) : (
            <span className="pcard-private">
              <Lock size={14} aria-hidden="true" />
              Source not public
            </span>
          )}
        </div>
      </div>

      {open && <ProjectDetails project={project} index={index} onClose={() => setOpen(false)} />}
    </article>
  );
}

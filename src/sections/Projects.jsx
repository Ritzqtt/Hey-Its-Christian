import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ProjectGallery from "../components/ProjectGallery";

function sortImagesByTrailingNumber(modules) {
  return Object.entries(modules)
    .sort(([pathA], [pathB]) => {
      const numberA = Number(pathA.match(/-(\d+)\.[^.]+$/)?.[1] ?? 0);
      const numberB = Number(pathB.match(/-(\d+)\.[^.]+$/)?.[1] ?? 0);
      return numberA - numberB;
    })
    .map(([, src]) => src);
}

const enovaccImages = sortImagesByTrailingNumber(
  import.meta.glob("../assets/images/enovacc/*.{png,jpg,jpeg,webp}", {
    eager: true,
    import: "default",
  })
);

const cjfoodiesarapImages = sortImagesByTrailingNumber(
  import.meta.glob("../assets/images/cjfoodiesarap/*.{png,jpg,jpeg,webp}", {
    eager: true,
    import: "default",
  })
);

const projects = [
  {
    title: "EnovAcc",
    category: "Web-Based Accounting System",
    description:
      "EnovAcc is a web-based Financial Management System designed to centralize accounting operations, streamline financial transactions, automate financial reporting, and support Philippine tax computation for Enov8tive Technology Solutions Inc.",
    technologies: ["React.js", "JavaScript", "HTML","CSS","Node.js", "Express.js", "Supabase", "PostgreSQL"],
    status: "In Development",
    github: "https://github.com/Ritzqtt/EnovAcc.git",
    liveUrl: "https://enovacc.vercel.app/",
    images: enovaccImages,
  },
  {
    title: "CJFoodieSarap",
    category: "Business Website",
    description:
      "A food catering website for CJFoodieSarap, showcasing party trays, bilao packages, and food-packed meals. Built to help customers explore food offerings and conveniently connect with the business.",
    technologies: ["React", "Vite", "Tailwind CSS", "JavaScript", "Google Maps Embed"],
    status: "Completed",
    github: "https://github.com/Ritzqtt/CJFoodieSarap",
    liveUrl: "https://cjfoodiesarap.vercel.app/",
    images: cjfoodiesarapImages,
  },
];

const CLOSE_DURATION = 200;

function statusClass(status) {
  return status === "Completed"
    ? "project-status project-status--completed"
    : "project-status";
}

function ProjectModal({ project, onClosed }) {
  const [isClosing, setIsClosing] = useState(false);
  const closeButtonRef = useRef(null);
  const previouslyFocused = useRef(null);

  const requestClose = useCallback(() => {
    setIsClosing(true);
    window.setTimeout(onClosed, CLOSE_DURATION);
  }, [onClosed]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") requestClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [requestClose]);

  useEffect(() => {
    previouslyFocused.current = document.activeElement;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      previouslyFocused.current?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className={`project-modal-backdrop${isClosing ? " is-closing" : ""}`}
      onClick={requestClose}
    >
      <div
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="project-modal-close"
          aria-label="Close project details"
          onClick={requestClose}
        >
          ×
        </button>

        <div className="project-modal-preview">
          <div className="project-modal-toolbar">
            <span className="project-modal-toolbar-label">Preview</span>
          </div>

          <ProjectGallery
            key={project.title}
            images={project.images}
            title={project.title}
          />

          {project.liveUrl && (
            <a
              className="project-gallery-live"
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open live site ↗
            </a>
          )}
        </div>

        <div className="project-modal-info">
          <span className="project-category">{project.category}</span>
          <h3 id="project-modal-title">{project.title}</h3>
          <p className="project-modal-description">{project.description}</p>

          <div className="project-modal-section">
            <h4>Technologies</h4>
            <div className="project-technologies">
              {project.technologies.map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>
          </div>

          <div className="project-modal-section">
            <h4>Status</h4>
            <span className={statusClass(project.status)}>
              {project.status}
            </span>
          </div>

          {project.github && (
            <div className="project-modal-section">
              <h4>GitHub Repository</h4>
              <a
                className="project-modal-repo"
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                {project.github.replace(/^https?:\/\//, "")} ↗
              </a>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);

  const handleCardKeyDown = (event, project) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedProject(project);
    }
  };

  return (
    <section id="projects" className="page-section">
      <div className="section-container">
        <p className="section-label">MY RECENT WORK</p>
        <h2>Projects</h2>
        <div className="section-line" />

        <p className="section-intro">
          A collection of my academic and personal projects
          where I apply my knowledge and continuously
          improve my development skills.
        </p>

        <div className="projects-grid">
          {projects.map((project) => (
            <article
              className="project-card"
              key={project.title}
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              aria-label={`View details for ${project.title}`}
              onClick={() => setSelectedProject(project)}
              onKeyDown={(event) => handleCardKeyDown(event, project)}
            >
              <div className="project-top">
                <span className="project-category">
                  {project.category}
                </span>

                <span className={statusClass(project.status)}>
                  {project.status}
                </span>
              </div>

              <h3>{project.title}</h3>

              <p className="project-description">
                {project.description}
              </p>

              <div className="project-technologies">
                {project.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClosed={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}

export default Projects;
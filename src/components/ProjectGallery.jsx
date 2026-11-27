import { useCallback, useEffect, useRef, useState } from "react";

function clampIndex(index, length) {
  if (length === 0) return 0;
  return Math.min(Math.max(index, 0), length - 1);
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function ProjectGallery({ images = [], title = "Project" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousImages, setPreviousImages] = useState(images);
  const stripRef = useRef(null);
  const thumbRefs = useRef([]);
  const count = images.length;

  // Start from the first slide whenever the gallery is given a new image set.
  if (previousImages !== images) {
    setPreviousImages(images);
    setActiveIndex(0);
  }

  const goTo = useCallback(
    (index) => {
      if (count === 0) return;
      setActiveIndex(clampIndex(index, count));
    },
    [count]
  );

  const goPrev = useCallback(() => {
    setActiveIndex((current) => clampIndex(current - 1, count));
  }, [count]);

  const goNext = useCallback(() => {
    setActiveIndex((current) => clampIndex(current + 1, count));
  }, [count]);

  // Left / Right arrows change slides while the modal is open.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goPrev, goNext]);

  // Preload the next slide so navigation feels instant.
  useEffect(() => {
    if (count < 2) return undefined;

    const nextImage = new window.Image();
    nextImage.src = images[(activeIndex + 1) % count];

    return () => {
      nextImage.src = "";
    };
  }, [activeIndex, count, images]);

  // Keep the active thumbnail visible inside the horizontally scrolling strip.
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = thumbRefs.current[activeIndex];
    if (!strip || !thumb) return;

    const target =
      thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2;

    strip.scrollTo({
      left: Math.max(0, target),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [activeIndex, count]);

  if (count === 0) {
    return (
      <div className="project-gallery-empty">
        <p>No screenshots available for this project yet.</p>
      </div>
    );
  }

  const activeAlt = `${title} screenshot ${activeIndex + 1} of ${count}`;

  return (
    <div className="project-gallery">
      <div className="project-gallery-stage">
        <div className="project-gallery-main">
          <img
            key={images[activeIndex]}
            className="project-gallery-main-image"
            src={images[activeIndex]}
            alt={activeAlt}
            decoding="async"
          />

          <span className="project-gallery-counter" aria-live="polite">
            {activeIndex + 1} / {count}
          </span>

          <button
            type="button"
            className="project-gallery-nav project-gallery-nav--prev"
            aria-label="Previous screenshot"
            onClick={goPrev}
            disabled={activeIndex === 0}
          >
            ‹
          </button>
          <button
            type="button"
            className="project-gallery-nav project-gallery-nav--next"
            aria-label="Next screenshot"
            onClick={goNext}
            disabled={activeIndex === count - 1}
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref={stripRef}
        className="project-gallery-thumbs"
        role="group"
        aria-label={`${title} screenshots`}
      >
        {images.map((src, index) => {
          const isActive = index === activeIndex;

          return (
            <button
              key={src}
              type="button"
              ref={(node) => {
                thumbRefs.current[index] = node;
              }}
              className={`project-gallery-thumb${isActive ? " is-active" : ""}`}
              aria-label={`Show ${title} screenshot ${index + 1} of ${count}`}
              aria-current={isActive ? "true" : undefined}
              onClick={() => goTo(index)}
            >
              <img
                src={src}
                alt={`${title} screenshot ${index + 1} of ${count}`}
                loading="lazy"
                decoding="async"
              />
              <span className="project-gallery-thumb-number">{index + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ProjectGallery;

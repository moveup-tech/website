// Non-uniform stagger: early items separate clearly, later ones bunch up so a
// long list never takes long to settle.
const STAGGER_DELAYS = [0, 50, 90, 120, 150, 175, 200];

let observer: IntersectionObserver | null = null;

export const motionAllowed = () =>
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const getObserver = () => {
  observer ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer?.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12%", threshold: 0.12 },
  );

  return observer;
};

/** Reveals a group of elements once each enters the viewport. */
export function reveal(elements: Iterable<HTMLElement>) {
  if (!motionAllowed()) return;

  Array.from(elements).forEach((element, index) => {
    const delay = STAGGER_DELAYS[Math.min(index, STAGGER_DELAYS.length - 1)];
    element.classList.add("motion-reveal");
    element.style.setProperty("--motion-delay", `${delay}ms`);
    getObserver().observe(element);
  });
}

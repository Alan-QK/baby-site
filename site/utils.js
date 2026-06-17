// Shared utilities used by both effects.js and scene.js.

/** Random float in [min, max). */
export function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

/** Clamp value to [min, max]. */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Create a function that writes status text into the given element.
 * The returned function accepts (text, isError?) and sets textContent + color.
 */
export function createStatusUpdater(element, defaultColor, errorColor) {
  return (text, isError = false) => {
    if (!element) {
      return;
    }
    element.textContent = text;
    element.style.color = isError ? errorColor : defaultColor;
  };
}

/**
 * Observe elements once — fire callback the first time each element enters
 * the viewport, then auto-unobserve it.
 * Accepts a single Element or an iterable of Elements.
 * Returns the IntersectionObserver instance for manual cleanup if needed.
 */
export function onceVisible(elements, callback, options = {}) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }
      callback(entry.target);
      observer.unobserve(entry.target);
    });
  }, options);

  if (elements instanceof Element) {
    observer.observe(elements);
  } else {
    for (const el of elements) {
      observer.observe(el);
    }
  }
  return observer;
}

/**
 * Remove a CSS class, force a reflow, then re-add it so the animation
 * replays from the start.
 */
export function restartAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

/**
 * Shared reactive state for cross-module communication.
 * Replaces the old window.__cyberBeatEnergy global.
 */
export const sharedState = {
  beatEnergy: 0
};

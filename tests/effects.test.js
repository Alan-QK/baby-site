/**
 * Tests for effects.js — DOM interaction effects.
 *
 * We load the script into a jsdom document that mirrors the real HTML
 * structure, then verify the observable side-effects.
 */

const fs = require("fs");
const path = require("path");

const EFFECTS_SRC = fs.readFileSync(
  path.join(__dirname, "..", "site", "effects.js"),
  "utf-8"
);

function buildDocument() {
  document.documentElement.innerHTML = `
    <head></head>
    <body>
      <canvas id="bg-canvas"></canvas>
      <div class="cursor-glow" id="cursor-glow"></div>
      <header class="hero">
        <div class="hero__content"></div>
      </header>
      <main class="container">
        <section class="card" id="ops"></section>
        <section class="card" id="about"></section>
        <section class="card" id="capabilities"></section>
        <section class="card" id="skills">
          <ul class="chips">
            <li>React</li>
            <li>Vue</li>
            <li>Docker</li>
          </ul>
        </section>
        <section class="card" id="projects">
          <article class="project"></article>
          <article class="project"></article>
        </section>
        <section class="card" id="contact"></section>
      </main>
      <button id="audio-toggle">启动节奏引擎</button>
      <p id="audio-status">节奏引擎待机</p>
    </body>
  `;
}

/** Mock IntersectionObserver so it synchronously calls the callback. */
class MockIntersectionObserver {
  constructor(callback, options) {
    this._callback = callback;
    this._options = options;
    this._elements = [];
    MockIntersectionObserver._instances.push(this);
  }
  observe(el) {
    this._elements.push(el);
  }
  unobserve() {}
  disconnect() {}
  /** Helper: simulate all observed elements becoming visible. */
  triggerAll() {
    const entries = this._elements.map((el) => ({
      target: el,
      isIntersecting: true,
    }));
    this._callback(entries, this);
  }
}
MockIntersectionObserver._instances = [];

beforeEach(() => {
  jest.useFakeTimers();
  MockIntersectionObserver._instances = [];
  window.IntersectionObserver = MockIntersectionObserver;
  window.__cyberBeatEnergy = 0;
  buildDocument();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function runEffects() {
  // eslint-disable-next-line no-eval
  const fn = new Function(EFFECTS_SRC);
  fn();
}

describe("effects.js", () => {
  describe("body.js-enhanced", () => {
    it("adds js-enhanced class to body on init", () => {
      runEffects();
      expect(document.body.classList.contains("js-enhanced")).toBe(true);
    });
  });

  describe("cursor glow", () => {
    it("updates cursor-glow position on pointermove", () => {
      runEffects();
      const glow = document.getElementById("cursor-glow");
      window.dispatchEvent(
        new MouseEvent("pointermove", { clientX: 42, clientY: 99 })
      );
      expect(glow.style.left).toBe("42px");
      expect(glow.style.top).toBe("99px");
    });
  });

  describe("flicker effect", () => {
    it("adds and removes is-flicker on the hero content", () => {
      runEffects();
      const hero = document.querySelector(".hero__content");
      expect(hero.classList.contains("is-flicker")).toBe(false);

      jest.advanceTimersByTime(4200);
      expect(hero.classList.contains("is-flicker")).toBe(true);

      jest.advanceTimersByTime(130);
      expect(hero.classList.contains("is-flicker")).toBe(false);
    });
  });

  describe("IntersectionObserver card reveal", () => {
    it("adds is-visible when card enters viewport", () => {
      runEffects();
      const cardObserver = MockIntersectionObserver._instances[0];
      expect(cardObserver).toBeDefined();
      cardObserver.triggerAll();

      const cards = document.querySelectorAll(".card");
      cards.forEach((card) => {
        expect(card.classList.contains("is-visible")).toBe(true);
      });
    });

    it("also adds is-glitch-in temporarily", () => {
      runEffects();
      MockIntersectionObserver._instances[0].triggerAll();
      const card = document.querySelector(".card");
      expect(card.classList.contains("is-glitch-in")).toBe(true);

      jest.advanceTimersByTime(280);
      expect(card.classList.contains("is-glitch-in")).toBe(false);
    });

    it("ignores entries that are not intersecting", () => {
      runEffects();
      const obs = MockIntersectionObserver._instances[0];
      const entries = obs._elements.map((el) => ({
        target: el,
        isIntersecting: false,
      }));
      obs._callback(entries, obs);
      document.querySelectorAll(".card").forEach((card) => {
        expect(card.classList.contains("is-visible")).toBe(false);
      });
    });
  });

  describe("chip flip setup", () => {
    it("wraps chip text with flip structure", () => {
      runEffects();
      const chip = document.querySelector("#skills .chips li");
      const flip = chip.querySelector(".chip-flip");
      expect(flip).not.toBeNull();
      expect(flip.querySelector(".chip-face--front").textContent).toBe("React");
      expect(flip.querySelector(".chip-face--back").textContent).toBe(
        "组件驱动"
      );
    });

    it("sets tabIndex, role, and aria-label", () => {
      runEffects();
      const chip = document.querySelector("#skills .chips li");
      expect(chip.tabIndex).toBe(0);
      expect(chip.getAttribute("role")).toBe("button");
      expect(chip.getAttribute("aria-label")).toContain("React");
    });

    it("toggles is-flipped on click", () => {
      runEffects();
      const chip = document.querySelector("#skills .chips li");
      chip.click();
      expect(chip.classList.contains("is-flipped")).toBe(true);
      chip.click();
      expect(chip.classList.contains("is-flipped")).toBe(false);
    });

    it("toggles is-flipped on Enter keydown", () => {
      runEffects();
      const chip = document.querySelector("#skills .chips li");
      chip.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
      expect(chip.classList.contains("is-flipped")).toBe(true);
    });

    it("toggles is-flipped on Space keydown", () => {
      runEffects();
      const chip = document.querySelector("#skills .chips li");
      chip.dispatchEvent(new KeyboardEvent("keydown", { key: " " }));
      expect(chip.classList.contains("is-flipped")).toBe(true);
    });

    it("ignores other keys", () => {
      runEffects();
      const chip = document.querySelector("#skills .chips li");
      chip.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
      expect(chip.classList.contains("is-flipped")).toBe(false);
    });

    it("resets tilt on pointerleave", () => {
      runEffects();
      const chip = document.querySelector("#skills .chips li");
      chip.dispatchEvent(new Event("pointerleave"));
      expect(chip.style.getPropertyValue("--chip-tilt-x")).toBe("0deg");
      expect(chip.style.getPropertyValue("--chip-tilt-y")).toBe("0deg");
    });
  });

  describe("scroll progress", () => {
    it("dispatches cyber-scroll on scroll", () => {
      runEffects();
      const spy = jest.fn();
      window.addEventListener("cyber-scroll", spy);
      window.dispatchEvent(new Event("scroll"));
      expect(spy).toHaveBeenCalled();
      const detail = spy.mock.calls[0][0].detail;
      expect(typeof detail.progress).toBe("number");
    });

    it("sets --scroll-progress CSS property", () => {
      runEffects();
      window.dispatchEvent(new Event("scroll"));
      const value = document.documentElement.style.getPropertyValue(
        "--scroll-progress"
      );
      expect(value).toBeDefined();
      expect(parseFloat(value)).toBeGreaterThanOrEqual(0);
    });
  });

  describe("audio toggle button", () => {
    it("exists in the DOM after init", () => {
      runEffects();
      expect(document.getElementById("audio-toggle")).not.toBeNull();
      expect(document.getElementById("audio-status")).not.toBeNull();
    });
  });
});

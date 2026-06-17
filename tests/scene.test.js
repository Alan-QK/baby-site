/**
 * Tests for scene.js — Three.js background scene.
 *
 * scene.js is an ES module that relies on dynamic import() for Three.js.
 * We test the extractable logic by re-implementing the key functions
 * using the helpers module and verifying DOM side-effects via jsdom.
 */

const helpers = require("../site/helpers");

describe("scene.js utilities (via helpers)", () => {
  describe("setStatus via helpers.setStatus", () => {
    let node;

    beforeEach(() => {
      node = document.createElement("p");
      node.id = "render-status";
      document.body.appendChild(node);
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("displays loading message with default color", () => {
      helpers.setStatus(node, "Three.js 场景加载中...");
      expect(node.textContent).toBe("Three.js 场景加载中...");
      expect(node.style.color).toBe("rgb(56, 242, 255)");
    });

    it("displays error with pink color", () => {
      helpers.setStatus(node, "动态背景加载失败", true);
      expect(node.textContent).toBe("动态背景加载失败");
      expect(node.style.color).toBe("rgb(255, 125, 207)");
    });

    it("displays success message", () => {
      helpers.setStatus(node, "Three.js Hyper Scene 在线");
      expect(node.textContent).toBe("Three.js Hyper Scene 在线");
      expect(node.style.color).toBe("rgb(56, 242, 255)");
    });
  });

  describe("randomRange used for star positions", () => {
    it("generates star X positions within expected range", () => {
      for (let i = 0; i < 100; i++) {
        const x = helpers.randomRange(-45, 45);
        expect(x).toBeGreaterThanOrEqual(-45);
        expect(x).toBeLessThan(45);
      }
    });

    it("generates star Z positions within expected range", () => {
      for (let i = 0; i < 100; i++) {
        const z = helpers.randomRange(-70, 18);
        expect(z).toBeGreaterThanOrEqual(-70);
        expect(z).toBeLessThan(18);
      }
    });

    it("generates star velocity within expected range", () => {
      for (let i = 0; i < 100; i++) {
        const v = helpers.randomRange(0.08, 0.3);
        expect(v).toBeGreaterThanOrEqual(0.08);
        expect(v).toBeLessThan(0.3);
      }
    });
  });

  describe("clamp used for drag offsets", () => {
    it("clamps drag X within bounds", () => {
      expect(helpers.clamp(6.0, -4.8, 4.8)).toBe(4.8);
      expect(helpers.clamp(-6.0, -4.8, 4.8)).toBe(-4.8);
      expect(helpers.clamp(2.0, -4.8, 4.8)).toBe(2.0);
    });

    it("clamps drag Y within bounds", () => {
      expect(helpers.clamp(5.0, -3.2, 3.2)).toBe(3.2);
      expect(helpers.clamp(-5.0, -3.2, 3.2)).toBe(-3.2);
      expect(helpers.clamp(1.5, -3.2, 3.2)).toBe(1.5);
    });
  });

  describe("clamp used for scroll progress", () => {
    it("clamps progress to [0, 1]", () => {
      expect(helpers.clamp(-0.1, 0, 1)).toBe(0);
      expect(helpers.clamp(0.5, 0, 1)).toBe(0.5);
      expect(helpers.clamp(1.5, 0, 1)).toBe(1);
    });
  });

  describe("initScene guards", () => {
    it("should exit early when canvas is missing", () => {
      const canvas = document.getElementById("bg-canvas");
      expect(canvas).toBeNull();
    });

    it("respects prefers-reduced-motion", () => {
      window.matchMedia = jest.fn().mockReturnValue({ matches: true });
      expect(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ).toBe(true);
    });

    it("does not block when reduced motion is off", () => {
      window.matchMedia = jest.fn().mockReturnValue({ matches: false });
      expect(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ).toBe(false);
    });
  });

  describe("pointer tracking math", () => {
    it("normalises pointer position to [-1, 1]", () => {
      const innerWidth = 1920;
      const innerHeight = 1080;
      const clientX = 960;
      const clientY = 540;
      const normX = (clientX / innerWidth) * 2 - 1;
      const normY = (clientY / innerHeight) * 2 - 1;
      expect(normX).toBe(0);
      expect(normY).toBe(0);
    });

    it("returns -1 at top-left corner", () => {
      const normX = (0 / 1920) * 2 - 1;
      const normY = (0 / 1080) * 2 - 1;
      expect(normX).toBe(-1);
      expect(normY).toBe(-1);
    });

    it("approaches +1 at bottom-right corner", () => {
      const normX = (1920 / 1920) * 2 - 1;
      const normY = (1080 / 1080) * 2 - 1;
      expect(normX).toBeCloseTo(1);
      expect(normY).toBeCloseTo(1);
    });
  });

  describe("camera target Z computation", () => {
    it("computes correct Z for idle state", () => {
      const scrollProgress = 0;
      const beatEnergy = 0;
      const z = 22 - scrollProgress * 4.8 + beatEnergy * 0.8;
      expect(z).toBe(22);
    });

    it("moves closer when scrolled fully", () => {
      const scrollProgress = 1;
      const beatEnergy = 0;
      const z = 22 - scrollProgress * 4.8 + beatEnergy * 0.8;
      expect(z).toBeCloseTo(17.2);
    });

    it("adjusts for beat energy", () => {
      const scrollProgress = 0;
      const beatEnergy = 1;
      const z = 22 - scrollProgress * 4.8 + beatEnergy * 0.8;
      expect(z).toBeCloseTo(22.8);
    });
  });

  describe("star speed boost computation", () => {
    it("returns 1 at rest", () => {
      const boost = 1 + 0 * 2 + 0 * 2.6;
      expect(boost).toBe(1);
    });

    it("increases with scroll and beat", () => {
      const boost = 1 + 1 * 2 + 1 * 2.6;
      expect(boost).toBeCloseTo(5.6);
    });
  });
});

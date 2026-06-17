const helpers = require("../site/helpers");

describe("helpers", () => {
  describe("randomRange", () => {
    it("returns a value within [min, max)", () => {
      for (let i = 0; i < 200; i++) {
        const result = helpers.randomRange(5, 10);
        expect(result).toBeGreaterThanOrEqual(5);
        expect(result).toBeLessThan(10);
      }
    });

    it("returns min when Math.random returns 0", () => {
      const spy = jest.spyOn(Math, "random").mockReturnValue(0);
      expect(helpers.randomRange(3, 7)).toBe(3);
      spy.mockRestore();
    });

    it("approaches max when Math.random returns ~1", () => {
      const spy = jest.spyOn(Math, "random").mockReturnValue(0.999999);
      const result = helpers.randomRange(3, 7);
      expect(result).toBeCloseTo(7, 2);
      spy.mockRestore();
    });

    it("handles negative ranges", () => {
      const spy = jest.spyOn(Math, "random").mockReturnValue(0.5);
      expect(helpers.randomRange(-10, -2)).toBe(-6);
      spy.mockRestore();
    });

    it("returns min when min equals max", () => {
      expect(helpers.randomRange(5, 5)).toBe(5);
    });
  });

  describe("clamp", () => {
    it("returns value when within range", () => {
      expect(helpers.clamp(5, 0, 10)).toBe(5);
    });

    it("clamps to min when value is below", () => {
      expect(helpers.clamp(-3, 0, 10)).toBe(0);
    });

    it("clamps to max when value is above", () => {
      expect(helpers.clamp(15, 0, 10)).toBe(10);
    });

    it("returns min when value equals min", () => {
      expect(helpers.clamp(0, 0, 10)).toBe(0);
    });

    it("returns max when value equals max", () => {
      expect(helpers.clamp(10, 0, 10)).toBe(10);
    });

    it("handles negative ranges", () => {
      expect(helpers.clamp(-5, -10, -1)).toBe(-5);
      expect(helpers.clamp(-20, -10, -1)).toBe(-10);
      expect(helpers.clamp(0, -10, -1)).toBe(-1);
    });
  });

  describe("setStatus", () => {
    let node;

    beforeEach(() => {
      node = document.createElement("p");
    });

    it("sets text content and default color", () => {
      helpers.setStatus(node, "Online");
      expect(node.textContent).toBe("Online");
      expect(node.style.color).toBe("rgb(56, 242, 255)");
    });

    it("sets error color when isError is true", () => {
      helpers.setStatus(node, "Failed", true);
      expect(node.textContent).toBe("Failed");
      expect(node.style.color).toBe("rgb(255, 125, 207)");
    });

    it("does nothing when node is null", () => {
      expect(() => helpers.setStatus(null, "test")).not.toThrow();
    });

    it("does nothing when node is undefined", () => {
      expect(() => helpers.setStatus(undefined, "test")).not.toThrow();
    });
  });

  describe("chipBackText", () => {
    const expectedKeys = [
      "AI Agents",
      "LLM Workflow",
      "RAG",
      "Prompt Engineering",
      "TypeScript",
      "React",
      "Vue",
      "Node.js",
      "Next.js",
      "Three.js",
      "Tailwind CSS",
      "PostgreSQL",
      "Docker",
      "CI/CD",
      "Web Performance",
      "Observability",
    ];

    it("contains all 16 skill mappings", () => {
      expect(Object.keys(helpers.chipBackText)).toHaveLength(16);
    });

    it.each(expectedKeys)("maps '%s' to a non-empty string", (key) => {
      expect(typeof helpers.chipBackText[key]).toBe("string");
      expect(helpers.chipBackText[key].length).toBeGreaterThan(0);
    });
  });

  describe("computeScrollProgress", () => {
    it("returns 0 at the top", () => {
      expect(helpers.computeScrollProgress(0, 2000, 800)).toBe(0);
    });

    it("returns 1 at the bottom", () => {
      expect(helpers.computeScrollProgress(1200, 2000, 800)).toBe(1);
    });

    it("returns 0.5 at midpoint", () => {
      expect(helpers.computeScrollProgress(600, 2000, 800)).toBeCloseTo(0.5, 5);
    });

    it("clamps to 1 when scrollY exceeds max", () => {
      expect(helpers.computeScrollProgress(5000, 2000, 800)).toBe(1);
    });

    it("handles edge case where scrollHeight equals innerHeight", () => {
      expect(helpers.computeScrollProgress(0, 800, 800)).toBe(0);
    });

    it("does not divide by zero when scrollHeight < innerHeight", () => {
      const result = helpers.computeScrollProgress(10, 500, 800);
      expect(Number.isFinite(result)).toBe(true);
    });
  });

  describe("computeChipTilt", () => {
    const rect = { left: 100, top: 200, width: 200, height: 100 };

    it("returns zero tilt at center", () => {
      const tilt = helpers.computeChipTilt(200, 250, rect);
      expect(tilt.tiltX).toBe("0.00deg");
      expect(tilt.tiltY).toBe("0.00deg");
    });

    it("returns positive tiltY for right side", () => {
      const tilt = helpers.computeChipTilt(300, 250, rect);
      expect(parseFloat(tilt.tiltY)).toBeGreaterThan(0);
    });

    it("returns negative tiltX for bottom", () => {
      const tilt = helpers.computeChipTilt(200, 300, rect);
      expect(parseFloat(tilt.tiltX)).toBeLessThan(0);
    });

    it("returns strings ending with deg", () => {
      const tilt = helpers.computeChipTilt(150, 220, rect);
      expect(tilt.tiltX).toMatch(/^-?\d+\.\d+deg$/);
      expect(tilt.tiltY).toMatch(/^-?\d+\.\d+deg$/);
    });
  });
});

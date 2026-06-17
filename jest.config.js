module.exports = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/tests"],
  collectCoverageFrom: ["site/**/*.js"],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "clover"],
};

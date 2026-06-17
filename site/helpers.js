// 共享工具函数：纯逻辑，无 DOM 依赖，可同时在浏览器和 Node 中使用。
(function (root, factory) {
  var helpers = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = helpers;
  }
  if (typeof root !== "undefined") {
    root.CyberHelpers = helpers;
  }
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function setStatus(node, message, isError) {
    if (!node) {
      return;
    }
    node.textContent = message;
    node.style.color = isError ? "#ff7dcf" : "#38f2ff";
  }

  var chipBackText = {
    "AI Agents": "Agent 架构",
    "LLM Workflow": "链路编排",
    RAG: "检索增强",
    "Prompt Engineering": "提示优化",
    TypeScript: "类型安全",
    React: "组件驱动",
    Vue: "响应式体验",
    "Node.js": "服务能力",
    "Next.js": "全栈渲染",
    "Three.js": "3D 可视化",
    "Tailwind CSS": "原子样式",
    PostgreSQL: "数据模型",
    Docker: "容器交付",
    "CI/CD": "自动发布",
    "Web Performance": "性能预算",
    Observability: "监控追踪"
  };

  function computeScrollProgress(scrollY, scrollHeight, innerHeight) {
    var maxScrollable = Math.max(scrollHeight - innerHeight, 1);
    return clamp(scrollY / maxScrollable, 0, 1);
  }

  function computeChipTilt(clientX, clientY, rect) {
    var x = (clientX - rect.left) / rect.width - 0.5;
    var y = (clientY - rect.top) / rect.height - 0.5;
    return {
      tiltX: (-y * 10).toFixed(2) + "deg",
      tiltY: (x * 14).toFixed(2) + "deg"
    };
  }

  return {
    randomRange: randomRange,
    clamp: clamp,
    setStatus: setStatus,
    chipBackText: chipBackText,
    computeScrollProgress: computeScrollProgress,
    computeChipTilt: computeChipTilt
  };
});

/**
 * Lightweight toast notification utility.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});

  ASCS.Toast = {
    show(message, variant = "info", durationMs = 3200) {
      const container = document.getElementById("toast-container");
      if (!container) return;

      const toast = document.createElement("div");
      toast.className = `toast ${variant}`;
      toast.textContent = message;
      container.appendChild(toast);

      setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(6px)";
        toast.style.transition = "opacity 180ms ease, transform 180ms ease";
        setTimeout(() => toast.remove(), 200);
      }, durationMs);
    }
  };
})(window);

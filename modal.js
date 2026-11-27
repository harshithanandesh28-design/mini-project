/**
 * Shared accessible modal dialog controller.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});

  function getElements() {
    return {
      overlay: document.getElementById("modal-overlay"),
      title: document.getElementById("modal-title"),
      subtitle: document.getElementById("modal-subtitle"),
      body: document.getElementById("modal-body"),
      closeBtn: document.getElementById("modal-close-btn")
    };
  }

  const Modal = {
    init() {
      const { overlay, closeBtn } = getElements();
      if (!overlay) return;

      closeBtn.addEventListener("click", () => Modal.close());
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
          Modal.close();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !overlay.classList.contains("hidden")) {
          Modal.close();
        }
      });
    },

    open({ title, subtitle = "", bodyHtml }) {
      const { overlay, title: titleEl, subtitle: subEl, body } = getElements();
      if (!overlay) return;

      titleEl.textContent = title;
      if (subtitle) {
        subEl.textContent = subtitle;
        subEl.classList.remove("hidden");
      } else {
        subEl.textContent = "";
        subEl.classList.add("hidden");
      }

      body.innerHTML = bodyHtml;
      overlay.classList.remove("hidden");
    },

    close() {
      const { overlay, body } = getElements();
      if (!overlay) return;
      overlay.classList.add("hidden");
      body.innerHTML = "";
    }
  };

  ASCS.Modal = Modal;
})(window);

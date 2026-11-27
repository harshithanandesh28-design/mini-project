/**
 * Application shell, navigation controller, live ops clock, and demo reset flow.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});

  const App = {
    currentPage: "dashboard",

    init() {
      ASCS.Modal.init();
      this.bindNavigation();
      this.bindMobileDrawer();
      this.bindTopbarActions();
      this.bindDemoReset();
      this.startClock();
      this.refreshAlertBadges();
      this.navigate("dashboard");
    },

    bindNavigation() {
      document.querySelectorAll("#sidebar-nav .nav-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          const page = btn.dataset.page;
          if (page) {
            this.navigate(page);
            this.closeMobileDrawer();
          }
        });
      });
    },

    bindMobileDrawer() {
      const sidebar = document.getElementById("sidebar");
      const backdrop = document.getElementById("sidebar-backdrop");
      const menuBtn = document.getElementById("mobile-menu-btn");

      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        backdrop.classList.toggle("visible");
      });

      backdrop.addEventListener("click", () => this.closeMobileDrawer());
    },

    closeMobileDrawer() {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebar-backdrop").classList.remove("visible");
    },

    bindTopbarActions() {
      document.getElementById("topbar-alerts-btn").addEventListener("click", () => {
        this.navigate("alerts");
      });
    },

    bindDemoReset() {
      document.getElementById("reset-demo-btn").addEventListener("click", () => {
        ASCS.Modal.open({
          title: "Reset Demo Data",
          subtitle: "Restore all staff, flight assignments, and alerts back to the initial sample dataset.",
          bodyHtml: `
            <p style="margin: 0 0 16px; color: var(--grey-700);">
              Any newly added staff records, edited profiles, flight assignments, or read alert states saved in browser storage will be reset.
            </p>
            <div class="form-actions" style="margin-top: 0;">
              <button class="btn btn-secondary" id="reset-cancel-btn" type="button">Cancel</button>
              <button class="btn btn-primary" id="reset-confirm-btn" type="button">Restore Initial Data</button>
            </div>
          `
        });

        document.getElementById("reset-cancel-btn").addEventListener("click", () => {
          ASCS.Modal.close();
        });

        document.getElementById("reset-confirm-btn").addEventListener("click", () => {
          ASCS.StorageService.resetDemoData();
          ASCS.Modal.close();
          this.refreshAlertBadges();
          this.navigate(this.currentPage);
          ASCS.Toast.show("Demo dataset restored to initial state.", "info");
        });
      });
    },

    startClock() {
      const clockEl = document.getElementById("ops-clock-value");
      const update = () => {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      };
      update();
      setInterval(update, 1000);
    },

    refreshAlertBadges() {
      const unreadCount = ASCS.StorageService.getUnreadAlertCount();
      const sidebarBadge = document.getElementById("sidebar-alert-badge");
      const topbarBadge = document.getElementById("topbar-alert-badge");

      [sidebarBadge, topbarBadge].forEach((badge) => {
        if (!badge) return;
        if (unreadCount > 0) {
          badge.textContent = String(unreadCount);
          badge.classList.remove("hidden");
        } else {
          badge.classList.add("hidden");
        }
      });
    },

    navigate(pageKey, params = {}) {
      const page = ASCS.Pages[pageKey];
      if (!page) return;

      this.currentPage = pageKey;

      document.querySelectorAll("#sidebar-nav .nav-item").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.page === pageKey);
      });

      document.getElementById("topbar-title").textContent = page.title;
      document.getElementById("topbar-subtitle").textContent = page.subtitle;

      const main = document.getElementById("main-content");
      page.render(main, this, params);
      this.refreshAlertBadges();
    }
  };

  document.addEventListener("DOMContentLoaded", () => App.init());
})(window);

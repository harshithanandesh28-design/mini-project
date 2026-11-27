/**
 * Coordination Alerts module — operational notices, type filter, read/unread status, and mark as read.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});
  ASCS.Pages = ASCS.Pages || {};

  let readFilter = "all";
  let typeFilter = "All";

  ASCS.Pages.alerts = {
    title: "Coordination Alerts",
    subtitle: "Sample operational notices for pending assignments, timing updates, and staff availability",

    render(container, app) {
      const store = ASCS.StorageService;
      const esc = store.escapeHtml;

      const typeOptions = ["All", ...ASCS.ALERT_TYPES]
        .map(
          (type) =>
            `<option value="${esc(type)}" ${type === typeFilter ? "selected" : ""}>${
              type === "All" ? "All Alert Types" : esc(type)
            }</option>`
        )
        .join("");

      container.innerHTML = `
        <div class="page-toolbar">
          <div class="toolbar-filters">
            <select class="form-select filter-select" id="alert-read-filter" aria-label="Filter by read status">
              <option value="all" ${readFilter === "all" ? "selected" : ""}>All Alerts</option>
              <option value="unread" ${readFilter === "unread" ? "selected" : ""}>Unread Only</option>
              <option value="read" ${readFilter === "read" ? "selected" : ""}>Read Only</option>
            </select>

            <select class="form-select filter-select" id="alert-type-filter" aria-label="Filter by alert type">
              ${typeOptions}
            </select>
          </div>

          <button class="btn btn-secondary" id="mark-all-read-btn" type="button">
            Mark All as Read
          </button>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Operational Alert Log</h2>
              <p class="card-subtitle" id="alerts-count-meta">0 unread alerts</p>
            </div>
          </div>
          <div class="card-body-flush stack-list" id="alerts-list-body"></div>
        </div>
      `;

      const renderAlerts = () => {
        const allAlerts = store.getAlerts();
        const unreadTotal = allAlerts.filter((a) => !a.read).length;

        const filtered = allAlerts.filter((alert) => {
          const matchesRead =
            readFilter === "all" ||
            (readFilter === "unread" && !alert.read) ||
            (readFilter === "read" && alert.read);
          const matchesType = typeFilter === "All" || alert.type === typeFilter;
          return matchesRead && matchesType;
        });

        container.querySelector("#alerts-count-meta").textContent =
          `${filtered.length} alerts shown · ${unreadTotal} unread`;

        const markAllBtn = container.querySelector("#mark-all-read-btn");
        markAllBtn.disabled = unreadTotal === 0;

        const listEl = container.querySelector("#alerts-list-body");
        if (filtered.length === 0) {
          listEl.innerHTML = `
            <div class="empty-state">
              <p class="empty-state-title">No alerts match the current filter</p>
              <span>Switch filters above to view all coordination notices.</span>
            </div>
          `;
          return;
        }

        listEl.innerHTML = filtered
          .map(
            (alert) => `
            <div class="stack-item ${alert.read ? "" : "unread alert-item-unread"}">
              <div>
                <div class="alert-meta-row">
                  ${alert.read ? "" : '<span class="unread-indicator" title="Unread"></span>'}
                  <span class="badge ${store.getStatusBadgeClass(alert.type)}">${esc(alert.type)}</span>
                  <span class="badge ${alert.read ? "badge-neutral" : "badge-info"}">
                    ${alert.read ? "Read" : "Unread"}
                  </span>
                  <span class="alert-time">${esc(alert.timestamp)}</span>
                </div>
                <p class="alert-message">${esc(alert.message)}</p>
              </div>
              <div>
                ${
                  alert.read
                    ? `<span style="font-size: 12px; color: var(--grey-400); font-weight: 600;">Acknowledged</span>`
                    : `<button class="btn btn-primary btn-sm mark-read-btn" data-alert-id="${esc(alert.id)}" type="button">Mark as Read</button>`
                }
              </div>
            </div>
          `
          )
          .join("");

        listEl.querySelectorAll(".mark-read-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            store.markAlertAsRead(btn.dataset.alertId);
            app.refreshAlertBadges();
            ASCS.Toast.show("Alert marked as read.", "success");
            renderAlerts();
          });
        });
      };

      container.querySelector("#alert-read-filter").addEventListener("change", (e) => {
        readFilter = e.target.value;
        renderAlerts();
      });

      container.querySelector("#alert-type-filter").addEventListener("change", (e) => {
        typeFilter = e.target.value;
        renderAlerts();
      });

      container.querySelector("#mark-all-read-btn").addEventListener("click", () => {
        store.markAllAlertsAsRead();
        app.refreshAlertBadges();
        ASCS.Toast.show("All coordination alerts marked as read.", "success");
        renderAlerts();
      });

      renderAlerts();
    }
  };
})(window);

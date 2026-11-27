/**
 * Dashboard page — high-level operational metrics, today's flights,
 * staff availability summary, recent coordination alerts, and upcoming shifts.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});

  ASCS.Pages = ASCS.Pages || {};

  ASCS.Pages.dashboard = {
    title: "Operations Dashboard",
    subtitle: "Centralized crew availability, active flights, and coordination status",

    render(container, app) {
      const store = ASCS.StorageService;
      const esc = store.escapeHtml;

      const staff = store.getStaff();
      const flights = store.getFlights();
      const shifts = store.getShifts();
      const alerts = store.getAlerts();

      const totalStaff = staff.length;
      const availableCount = staff.filter((s) => s.status === "Available").length;
      const onDutyCount = staff.filter((s) => s.status === "On Duty").length;
      const offDutyCount = staff.filter((s) => s.status === "Off Duty").length;

      const activeFlights = flights.filter((f) => f.status !== "Completed");
      const pendingAssignmentsCount = activeFlights.filter(
        (f) => f.assignedStaffIds.length < 2
      ).length;
      const unreadAlertsCount = alerts.filter((a) => !a.read).length;

      const staffById = {};
      staff.forEach((member) => {
        staffById[member.id] = member;
      });

      const pct = (count) => (totalStaff ? Math.round((count / totalStaff) * 100) : 0);

      const flightRowsHtml = flights
        .map((flight) => {
          const crewMembers = flight.assignedStaffIds
            .map((id) => staffById[id])
            .filter(Boolean);
          const crewSummary =
            crewMembers.length > 0
              ? `${crewMembers.length} assigned — ${crewMembers
                  .slice(0, 2)
                  .map((m) => esc(m.name))
                  .join(", ")}${crewMembers.length > 2 ? ` +${crewMembers.length - 2}` : ""}`
              : `<span style="color: var(--warning-700); font-weight: 600;">Unassigned</span>`;

          return `
            <tr>
              <td class="cell-mono">${esc(flight.flightNumber)}</td>
              <td>
                <span class="cell-strong">${esc(flight.departureCode)} → ${esc(flight.destinationCode)}</span>
                <span class="cell-sub">${esc(flight.departureAirport)}</span>
              </td>
              <td>
                <span class="cell-strong">${esc(flight.departureTime)}</span>
                <span class="cell-sub">${esc(flight.departureDate)}</span>
              </td>
              <td>
                <span class="badge ${store.getStatusBadgeClass(flight.status)}">
                  <span class="badge-dot"></span>${esc(flight.status)}
                </span>
              </td>
              <td>${crewSummary}</td>
            </tr>
          `;
        })
        .join("");

      const roleStatsHtml = ASCS.ROLES.map((role) => {
        const count = staff.filter((s) => s.role === role).length;
        return `
          <div class="role-stat-box">
            <span class="role-stat-label">${esc(role)}</span>
            <span class="role-stat-count">${count}</span>
          </div>
        `;
      }).join("");

      const recentAlertsHtml = alerts
        .slice(0, 4)
        .map(
          (alert) => `
          <div class="stack-item ${alert.read ? "" : "unread alert-item-unread"}">
            <div>
              <div class="alert-meta-row">
                ${alert.read ? "" : '<span class="unread-indicator" title="Unread"></span>'}
                <span class="badge ${store.getStatusBadgeClass(alert.type)}">${esc(alert.type)}</span>
                <span class="alert-time">${esc(alert.timestamp)}</span>
              </div>
              <p class="alert-message">${esc(alert.message)}</p>
            </div>
          </div>
        `
        )
        .join("");

      const shiftsHtml = shifts
        .map(
          (shift) => `
          <tr>
            <td>
              <span class="cell-strong">${esc(shift.staffName)}</span>
              <span class="cell-sub">${esc(shift.role)}</span>
            </td>
            <td class="cell-mono">${esc(shift.shiftWindow)}</td>
            <td>${esc(shift.assignmentRef)}</td>
            <td>
              <span class="badge ${store.getStatusBadgeClass(shift.status)}">${esc(shift.status)}</span>
            </td>
          </tr>
        `
        )
        .join("");

      container.innerHTML = `
        <!-- Overview Metric Cards -->
        <section class="kpi-grid" aria-label="Operational Summary Metrics">
          <article class="kpi-card">
            <div>
              <div class="kpi-label">Total Staff</div>
              <div class="kpi-value">${totalStaff}</div>
              <div class="kpi-meta">${availableCount} available for dispatch</div>
            </div>
            <div class="kpi-icon navy" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
          </article>

          <article class="kpi-card">
            <div>
              <div class="kpi-label">Active Flights</div>
              <div class="kpi-value">${activeFlights.length}</div>
              <div class="kpi-meta">${flights.length} total scheduled today</div>
            </div>
            <div class="kpi-icon blue" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
              </svg>
            </div>
          </article>

          <article class="kpi-card">
            <div>
              <div class="kpi-label">Staff on Duty</div>
              <div class="kpi-value">${onDutyCount}</div>
              <div class="kpi-meta">${offDutyCount} currently off duty</div>
            </div>
            <div class="kpi-icon green" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
          </article>

          <article class="kpi-card">
            <div>
              <div class="kpi-label">Pending Assignments</div>
              <div class="kpi-value">${pendingAssignmentsCount}</div>
              <div class="kpi-meta">${unreadAlertsCount} unread coordination alerts</div>
            </div>
            <div class="kpi-icon amber" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
          </article>
        </section>

        <!-- Primary Dashboard Grid -->
        <section class="dashboard-grid-main">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Today's Flight Overview</h2>
                <p class="card-subtitle">Live demo schedule and assigned personnel summary</p>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="btn btn-secondary btn-sm" id="dash-go-flights" type="button">View Flights</button>
                <button class="btn btn-primary btn-sm" id="dash-go-assign" type="button">Assign Crew</button>
              </div>
            </div>
            <div class="card-body-flush table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Flight No.</th>
                    <th>Route</th>
                    <th>Departure</th>
                    <th>Status</th>
                    <th>Assigned Crew</th>
                  </tr>
                </thead>
                <tbody>
                  ${flightRowsHtml}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Staff Availability Summary</h2>
                <p class="card-subtitle">Current distribution by duty status and role</p>
              </div>
              <button class="btn btn-secondary btn-sm" id="dash-go-staff" type="button">Manage Staff</button>
            </div>
            <div class="card-body">
              <div class="availability-list">
                <div>
                  <div class="availability-row-header">
                    <span>Available</span>
                    <span>${availableCount} (${pct(availableCount)}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill green" style="width: ${pct(availableCount)}%"></div>
                  </div>
                </div>
                <div>
                  <div class="availability-row-header">
                    <span>On Duty</span>
                    <span>${onDutyCount} (${pct(onDutyCount)}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill blue" style="width: ${pct(onDutyCount)}%"></div>
                  </div>
                </div>
                <div>
                  <div class="availability-row-header">
                    <span>Off Duty</span>
                    <span>${offDutyCount} (${pct(offDutyCount)}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill slate" style="width: ${pct(offDutyCount)}%"></div>
                  </div>
                </div>
              </div>

              <div class="role-chip-grid">
                ${roleStatsHtml}
              </div>
            </div>
          </div>
        </section>

        <!-- Secondary Dashboard Grid -->
        <section class="dashboard-grid-secondary">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Recent Coordination Alerts</h2>
                <p class="card-subtitle">${unreadAlertsCount} unread operational notices</p>
              </div>
              <button class="btn btn-secondary btn-sm" id="dash-go-alerts" type="button">All Alerts</button>
            </div>
            <div class="card-body-flush stack-list">
              ${recentAlertsHtml || '<div class="empty-state">No alerts recorded.</div>'}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Upcoming Shifts Overview</h2>
                <p class="card-subtitle">Scheduled crew and ground duty windows</p>
              </div>
            </div>
            <div class="card-body-flush table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Staff Member</th>
                    <th>Shift Window</th>
                    <th>Assignment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${shiftsHtml}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `;

      container.querySelector("#dash-go-flights").addEventListener("click", () => app.navigate("flights"));
      container.querySelector("#dash-go-assign").addEventListener("click", () => app.navigate("assignments"));
      container.querySelector("#dash-go-staff").addEventListener("click", () => app.navigate("staff"));
      container.querySelector("#dash-go-alerts").addEventListener("click", () => app.navigate("alerts"));
    }
  };
})(window);

/**
 * Flight Overview module — flight schedule table, search, status filtering, and flight details modal.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});
  ASCS.Pages = ASCS.Pages || {};

  let searchTerm = "";
  let statusFilter = "All";

  function openFlightDetailsModal(flight, app) {
    const store = ASCS.StorageService;
    const esc = store.escapeHtml;
    const staff = store.getStaff();
    const staffById = {};
    staff.forEach((s) => {
      staffById[s.id] = s;
    });

    const assignedMembers = flight.assignedStaffIds
      .map((id) => staffById[id])
      .filter(Boolean);

    const assignedHtml =
      assignedMembers.length > 0
        ? `<div class="stack-list" style="border: 1px solid var(--grey-200); border-radius: var(--radius-md); overflow: hidden;">
            ${assignedMembers
              .map(
                (member) => `
                <div class="stack-item" style="padding: 10px 14px;">
                  <div>
                    <span class="cell-strong">${esc(member.name)}</span>
                    <span class="cell-sub">${esc(member.id)} · ${esc(member.role)} (${esc(member.department)})</span>
                  </div>
                  <span class="badge ${store.getStatusBadgeClass(member.status)}">
                    <span class="badge-dot"></span>${esc(member.status)}
                  </span>
                </div>
              `
              )
              .join("")}
          </div>`
        : `<div class="empty-state" style="padding: 20px; border: 1px dashed var(--grey-300); border-radius: var(--radius-md);">
            <p class="empty-state-title">No staff assigned yet</p>
            <span>Use the Staff Assignment module to assign crew to this flight.</span>
          </div>`;

    ASCS.Modal.open({
      title: `Flight ${flight.flightNumber} — ${flight.departureCode} → ${flight.destinationCode}`,
      subtitle: `${flight.departureAirport} to ${flight.destinationAirport}`,
      bodyHtml: `
        <div class="detail-grid">
          <div class="detail-box">
            <div class="detail-box-label">Departure Airport</div>
            <div class="detail-box-value">${esc(flight.departureCode)} · ${esc(flight.departureAirport)}</div>
          </div>
          <div class="detail-box">
            <div class="detail-box-label">Destination Airport</div>
            <div class="detail-box-value">${esc(flight.destinationCode)} · ${esc(flight.destinationAirport)}</div>
          </div>
          <div class="detail-box">
            <div class="detail-box-label">Departure Date & Time</div>
            <div class="detail-box-value">${esc(flight.departureDate)} at ${esc(flight.departureTime)}</div>
          </div>
          <div class="detail-box">
            <div class="detail-box-label">Flight Status</div>
            <div class="detail-box-value">
              <span class="badge ${store.getStatusBadgeClass(flight.status)}">
                <span class="badge-dot"></span>${esc(flight.status)}
              </span>
            </div>
          </div>
          <div class="detail-box">
            <div class="detail-box-label">Aircraft (Demo)</div>
            <div class="detail-box-value">${esc(flight.aircraft)}</div>
          </div>
          <div class="detail-box">
            <div class="detail-box-label">Gate (Demo)</div>
            <div class="detail-box-value">${esc(flight.gate)}</div>
          </div>
        </div>

        <h3 style="margin: 0 0 10px; font-size: 14px; color: var(--navy-900);">
          Assigned Staff (${assignedMembers.length})
        </h3>
        ${assignedHtml}

        <div class="form-actions">
          <button class="btn btn-secondary" id="flight-modal-close" type="button">Close</button>
          <button class="btn btn-primary" id="flight-modal-assign" type="button">Assign Staff to Flight</button>
        </div>
      `
    });

    document.getElementById("flight-modal-close").addEventListener("click", () => {
      ASCS.Modal.close();
    });

    document.getElementById("flight-modal-assign").addEventListener("click", () => {
      ASCS.Modal.close();
      app.navigate("assignments", { flightId: flight.id });
    });
  }

  ASCS.Pages.flights = {
    title: "Flight Overview",
    subtitle: "Sample flight schedules, status filtering, and crew inspection",

    render(container, app) {
      const store = ASCS.StorageService;
      const esc = store.escapeHtml;

      const statusOptions = ["All", ...ASCS.FLIGHT_STATUSES]
        .map(
          (status) =>
            `<option value="${esc(status)}" ${status === statusFilter ? "selected" : ""}>${
              status === "All" ? "All Statuses" : esc(status)
            }</option>`
        )
        .join("");

      container.innerHTML = `
        <div class="page-toolbar">
          <div class="toolbar-filters">
            <div class="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                class="search-input"
                id="flight-search-input"
                type="text"
                placeholder="Search flight no., departure, or destination..."
                value="${esc(searchTerm)}"
              />
            </div>

            <select class="form-select filter-select" id="flight-status-filter" aria-label="Filter flights by status">
              ${statusOptions}
            </select>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Flight Schedule List</h2>
              <p class="card-subtitle" id="flight-count-meta">Showing 0 flights</p>
            </div>
          </div>
          <div class="card-body-flush table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Flight No.</th>
                  <th>Departure Airport</th>
                  <th>Destination Airport</th>
                  <th>Departure</th>
                  <th>Status</th>
                  <th>Assigned Crew</th>
                  <th style="text-align: right;">Details</th>
                </tr>
              </thead>
              <tbody id="flight-table-body"></tbody>
            </table>
          </div>
        </div>
      `;

      const renderTable = () => {
        const flights = store.getFlights();
        const query = searchTerm.trim().toLowerCase();

        const filtered = flights.filter((flight) => {
          const matchesStatus = statusFilter === "All" || flight.status === statusFilter;
          const matchesQuery =
            !query ||
            flight.flightNumber.toLowerCase().includes(query) ||
            flight.departureCode.toLowerCase().includes(query) ||
            flight.departureAirport.toLowerCase().includes(query) ||
            flight.destinationCode.toLowerCase().includes(query) ||
            flight.destinationAirport.toLowerCase().includes(query);
          return matchesStatus && matchesQuery;
        });

        container.querySelector("#flight-count-meta").textContent =
          `Showing ${filtered.length} of ${flights.length} demo flights`;

        const tbody = container.querySelector("#flight-table-body");
        if (filtered.length === 0) {
          tbody.innerHTML = `
            <tr>
              <td colspan="7">
                <div class="empty-state">
                  <p class="empty-state-title">No matching flights found</p>
                  <span>Adjust your search keywords or flight status filter.</span>
                </div>
              </td>
            </tr>
          `;
          return;
        }

        tbody.innerHTML = filtered
          .map(
            (flight) => `
            <tr>
              <td class="cell-mono">${esc(flight.flightNumber)}</td>
              <td>
                <span class="cell-strong">${esc(flight.departureCode)}</span>
                <span class="cell-sub">${esc(flight.departureAirport)}</span>
              </td>
              <td>
                <span class="cell-strong">${esc(flight.destinationCode)}</span>
                <span class="cell-sub">${esc(flight.destinationAirport)}</span>
              </td>
              <td>
                <span class="cell-strong">${esc(flight.departureDate)}</span>
                <span class="cell-sub">${esc(flight.departureTime)} hrs</span>
              </td>
              <td>
                <span class="badge ${store.getStatusBadgeClass(flight.status)}">
                  <span class="badge-dot"></span>${esc(flight.status)}
                </span>
              </td>
              <td>
                <span class="cell-strong">${flight.assignedStaffIds.length} assigned</span>
              </td>
              <td style="text-align: right;">
                <button
                  class="btn btn-secondary btn-sm view-flight-btn"
                  data-flight-id="${esc(flight.id)}"
                  type="button"
                >
                  View Details
                </button>
              </td>
            </tr>
          `
          )
          .join("");

        tbody.querySelectorAll(".view-flight-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const flight = store.getFlightById(btn.dataset.flightId);
            if (flight) {
              openFlightDetailsModal(flight, app);
            }
          });
        });
      };

      container.querySelector("#flight-search-input").addEventListener("input", (e) => {
        searchTerm = e.target.value;
        renderTable();
      });

      container.querySelector("#flight-status-filter").addEventListener("change", (e) => {
        statusFilter = e.target.value;
        renderTable();
      });

      renderTable();
    }
  };
})(window);

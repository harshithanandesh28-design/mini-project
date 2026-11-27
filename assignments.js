/**
 * Staff-to-Flight Assignment module — select a flight, select a staff member,
 * assign crew to the flight, view assigned crew in flight details, and persist to localStorage.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});
  ASCS.Pages = ASCS.Pages || {};

  let selectedFlightId = null;
  let selectedStaffId = null;
  let staffSearch = "";
  let staffRoleFilter = "All";
  let lastConfirmation = "";

  function getShortStaffName(fullName) {
    const parts = String(fullName || "").trim().split(/\s+/);
    if (parts.length > 1 && /^(Capt\.?|FO)$/i.test(parts[0])) {
      return `${parts[0]} ${parts[1]}`;
    }
    return parts[0] || "Staff";
  }

  ASCS.Pages.assignments = {
    title: "Staff Assignment",
    subtitle: "Assign demo staff members to flights and inspect assigned crew",

    render(container, app, params = {}) {
      const store = ASCS.StorageService;
      const esc = store.escapeHtml;
      lastConfirmation = "";

      const flights = store.getFlights();
      if (params.flightId && flights.some((f) => f.id === params.flightId)) {
        selectedFlightId = params.flightId;
      } else if (!selectedFlightId || !flights.some((f) => f.id === selectedFlightId)) {
        selectedFlightId = flights[0] ? flights[0].id : null;
      }

      const roleOptions = ["All", ...ASCS.ROLES]
        .map(
          (role) =>
            `<option value="${esc(role)}" ${role === staffRoleFilter ? "selected" : ""}>${
              role === "All" ? "All Roles" : esc(role)
            }</option>`
        )
        .join("");

      container.innerHTML = `
        <div id="assignment-confirmation-slot"></div>

        <div class="assignment-workspace">
          <!-- Left Column: Demo Flights List -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">1. Select Flight</h2>
                <p class="card-subtitle">Choose a demo flight to view or update crew assignments</p>
              </div>
            </div>
            <div class="card-body">
              <div class="selectable-list" id="assign-flights-list"></div>
            </div>
          </div>

          <!-- Right Column: Flight Details + Staff Selection -->
          <div style="display: flex; flex-direction: column; gap: 20px;">
            <div class="card">
              <div class="card-header">
                <div>
                  <h2 class="card-title" id="selected-flight-heading">Selected Flight Details</h2>
                  <p class="card-subtitle" id="selected-flight-subheading"></p>
                </div>
                <span id="selected-flight-status-badge"></span>
              </div>
              <div class="card-body" id="selected-flight-details-body"></div>
            </div>

            <div class="card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">2. Select Staff Member & Assign</h2>
                  <p class="card-subtitle">Pick a staff member from demo records and assign to the selected flight</p>
                </div>
                <button class="btn btn-accent" id="confirm-assign-btn" type="button" disabled>
                  Assign to Flight
                </button>
              </div>
              <div class="card-body">
                <div class="toolbar-filters" style="margin-bottom: 12px;">
                  <div class="search-box" style="min-width: 180px;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                      class="search-input"
                      id="assign-staff-search"
                      type="text"
                      placeholder="Search staff name or ID..."
                      value="${esc(staffSearch)}"
                    />
                  </div>
                  <select class="form-select filter-select" id="assign-role-filter" style="min-width: 150px;">
                    ${roleOptions}
                  </select>
                </div>

                <div class="selectable-list" id="assign-staff-list" style="max-height: 280px;"></div>
              </div>
            </div>
          </div>
        </div>
      `;

      const updateWorkspace = () => {
        const currentFlights = store.getFlights();
        const currentStaff = store.getStaff();
        const staffById = {};
        currentStaff.forEach((s) => {
          staffById[s.id] = s;
        });

        const selectedFlight =
          currentFlights.find((f) => f.id === selectedFlightId) || currentFlights[0] || null;
        if (selectedFlight) {
          selectedFlightId = selectedFlight.id;
        }

        // Confirmation Banner
        const confirmSlot = container.querySelector("#assignment-confirmation-slot");
        confirmSlot.innerHTML = lastConfirmation
          ? `<div class="confirmation-banner" role="status">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="18" height="18">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>${esc(lastConfirmation)}</span>
            </div>`
          : "";

        // 1. Render Flights List
        const flightsListEl = container.querySelector("#assign-flights-list");
        flightsListEl.innerHTML = currentFlights
          .map((flight) => {
            const isSelected = selectedFlight && flight.id === selectedFlight.id;
            return `
              <div
                class="selectable-card ${isSelected ? "selected" : ""}"
                data-flight-id="${esc(flight.id)}"
                role="button"
                tabindex="0"
              >
                <div>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span class="cell-mono">${esc(flight.flightNumber)}</span>
                    <span class="cell-strong">${esc(flight.departureCode)} → ${esc(flight.destinationCode)}</span>
                  </div>
                  <span class="cell-sub">${esc(flight.departureDate)} · ${esc(flight.departureTime)} · ${flight.assignedStaffIds.length} staff assigned</span>
                </div>
                <span class="badge ${store.getStatusBadgeClass(flight.status)}">
                  <span class="badge-dot"></span>${esc(flight.status)}
                </span>
              </div>
            `;
          })
          .join("");

        flightsListEl.querySelectorAll(".selectable-card").forEach((card) => {
          const selectFlight = () => {
            selectedFlightId = card.dataset.flightId;
            lastConfirmation = "";
            updateWorkspace();
          };
          card.addEventListener("click", selectFlight);
          card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              selectFlight();
            }
          });
        });

        // 2. Render Selected Flight Details & Assigned Crew
        const headingEl = container.querySelector("#selected-flight-heading");
        const subEl = container.querySelector("#selected-flight-subheading");
        const badgeEl = container.querySelector("#selected-flight-status-badge");
        const detailsBody = container.querySelector("#selected-flight-details-body");

        if (!selectedFlight) {
          headingEl.textContent = "No Flight Selected";
          subEl.textContent = "";
          badgeEl.innerHTML = "";
          detailsBody.innerHTML = `<div class="empty-state">Select a flight from the list.</div>`;
        } else {
          headingEl.textContent = `Flight ${selectedFlight.flightNumber} (${selectedFlight.departureCode} → ${selectedFlight.destinationCode})`;
          subEl.textContent = `${selectedFlight.departureDate} at ${selectedFlight.departureTime} · ${selectedFlight.aircraft} · Gate ${selectedFlight.gate}`;
          badgeEl.innerHTML = `<span class="badge ${store.getStatusBadgeClass(selectedFlight.status)}"><span class="badge-dot"></span>${esc(selectedFlight.status)}</span>`;

          const assignedMembers = selectedFlight.assignedStaffIds
            .map((id) => staffById[id])
            .filter(Boolean);

          const chipsHtml =
            assignedMembers.length > 0
              ? `<div class="assigned-crew-chips">
                  ${assignedMembers
                    .map(
                      (m) => `
                      <div class="crew-chip">
                        <div>
                          <span class="cell-strong">${esc(m.name)}</span>
                          <span class="cell-sub" style="display: inline; margin-left: 4px;">(${esc(m.role)})</span>
                        </div>
                        <button
                          class="crew-chip-remove"
                          type="button"
                          title="Remove from flight"
                          data-remove-staff-id="${esc(m.id)}"
                          aria-label="Remove ${esc(m.name)} from flight"
                        >
                          &times;
                        </button>
                      </div>
                    `
                    )
                    .join("")}
                </div>`
              : `<p style="margin: 0; color: var(--warning-700); font-weight: 600;">No staff assigned to this flight yet.</p>`;

          detailsBody.innerHTML = `
            <div style="font-size: 12.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--grey-500); margin-bottom: 10px;">
              Assigned Staff (${assignedMembers.length})
            </div>
            ${chipsHtml}
          `;

          detailsBody.querySelectorAll(".crew-chip-remove").forEach((btn) => {
            btn.addEventListener("click", () => {
              const staffId = btn.dataset.removeStaffId;
              const member = staffById[staffId];
              const res = store.unassignStaffFromFlight(selectedFlight.id, staffId);
              if (res.ok) {
                lastConfirmation = "";
                ASCS.Toast.show(
                  `Removed ${member ? member.name : staffId} from Flight ${selectedFlight.flightNumber}.`,
                  "info"
                );
                updateWorkspace();
              }
            });
          });
        }

        // 3. Render Staff Selection List
        const query = staffSearch.trim().toLowerCase();
        const filteredStaff = currentStaff.filter((member) => {
          const matchesRole = staffRoleFilter === "All" || member.role === staffRoleFilter;
          const matchesQuery =
            !query ||
            member.name.toLowerCase().includes(query) ||
            member.id.toLowerCase().includes(query);
          return matchesRole && matchesQuery;
        });

        const staffListEl = container.querySelector("#assign-staff-list");
        if (filteredStaff.length === 0) {
          staffListEl.innerHTML = `<div class="empty-state">No staff match the current filter.</div>`;
        } else {
          staffListEl.innerHTML = filteredStaff
            .map((member) => {
              const isAlreadyAssigned =
                selectedFlight && selectedFlight.assignedStaffIds.includes(member.id);
              const isSelected = selectedStaffId === member.id;
              return `
                <div
                  class="selectable-card ${isSelected ? "selected" : ""}"
                  data-staff-id="${esc(member.id)}"
                  role="button"
                  tabindex="0"
                >
                  <div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span class="cell-mono">${esc(member.id)}</span>
                      <span class="cell-strong">${esc(member.name)}</span>
                    </div>
                    <span class="cell-sub">${esc(member.role)} · ${esc(member.department)}</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    ${
                      isAlreadyAssigned
                        ? `<span class="badge badge-navy">Assigned</span>`
                        : ""
                    }
                    <span class="badge ${store.getStatusBadgeClass(member.status)}">
                      <span class="badge-dot"></span>${esc(member.status)}
                    </span>
                  </div>
                </div>
              `;
            })
            .join("");

          staffListEl.querySelectorAll(".selectable-card").forEach((card) => {
            const selectStaff = () => {
              selectedStaffId = card.dataset.staffId;
              updateWorkspace();
            };
            card.addEventListener("click", selectStaff);
            card.addEventListener("keydown", (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selectStaff();
              }
            });
          });
        }

        // 4. Update Assign Button State
        const assignBtn = container.querySelector("#confirm-assign-btn");
        const selectedStaff = currentStaff.find((s) => s.id === selectedStaffId) || null;
        const alreadyAssigned = Boolean(
          selectedFlight &&
            selectedStaff &&
            selectedFlight.assignedStaffIds.includes(selectedStaff.id)
        );
        assignBtn.disabled = !(selectedFlight && selectedStaff) || alreadyAssigned;
        if (!selectedStaff) {
          assignBtn.textContent = "Assign to Flight";
        } else if (alreadyAssigned) {
          assignBtn.textContent = "Already Assigned";
        } else {
          assignBtn.textContent = `Assign ${getShortStaffName(selectedStaff.name)} to ${selectedFlight.flightNumber}`;
        }
      };

      container.querySelector("#assign-staff-search").addEventListener("input", (e) => {
        staffSearch = e.target.value;
        updateWorkspace();
      });

      container.querySelector("#assign-role-filter").addEventListener("change", (e) => {
        staffRoleFilter = e.target.value;
        updateWorkspace();
      });

      container.querySelector("#confirm-assign-btn").addEventListener("click", () => {
        if (!selectedFlightId || !selectedStaffId) return;
        const result = store.assignStaffToFlight(selectedFlightId, selectedStaffId);
        if (!result.ok) {
          ASCS.Toast.show(result.error, "warning");
          return;
        }

        lastConfirmation = `Assignment confirmed: ${result.staff.name} (${result.staff.role}) is now assigned to Flight ${result.flight.flightNumber}.`;
        ASCS.Toast.show(lastConfirmation, "success");
        app.refreshAlertBadges();
        updateWorkspace();
      });

      updateWorkspace();
    }
  };
})(window);

/**
 * Local storage persistence service and shared data operations.
 * Designed as an isolated data layer so API/database integration can replace it later.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});
  const STORAGE_KEY = "skyops_airline_coordination_demo_v1";

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function formatCurrentTimestamp() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return (
      now.getFullYear() +
      "-" +
      pad(now.getMonth() + 1) +
      "-" +
      pad(now.getDate()) +
      " " +
      pad(now.getHours()) +
      ":" +
      pad(now.getMinutes())
    );
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          Array.isArray(parsed.staff) &&
          Array.isArray(parsed.flights) &&
          Array.isArray(parsed.shifts) &&
          Array.isArray(parsed.alerts)
        ) {
          return parsed;
        }
      }
    } catch (err) {
      // Fallback safely to initial demo dataset if localStorage is unavailable
    }
    const fresh = clone(ASCS.DEMO_DATA);
    saveState(fresh);
    return fresh;
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors in restricted browser environments
    }
  }

  const StorageService = {
    getState() {
      return loadState();
    },

    resetDemoData() {
      const fresh = clone(ASCS.DEMO_DATA);
      saveState(fresh);
      return fresh;
    },

    getStaff() {
      return loadState().staff;
    },

    getStaffById(staffId) {
      return loadState().staff.find((s) => s.id === staffId) || null;
    },

    addStaff(member) {
      const state = loadState();
      const exists = state.staff.some(
        (s) => s.id.toLowerCase() === member.id.trim().toLowerCase()
      );
      if (exists) {
        return { ok: false, error: "A staff member with this Staff ID already exists." };
      }

      const newStaff = {
        id: member.id.trim().toUpperCase(),
        name: member.name.trim(),
        role: member.role,
        department: member.department.trim(),
        status: member.status,
        email: member.email.trim(),
        phone: member.phone.trim()
      };

      state.staff.unshift(newStaff);
      saveState(state);
      return { ok: true, data: newStaff };
    },

    updateStaff(staffId, updates) {
      const state = loadState();
      const idx = state.staff.findIndex((s) => s.id === staffId);
      if (idx === -1) {
        return { ok: false, error: "Staff record not found." };
      }

      state.staff[idx] = {
        ...state.staff[idx],
        name: updates.name.trim(),
        role: updates.role,
        department: updates.department.trim(),
        status: updates.status,
        email: updates.email.trim(),
        phone: updates.phone.trim()
      };

      // Keep shift display names synchronized if staff member appears in shifts
      state.shifts = state.shifts.map((shift) =>
        shift.staffId === staffId
          ? { ...shift, staffName: state.staff[idx].name, role: state.staff[idx].role }
          : shift
      );

      saveState(state);
      return { ok: true, data: state.staff[idx] };
    },

    getFlights() {
      return loadState().flights;
    },

    getFlightById(flightId) {
      return loadState().flights.find((f) => f.id === flightId) || null;
    },

    assignStaffToFlight(flightId, staffId) {
      const state = loadState();
      const flight = state.flights.find((f) => f.id === flightId);
      const staff = state.staff.find((s) => s.id === staffId);

      if (!flight || !staff) {
        return { ok: false, error: "Please select both a valid flight and staff member." };
      }

      if (flight.assignedStaffIds.includes(staffId)) {
        return {
          ok: false,
          error: `${staff.name} is already assigned to flight ${flight.flightNumber}.`
        };
      }

      flight.assignedStaffIds.push(staffId);

      // Record confirmation in Coordination Alerts so operators can trace the assignment
      state.alerts.unshift({
        id: "ALT-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
        type: "Staff assignment confirmed",
        message: `${staff.name} (${staff.role}) assigned to Flight ${flight.flightNumber} (${flight.departureCode} → ${flight.destinationCode}).`,
        timestamp: formatCurrentTimestamp(),
        read: false
      });

      saveState(state);
      return { ok: true, flight, staff };
    },

    unassignStaffFromFlight(flightId, staffId) {
      const state = loadState();
      const flight = state.flights.find((f) => f.id === flightId);
      if (!flight) return { ok: false, error: "Flight not found." };

      flight.assignedStaffIds = flight.assignedStaffIds.filter((id) => id !== staffId);
      saveState(state);
      return { ok: true, flight };
    },

    getShifts() {
      return loadState().shifts;
    },

    getAlerts() {
      return loadState().alerts;
    },

    getUnreadAlertCount() {
      return loadState().alerts.filter((a) => !a.read).length;
    },

    markAlertAsRead(alertId) {
      const state = loadState();
      const alert = state.alerts.find((a) => a.id === alertId);
      if (!alert) return false;
      alert.read = true;
      saveState(state);
      return true;
    },

    markAllAlertsAsRead() {
      const state = loadState();
      state.alerts.forEach((a) => {
        a.read = true;
      });
      saveState(state);
    },

    suggestNextStaffId(role) {
      const prefixMap = {
        "Admin Coordinator": "ASC",
        "Pilot": "PLT",
        "Cabin Crew": "CBN",
        "Ground Staff": "GND",
        "Maintenance Staff": "MNT"
      };
      const prefix = prefixMap[role] || "STF";
      const staff = loadState().staff;
      let maxNum = 100;
      staff.forEach((member) => {
        const parts = member.id.split("-");
        if (parts[0] === prefix && parts[1]) {
          const parsed = parseInt(parts[1], 10);
          if (!Number.isNaN(parsed) && parsed > maxNum) {
            maxNum = parsed;
          }
        }
      });
      return `${prefix}-${maxNum + 1}`;
    },

    escapeHtml(value) {
      return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },

    getStatusBadgeClass(status) {
      switch (status) {
        case "Available":
        case "Completed":
        case "Staff assignment confirmed":
        case "Active":
          return "badge-success";
        case "On Duty":
        case "Boarding":
        case "Scheduled":
        case "Upcoming":
          return "badge-info";
        case "Delayed":
        case "Flight assignment pending":
        case "Flight timing update":
        case "Staff availability notice":
          return "badge-warning";
        case "Off Duty":
          return "badge-neutral";
        default:
          return "badge-neutral";
      }
    }
  };

  ASCS.StorageService = StorageService;
})(window);

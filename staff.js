/**
 * Staff Management module — search, role filtering, add staff, and edit staff.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});
  ASCS.Pages = ASCS.Pages || {};

  let searchTerm = "";
  let roleFilter = "All";

  function openStaffModal({ mode, staffMember, onSaved }) {
    const store = ASCS.StorageService;
    const esc = store.escapeHtml;
    const isEdit = mode === "edit" && staffMember;
    const initialRole = isEdit ? staffMember.role : "Pilot";
    const initialId = isEdit ? staffMember.id : store.suggestNextStaffId(initialRole);
    const initialDept = isEdit
      ? staffMember.department
      : ASCS.DEPARTMENTS_BY_ROLE[initialRole] || "";

    const roleOptions = ASCS.ROLES.map(
      (role) =>
        `<option value="${esc(role)}" ${role === initialRole ? "selected" : ""}>${esc(role)}</option>`
    ).join("");

    const statusOptions = ASCS.STAFF_STATUSES.map(
      (status) =>
        `<option value="${esc(status)}" ${
          isEdit && staffMember.status === status ? "selected" : ""
        }>${esc(status)}</option>`
    ).join("");

    ASCS.Modal.open({
      title: isEdit ? `Edit Staff — ${staffMember.name}` : "Add New Staff Member",
      subtitle: isEdit
        ? "Update staff role, department, availability status, or demo contact details."
        : "Register a new pilot, cabin crew, ground, maintenance, or admin coordinator record.",
      bodyHtml: `
        <form id="staff-modal-form" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label" for="staff-id-input">Staff ID</label>
              <input
                class="form-control"
                id="staff-id-input"
                type="text"
                value="${esc(initialId)}"
                ${isEdit ? "readonly style='background: var(--grey-100);'" : ""}
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="staff-name-input">Full Name</label>
              <input
                class="form-control"
                id="staff-name-input"
                type="text"
                placeholder="e.g. Capt. Arjun Rao"
                value="${isEdit ? esc(staffMember.name) : ""}"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="staff-role-input">Role</label>
              <select class="form-select" id="staff-role-input">
                ${roleOptions}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="staff-dept-input">Department</label>
              <input
                class="form-control"
                id="staff-dept-input"
                type="text"
                value="${esc(initialDept)}"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="staff-status-input">Availability Status</label>
              <select class="form-select" id="staff-status-input">
                ${statusOptions}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="staff-phone-input">Contact Phone (Demo)</label>
              <input
                class="form-control"
                id="staff-phone-input"
                type="text"
                placeholder="+91 98450 00000"
                value="${isEdit ? esc(staffMember.phone) : ""}"
                required
              />
            </div>

            <div class="form-group full">
              <label class="form-label" for="staff-email-input">Contact Email (Demo)</label>
              <input
                class="form-control"
                id="staff-email-input"
                type="email"
                placeholder="name@skyops.demo"
                value="${isEdit ? esc(staffMember.email) : ""}"
                required
              />
            </div>
          </div>

          <div class="form-error hidden" id="staff-form-error"></div>

          <div class="form-actions">
            <button class="btn btn-secondary" id="staff-cancel-btn" type="button">Cancel</button>
            <button class="btn btn-primary" type="submit">
              ${isEdit ? "Save Changes" : "Add Staff Member"}
            </button>
          </div>
        </form>
      `
    });

    const form = document.getElementById("staff-modal-form");
    const roleSelect = document.getElementById("staff-role-input");
    const idInput = document.getElementById("staff-id-input");
    const deptInput = document.getElementById("staff-dept-input");
    const errorEl = document.getElementById("staff-form-error");

    if (!isEdit) {
      roleSelect.addEventListener("change", () => {
        const chosenRole = roleSelect.value;
        deptInput.value = ASCS.DEPARTMENTS_BY_ROLE[chosenRole] || "";
        idInput.value = store.suggestNextStaffId(chosenRole);
      });
    } else {
      roleSelect.addEventListener("change", () => {
        const chosenRole = roleSelect.value;
        deptInput.value = ASCS.DEPARTMENTS_BY_ROLE[chosenRole] || deptInput.value;
      });
    }

    document.getElementById("staff-cancel-btn").addEventListener("click", () => {
      ASCS.Modal.close();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = {
        id: idInput.value.trim(),
        name: document.getElementById("staff-name-input").value.trim(),
        role: roleSelect.value,
        department: deptInput.value.trim(),
        status: document.getElementById("staff-status-input").value,
        phone: document.getElementById("staff-phone-input").value.trim(),
        email: document.getElementById("staff-email-input").value.trim()
      };

      if (!payload.id || !payload.name || !payload.department || !payload.phone || !payload.email) {
        errorEl.textContent = "Please complete all required staff fields.";
        errorEl.classList.remove("hidden");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        errorEl.textContent = "Please enter a valid demo email address.";
        errorEl.classList.remove("hidden");
        return;
      }

      const result = isEdit
        ? store.updateStaff(staffMember.id, payload)
        : store.addStaff(payload);

      if (!result.ok) {
        errorEl.textContent = result.error;
        errorEl.classList.remove("hidden");
        return;
      }

      ASCS.Modal.close();
      ASCS.Toast.show(
        isEdit
          ? `Updated profile for ${result.data.name}.`
          : `Added ${result.data.name} (${result.data.role}).`,
        "success"
      );
      onSaved();
    });
  }

  ASCS.Pages.staff = {
    title: "Staff Management",
    subtitle: "Manage pilots, cabin crew, ground staff, maintenance, and admin coordinators",

    render(container) {
      const store = ASCS.StorageService;
      const esc = store.escapeHtml;

      const roleFilterOptions = ["All", ...ASCS.ROLES]
        .map(
          (role) =>
            `<option value="${esc(role)}" ${role === roleFilter ? "selected" : ""}>${
              role === "All" ? "All Roles" : esc(role)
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
                id="staff-search-input"
                type="text"
                placeholder="Search by staff name or ID..."
                value="${esc(searchTerm)}"
              />
            </div>

            <select class="form-select filter-select" id="staff-role-filter" aria-label="Filter staff by role">
              ${roleFilterOptions}
            </select>
          </div>

          <button class="btn btn-primary" id="add-staff-btn" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Staff
          </button>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Staff Directory</h2>
              <p class="card-subtitle" id="staff-count-meta">Showing 0 staff members</p>
            </div>
          </div>
          <div class="card-body-flush table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Staff ID</th>
                  <th>Staff Name</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Availability Status</th>
                  <th>Contact Info (Demo)</th>
                  <th style="text-align: right;">Actions</th>
                </tr>
              </thead>
              <tbody id="staff-table-body"></tbody>
            </table>
          </div>
        </div>
      `;

      const renderTable = () => {
        const allStaff = store.getStaff();
        const query = searchTerm.trim().toLowerCase();

        const filtered = allStaff.filter((member) => {
          const matchesRole = roleFilter === "All" || member.role === roleFilter;
          const matchesQuery =
            !query ||
            member.name.toLowerCase().includes(query) ||
            member.id.toLowerCase().includes(query);
          return matchesRole && matchesQuery;
        });

        const countMeta = container.querySelector("#staff-count-meta");
        countMeta.textContent = `Showing ${filtered.length} of ${allStaff.length} staff members`;

        const tbody = container.querySelector("#staff-table-body");
        if (filtered.length === 0) {
          tbody.innerHTML = `
            <tr>
              <td colspan="7">
                <div class="empty-state">
                  <p class="empty-state-title">No matching staff found</p>
                  <span>Try clearing the search query or switching the role filter.</span>
                </div>
              </td>
            </tr>
          `;
          return;
        }

        tbody.innerHTML = filtered
          .map(
            (member) => `
            <tr>
              <td class="cell-mono">${esc(member.id)}</td>
              <td class="cell-strong">${esc(member.name)}</td>
              <td><span class="badge badge-navy">${esc(member.role)}</span></td>
              <td>${esc(member.department)}</td>
              <td>
                <span class="badge ${store.getStatusBadgeClass(member.status)}">
                  <span class="badge-dot"></span>${esc(member.status)}
                </span>
              </td>
              <td>
                <span>${esc(member.email)}</span>
                <span class="cell-sub">${esc(member.phone)}</span>
              </td>
              <td style="text-align: right;">
                <button
                  class="btn btn-secondary btn-sm edit-staff-btn"
                  data-staff-id="${esc(member.id)}"
                  type="button"
                >
                  Edit
                </button>
              </td>
            </tr>
          `
          )
          .join("");

        tbody.querySelectorAll(".edit-staff-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const member = store.getStaffById(btn.dataset.staffId);
            if (!member) return;
            openStaffModal({
              mode: "edit",
              staffMember: member,
              onSaved: renderTable
            });
          });
        });
      };

      container.querySelector("#staff-search-input").addEventListener("input", (e) => {
        searchTerm = e.target.value;
        renderTable();
      });

      container.querySelector("#staff-role-filter").addEventListener("change", (e) => {
        roleFilter = e.target.value;
        renderTable();
      });

      container.querySelector("#add-staff-btn").addEventListener("click", () => {
        openStaffModal({
          mode: "add",
          staffMember: null,
          onSaved: renderTable
        });
      });

      renderTable();
    }
  };
})(window);

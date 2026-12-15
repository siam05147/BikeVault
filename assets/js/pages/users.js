/* ==========================================================================
   BikeVault Users & Role Management Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const tbody = document.getElementById("users-tbody");
  const tabs = document.querySelectorAll("[data-user-role]");
  const searchInput = document.getElementById("users-search-input");
  const openBtn = document.getElementById("btn-open-add-user");
  const form = document.getElementById("form-add-user");

  const PROVISIONED_KEY = "bikevault_provisioned_users";

  function loadProvisionedUsers() {
    try {
      const raw = localStorage.getItem(PROVISIONED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function saveProvisionedUsers(list) {
    try {
      localStorage.setItem(PROVISIONED_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  const usersList = window.BV_DATA.users.map((u) => ({ ...u }));
  loadProvisionedUsers().forEach((pu) => {
    if (!usersList.some((u) => u.id === pu.id || u.email.toLowerCase() === pu.email.toLowerCase())) {
      usersList.unshift(pu);
    }
  });
  if (window.BV_AUTH) {
    const registered = window.BV_AUTH.getAccounts().filter((a) => !a.isDemo);
    registered.forEach((acc) => {
      if (!usersList.some((u) => u.id === acc.id || u.email.toLowerCase() === acc.email.toLowerCase())) {
        let normalizedRole = "Student Rider";
        if (acc.role === "admin") normalizedRole = "Garage Admin";
        else if (acc.role === "attendant") normalizedRole = "Gate Attendant";
        else if (acc.roleLabel === "Faculty Rider") normalizedRole = "Faculty Rider";

        usersList.unshift({
          id: acc.id,
          name: acc.name,
          email: acc.email,
          role: normalizedRole,
          department: acc.department || "DIU Campus",
          vehiclesCount: 0,
          status: "Active",
          lastLogin: "Registered"
        });
      }
    });
  }
  let roleFilter = "all";

  function renderUsers() {
    const allVehicles = window.BV_STATE.getVehicles();
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const filtered = usersList.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (q && !`${u.id} ${u.name} ${u.email} ${u.department}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--gray-500);">No users match this filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((u) => {
        const count = allVehicles.filter((v) => v.ownerId === u.id).length;
        return `
      <tr>
        <td class="mono fw-600 text-navy">${window.BV_UI.escapeHtml(u.id)}</td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(u.name)}</span>
          <span class="cell-secondary">${window.BV_UI.escapeHtml(u.email)}</span>
        </td>
        <td><span class="badge badge-navy">${window.BV_UI.escapeHtml(u.role)}</span></td>
        <td>${window.BV_UI.escapeHtml(u.department)}</td>
        <td class="mono">${count || u.vehiclesCount}</td>
        <td>${window.BV_UI.statusBadge(u.status)}</td>
        <td class="fs-xs text-muted">${window.BV_UI.escapeHtml(u.lastLogin)}</td>
      </tr>`;
      })
      .join("");
  }

  tabs.forEach((t) => {
    t.addEventListener("click", () => {
      tabs.forEach((b) => b.classList.remove("active"));
      t.classList.add("active");
      roleFilter = t.getAttribute("data-user-role");
      renderUsers();
    });
  });

  if (searchInput) {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q");
    if (initialQ) searchInput.value = initialQ;
    searchInput.addEventListener("input", renderUsers);
  }
  if (openBtn) openBtn.addEventListener("click", () => window.BV_UI.openModal("modal-add-user"));

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("u-name").value.trim();
      const id = document.getElementById("u-id").value.trim();
      const role = document.getElementById("u-role").value;
      const department = document.getElementById("u-dept").value.trim();
      const email = document.getElementById("u-email").value.trim();
      if (!name || !id || !department || !email) return;
      if (name.length > 80 || id.length > 32 || department.length > 80 || email.length > 120) {
        window.BV_UI.showToast("Invalid Input", "One or more account fields exceed maximum length.", "warning");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        window.BV_UI.showToast("Invalid Email", "Please enter a valid email address.", "warning");
        return;
      }

      const exists = usersList.some(
        (u) => u.id.toLowerCase() === id.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
      );
      if (exists) {
        window.BV_UI.showToast(
          "Duplicate Account",
          `A user with ID "${id}" or email "${email}" already exists.`,
          "warning"
        );
        return;
      }

      const newUser = {
        id,
        name,
        email,
        role,
        department,
        vehiclesCount: 0,
        status: "Active",
        lastLogin: "Provisioned (Local Demo)"
      };
      usersList.unshift(newUser);
      const provisioned = loadProvisionedUsers();
      provisioned.unshift(newUser);
      saveProvisionedUsers(provisioned);
      window.BV_UI.closeModal("modal-add-user");
      form.reset();
      renderUsers();
      window.BV_UI.showToast("Account Provisioned", `${name} added as ${role}.`, "success");
    });
  }

  renderUsers();
});

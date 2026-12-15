/* ==========================================================================
   BikeVault App Shell Layout (Sidebar + Top Navigation Bar + Search + Alerts)
   ========================================================================== */

(function () {
  const ICONS = {
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="11" r="2.5"/></svg>`,
    dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>`,
    qr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h7M20 20v-1"/></svg>`,
    map: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
    bike: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h3"/></svg>`,
    logs: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    gate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
  };

  function getNavSections(roleKey) {
    const pendingCount = window.BV_STATE.getVehicles().filter((v) => v.status === "Pending").length;
    const openIncCount = window.BV_STATE.getIncidents().filter((i) => i.status !== "Resolved").length;
    const activeLogsCount = window.BV_STATE.getParkingLogs().filter((l) => l.status === "Overstay").length;

    const map = {
      admin: [
        {
          title: "Overview",
          items: [
            { id: "admin-dashboard", label: "Admin Dashboard", href: "admin-dashboard.html", icon: "dashboard" },
            { id: "garage-zones", label: "Garage Zones & Map", href: "garage-zones.html", icon: "map" }
          ]
        },
        {
          title: "Operations",
          items: [
            { id: "vehicles", label: "Vehicles & Approvals", href: "vehicles.html", icon: "bike", badge: pendingCount > 0 ? String(pendingCount) : "", badgeClass: "" },
            { id: "parking-logs", label: "Parking Logs", href: "parking-logs.html", icon: "logs" },
            { id: "incidents", label: "Incidents & Overstays", href: "incidents.html", icon: "alert", badge: openIncCount > 0 ? String(openIncCount) : "", badgeClass: "warn" }
          ]
        },
        {
          title: "Administration",
          items: [
            { id: "reports", label: "Analytics & PDF Reports", href: "reports.html", icon: "chart" },
            { id: "users", label: "Users & Roles", href: "users.html", icon: "users" }
          ]
        }
      ],
      student: [
        {
          title: "Rider Portal",
          items: [
            { id: "student-dashboard", label: "My Pass & Dashboard", href: "student-dashboard.html", icon: "qr" },
            { id: "vehicles", label: "My Vehicles", href: "vehicles.html", icon: "bike" },
            { id: "garage-zones", label: "Live Garage Map", href: "garage-zones.html", icon: "map" },
            { id: "parking-logs", label: "My Parking History", href: "parking-logs.html", icon: "logs" },
            { id: "incidents", label: "Lost Pass & Alerts", href: "incidents.html", icon: "alert" }
          ]
        }
      ],
      attendant: [
        {
          title: "Gate Operations",
          items: [
            { id: "attendant-dashboard", label: "Gate Check-In / Out", href: "attendant-dashboard.html", icon: "gate" },
            { id: "garage-zones", label: "Live Garage Slots", href: "garage-zones.html", icon: "map" },
            { id: "parking-logs", label: "Active & Overstay Logs", href: "parking-logs.html", icon: "logs", badge: activeLogsCount > 0 ? String(activeLogsCount) : "", badgeClass: "warn" },
            { id: "vehicles", label: "Approved Vehicles", href: "vehicles.html", icon: "bike" },
            { id: "incidents", label: "Security Incidents", href: "incidents.html", icon: "alert" }
          ]
        }
      ]
    };

    return map[roleKey] || map.admin;
  }

  function getZoneTotals() {
    if (window.BV_STATE && window.BV_STATE.getOverallSlotStats) {
      return window.BV_STATE.getOverallSlotStats();
    }
    const zones = window.BV_DATA.zones || [];
    const total = zones.reduce((sum, z) => sum + z.totalSlots, 0);
    return { total, occupied: 0, available: total };
  }

  function renderNotificationsMarkup(filterMode = "all") {
    const list = window.BV_STATE.getNotifications();
    const unreadCount = list.filter((n) => n.unread).length;
    const visible = filterMode === "unread" ? list.filter((n) => n.unread) : list;

    const itemsHtml = visible.length
      ? visible
          .map(
            (n) => `
          <div class="notif-item-row ${n.unread ? "unread" : ""}" style="align-items:flex-start;">
            <span class="notif-unread-dot ${n.unread ? "" : "read"}" aria-hidden="true"></span>
            <button type="button" data-notif-id="${window.BV_UI.escapeHtml(n.id)}" data-notif-href="${window.BV_UI.escapeHtml(window.BV_UI.sanitizeRelativeHref(n.href))}" style="flex:1;min-width:0;border:none;background:transparent;padding:0;text-align:left;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;">
                <strong style="font-size:0.8rem;color:var(--gray-900);">${window.BV_UI.escapeHtml(n.title)}</strong>
                <span style="font-size:0.6875rem;color:var(--gray-400);flex-shrink:0;">${window.BV_UI.escapeHtml(n.time)}</span>
              </div>
              <span style="font-size:0.75rem;color:var(--gray-500);display:block;margin-top:2px;">${window.BV_UI.escapeHtml(n.desc)}</span>
            </button>
            <button type="button" data-notif-dismiss="${window.BV_UI.escapeHtml(n.id)}" aria-label="Dismiss notification" title="Dismiss" style="border:none;background:transparent;color:var(--gray-400);font-size:1rem;line-height:1;padding:0 3px;">&times;</button>
          </div>`
          )
          .join("")
      : `<div style="padding:18px 10px;text-align:center;font-size:0.8rem;color:var(--gray-500);">You are all caught up.</div>`;

    return { unreadCount, itemsHtml };
  }

  function buildSearchResults(rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return "";

    const vehicles = window.BV_STATE.getVehicles()
      .filter((v) => `${v.passId} ${v.ownerName} ${v.ownerId} ${v.brand} ${v.model} ${v.identifier}`.toLowerCase().includes(q))
      .slice(0, 3);

    const logs = window.BV_STATE.getParkingLogs()
      .filter((l) => `${l.id} ${l.passId} ${l.riderName} ${l.vehicle} ${l.slot} ${l.zone}`.toLowerCase().includes(q))
      .slice(0, 3);

    const zones = window.BV_STATE.getZoneStats()
      .filter((z) => `${z.code} ${z.name} ${z.vehicleType} ${z.location}`.toLowerCase().includes(q))
      .slice(0, 2);

    const roleKey = window.BV_STATE.getRole();
    const canViewUsers = !window.BV_AUTH || window.BV_AUTH.canAccessPage(roleKey, "users");
    const users = canViewUsers
      ? window.BV_DATA.users
          .filter((u) => `${u.id} ${u.name} ${u.role} ${u.email}`.toLowerCase().includes(q))
          .slice(0, 2)
      : [];

    const sections = [];

    if (vehicles.length) {
      sections.push(`
        <div class="search-group-title">Vehicles &amp; Passes</div>
        ${vehicles
          .map(
            (v) => `
          <a href="vehicles.html?q=${encodeURIComponent(v.passId)}" class="search-result-item">
            <div>
              <div class="fw-600 fs-sm">${window.BV_UI.escapeHtml(v.brand)} ${window.BV_UI.escapeHtml(v.model)}</div>
              <div class="fs-xs text-muted">${window.BV_UI.escapeHtml(v.ownerName)} &bull; <span class="mono">${window.BV_UI.escapeHtml(v.identifier)}</span></div>
            </div>
            <span class="badge badge-navy mono">${window.BV_UI.escapeHtml(v.passId)}</span>
          </a>`
          )
          .join("")}
      `);
    }

    if (logs.length) {
      sections.push(`
        <div class="search-group-title">Parking Logs</div>
        ${logs
          .map(
            (l) => `
          <a href="parking-logs.html?q=${encodeURIComponent(l.slot)}" class="search-result-item">
            <div>
              <div class="fw-600 fs-sm">${window.BV_UI.escapeHtml(l.riderName)} (${window.BV_UI.escapeHtml(l.slot)})</div>
              <div class="fs-xs text-muted">${window.BV_UI.escapeHtml(l.vehicle)} &bull; ${window.BV_UI.escapeHtml(l.checkIn)}</div>
            </div>
            ${window.BV_UI.statusBadge(l.status)}
          </a>`
          )
          .join("")}
      `);
    }

    if (zones.length) {
      sections.push(`
        <div class="search-group-title">Garage Zones</div>
        ${zones
          .map(
            (z) => `
          <a href="garage-zones.html" class="search-result-item">
            <div>
              <div class="fw-600 fs-sm">${window.BV_UI.escapeHtml(z.code)}: ${window.BV_UI.escapeHtml(z.name)}</div>
              <div class="fs-xs text-muted">${window.BV_UI.escapeHtml(z.location)}</div>
            </div>
            <span class="badge badge-success">${z.available} Open</span>
          </a>`
          )
          .join("")}
      `);
    }

    if (users.length) {
      sections.push(`
        <div class="search-group-title">Users</div>
        ${users
          .map(
            (u) => `
          <a href="users.html?q=${encodeURIComponent(u.id)}" class="search-result-item">
            <div>
              <div class="fw-600 fs-sm">${window.BV_UI.escapeHtml(u.name)}</div>
              <div class="fs-xs text-muted mono">${window.BV_UI.escapeHtml(u.id)}</div>
            </div>
            <span class="badge badge-neutral">${window.BV_UI.escapeHtml(u.role)}</span>
          </a>`
          )
          .join("")}
      `);
    }

    if (!sections.length) {
      return `<div style="padding:18px 12px;text-align:center;font-size:0.82rem;color:var(--gray-500);">No matching records for "${window.BV_UI.escapeHtml(rawQuery)}".</div>`;
    }

    return sections.join("");
  }

  function renderAppShell() {
    if (window.BV_AUTH && !window.BV_AUTH.enforcePageGuard()) return;

    const shell = document.getElementById("app-shell");
    if (!shell) return;

    if (window.BV_STATE.getSidebarCollapsed()) {
      document.body.classList.add("sidebar-collapsed");
    }

    const currentPage = document.body.dataset.page || "admin-dashboard";
    const pageTitle = document.body.dataset.title || "Dashboard";
    const breadcrumb = document.body.dataset.breadcrumb || "BikeVault";
    const roleConfig = window.BV_STATE.getRoleConfig();
    const roleKey = roleConfig.key;
    const navSections = getNavSections(roleKey);
    const zoneTotals = getZoneTotals();
    const notifData = renderNotificationsMarkup("all");

    const navHtml = navSections
      .map(
        (sec) => `
        <div>
          <div class="nav-section-title">${sec.title}</div>
          <div class="nav-list">
            ${sec.items
              .map(
                (item) => `
              <a href="${item.href}" class="nav-item ${currentPage === item.id ? "active" : ""}" title="${item.label}">
                ${ICONS[item.icon] || ICONS.dashboard}
                <span class="nav-label">${item.label}</span>
                ${item.badge ? `<span class="nav-badge ${item.badgeClass || ""}">${item.badge}</span>` : ""}
              </a>`
              )
              .join("")}
          </div>
        </div>`
      )
      .join("");

    const sidebarEl = document.createElement("aside");
    sidebarEl.className = "sidebar";
    sidebarEl.setAttribute("aria-label", "Primary navigation");
    sidebarEl.innerHTML = `
      <div class="sidebar-brand">
        <a href="${roleConfig.home}" class="brand-link">
          <div class="brand-mark">${ICONS.shield}</div>
          <div class="brand-text">
            <span class="brand-name">BikeVault</span>
            <span class="brand-sub">DIU Garage OS</span>
          </div>
        </a>
        <button type="button" class="sidebar-collapse-btn" id="bv-collapse-sidebar" aria-label="Collapse sidebar" title="Collapse sidebar">
          ${ICONS.chevronLeft}
        </button>
      </div>
      <nav class="sidebar-nav">
        ${navHtml}
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-campus-pill">
          <span class="live-dot" aria-hidden="true"></span>
          <div class="sidebar-campus-meta">
            <strong>DIU Smart Campus</strong>
            <span>${zoneTotals.occupied} / ${zoneTotals.total} Slots Occupied</span>
          </div>
        </div>
      </div>
    `;

    const backdropEl = document.createElement("div");
    backdropEl.className = "sidebar-backdrop";
    backdropEl.id = "bv-sidebar-backdrop";

    const mainContent = shell.querySelector(".main-wrapper");
    const topbarEl = document.createElement("header");
    topbarEl.className = "topbar";
    topbarEl.innerHTML = `
      <div class="topbar-left">
        <button type="button" class="mobile-menu-btn" id="bv-mobile-menu-btn" aria-label="Open menu" aria-expanded="false">
          ${ICONS.menu}
        </button>
        <button type="button" class="desktop-expand-btn" id="bv-expand-sidebar" aria-label="Expand sidebar" title="Expand sidebar">
          ${ICONS.menu}
        </button>
        <div class="topbar-title-group">
          <div class="topbar-breadcrumb">${window.BV_UI.escapeHtml(breadcrumb)} &bull; ${window.BV_UI.escapeHtml(roleConfig.label)}</div>
          <div class="topbar-page-title">${window.BV_UI.escapeHtml(pageTitle)}</div>
        </div>
      </div>

      <div class="topbar-right">
        <div class="topbar-search">
          ${ICONS.search}
          <input type="search" id="bv-global-search" placeholder="Search plate, pass ID, rider..." aria-label="Global search" autocomplete="off" maxlength="100" />
          <div class="search-results-panel" id="bv-search-results" role="region" aria-label="Search results"></div>
        </div>

        <button type="button" class="icon-btn mobile-search-btn" id="bv-mobile-search-btn" aria-label="Toggle search">
          ${ICONS.search}
        </button>

        <div class="user-menu-wrap">
          <button type="button" class="icon-btn" id="bv-notif-btn" aria-label="Notifications" aria-expanded="false">
            ${ICONS.bell}
            <span class="notif-dot" id="bv-notif-dot" style="${notifData.unreadCount ? "" : "display:none;"}"></span>
          </button>
          <div class="dropdown-panel" id="bv-notif-dropdown">
            <div class="dropdown-header" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div style="display:flex;align-items:center;gap:6px;">
                <strong style="font-size:0.84rem;color:var(--gray-900);">Notifications</strong>
                <span class="badge badge-navy" id="bv-notif-count-badge">${notifData.unreadCount} Unread</span>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" id="bv-notif-mark-all" style="height:26px;padding:0 8px;font-size:0.72rem;">Mark all read</button>
            </div>
            <div style="display:flex;gap:4px;padding:0 4px 6px;" id="bv-notif-filters">
              <button type="button" class="tab-btn active" data-notif-filter="all" style="padding:4px 10px;font-size:0.74rem;">All</button>
              <button type="button" class="tab-btn" data-notif-filter="unread" style="padding:4px 10px;font-size:0.74rem;">Unread</button>
            </div>
            <div id="bv-notif-items" style="max-height:260px;overflow-y:auto;">
              ${notifData.itemsHtml}
            </div>
            <div style="padding:8px 10px 4px;border-top:1px solid var(--border-color);margin-top:4px;display:flex;justify-content:space-between;align-items:center;">
              <a href="incidents.html" style="font-size:0.78rem;font-weight:600;">Manage alerts &rarr;</a>
              <button type="button" class="btn btn-ghost btn-sm" id="bv-notif-clear-read" style="height:24px;padding:0 7px;font-size:0.72rem;">Clear read</button>
            </div>
          </div>
        </div>

        <div class="user-menu-wrap">
          <button type="button" class="user-pill-btn" id="bv-user-btn" aria-expanded="false">
            <span class="user-avatar">${window.BV_UI.escapeHtml(roleConfig.user.initials)}</span>
            <span class="user-pill-info">
              <span class="user-pill-name">${window.BV_UI.escapeHtml(roleConfig.user.name)}</span>
              <span class="user-pill-role">${window.BV_UI.escapeHtml(roleConfig.label)}</span>
            </span>
          </button>
          <div class="dropdown-panel" id="bv-user-dropdown">
            <div class="dropdown-header">
              <div style="font-weight:600;font-size:0.85rem;color:var(--gray-900);">${window.BV_UI.escapeHtml(roleConfig.user.name)}</div>
              <div style="font-size:0.74rem;color:var(--gray-500);">${window.BV_UI.escapeHtml(roleConfig.user.email)}</div>
            </div>
            <button type="button" class="dropdown-item danger bv-logout-trigger">
              ${ICONS.logout}
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const mobileSearchBar = document.createElement("div");
    mobileSearchBar.className = "mobile-search-bar";
    mobileSearchBar.id = "bv-mobile-search-bar";
    mobileSearchBar.innerHTML = `
      <div class="input-with-icon" style="position:relative;">
        ${ICONS.search}
        <input type="search" id="bv-mobile-search-input" class="form-control form-control-sm" placeholder="Search plate, pass ID, rider, slot..." autocomplete="off" />
      </div>
      <div id="bv-mobile-search-results" style="margin-top:6px;"></div>
    `;

    shell.prepend(backdropEl);
    shell.prepend(sidebarEl);
    mainContent.prepend(mobileSearchBar);
    mainContent.prepend(topbarEl);

    bindShellEvents();
  }

  function refreshNotifPanel(filterMode = "all") {
    const itemsContainer = document.getElementById("bv-notif-items");
    const badgeEl = document.getElementById("bv-notif-count-badge");
    const dotEl = document.getElementById("bv-notif-dot");
    const data = renderNotificationsMarkup(filterMode);
    if (itemsContainer) itemsContainer.innerHTML = data.itemsHtml;
    if (badgeEl) badgeEl.textContent = `${data.unreadCount} Unread`;
    if (dotEl) dotEl.style.display = data.unreadCount > 0 ? "block" : "none";
  }

  function bindShellEvents() {
    const collapseBtn = document.getElementById("bv-collapse-sidebar");
    const expandBtn = document.getElementById("bv-expand-sidebar");
    const mobileMenuBtn = document.getElementById("bv-mobile-menu-btn");
    const backdrop = document.getElementById("bv-sidebar-backdrop");

    if (collapseBtn) {
      collapseBtn.addEventListener("click", () => {
        document.body.classList.add("sidebar-collapsed");
        window.BV_STATE.setSidebarCollapsed(true);
      });
    }
    if (expandBtn) {
      expandBtn.addEventListener("click", () => {
        document.body.classList.remove("sidebar-collapsed");
        window.BV_STATE.setSidebarCollapsed(false);
      });
    }

    function setMobileMenu(open) {
      document.body.classList.toggle("sidebar-mobile-open", open);
      if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }

    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener("click", () => {
        setMobileMenu(!document.body.classList.contains("sidebar-mobile-open"));
      });
    }
    if (backdrop) {
      backdrop.addEventListener("click", () => setMobileMenu(false));
    }

    // Close mobile sidebar when selecting a nav link
    document.querySelectorAll(".sidebar .nav-item").forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 1024) setMobileMenu(false);
      });
    });

    // Dropdown toggles
    const notifBtn = document.getElementById("bv-notif-btn");
    const notifDrop = document.getElementById("bv-notif-dropdown");
    const userBtn = document.getElementById("bv-user-btn");
    const userDrop = document.getElementById("bv-user-dropdown");
    const searchResults = document.getElementById("bv-search-results");

    let activeNotifFilter = "all";

    function closeAllDrops() {
      if (notifDrop) notifDrop.classList.remove("open");
      if (userDrop) userDrop.classList.remove("open");
      if (notifBtn) notifBtn.setAttribute("aria-expanded", "false");
      if (userBtn) userBtn.setAttribute("aria-expanded", "false");
    }

    if (notifBtn && notifDrop) {
      notifBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = notifDrop.classList.contains("open");
        closeAllDrops();
        if (searchResults) searchResults.classList.remove("open");
        if (!isOpen) {
          notifDrop.classList.add("open");
          notifBtn.setAttribute("aria-expanded", "true");
        }
      });
    }

    if (userBtn && userDrop) {
      userBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = userDrop.classList.contains("open");
        closeAllDrops();
        if (searchResults) searchResults.classList.remove("open");
        if (!isOpen) {
          userDrop.classList.add("open");
          userBtn.setAttribute("aria-expanded", "true");
        }
      });
    }

    // Notification filter tabs & mark-all-read & click-to-read
    const notifFilters = document.getElementById("bv-notif-filters");
    if (notifFilters) {
      notifFilters.addEventListener("click", (e) => {
        e.stopPropagation();
        const btn = e.target.closest("[data-notif-filter]");
        if (!btn) return;
        activeNotifFilter = btn.getAttribute("data-notif-filter");
        notifFilters.querySelectorAll("[data-notif-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        refreshNotifPanel(activeNotifFilter);
      });
    }

    const markAllBtn = document.getElementById("bv-notif-mark-all");
    if (markAllBtn) {
      markAllBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const list = window.BV_STATE.getNotifications().map((n) => ({ ...n, unread: false }));
        window.BV_STATE.saveNotifications(list);
        refreshNotifPanel(activeNotifFilter);
        window.BV_UI.showToast("Notifications Cleared", "All alerts marked as read.", "success");
      });
    }

    const clearReadBtn = document.getElementById("bv-notif-clear-read");
    if (clearReadBtn) {
      clearReadBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.BV_STATE.clearReadNotifications();
        refreshNotifPanel(activeNotifFilter);
        window.BV_UI.showToast("Read Alerts Cleared", "Dismissed all read notifications.", "navy");
      });
    }

    const notifItems = document.getElementById("bv-notif-items");
    if (notifItems) {
      notifItems.addEventListener("click", (e) => {
        const dismissBtn = e.target.closest("[data-notif-dismiss]");
        if (dismissBtn) {
          e.stopPropagation();
          window.BV_STATE.dismissNotification(dismissBtn.getAttribute("data-notif-dismiss"));
          refreshNotifPanel(activeNotifFilter);
          return;
        }
        const row = e.target.closest("[data-notif-id]");
        if (!row) return;
        const id = row.getAttribute("data-notif-id");
        const href = row.getAttribute("data-notif-href");
        const list = window.BV_STATE.getNotifications();
        const target = list.find((n) => n.id === id);
        if (target) {
          target.unread = false;
          window.BV_STATE.saveNotifications(list);
          refreshNotifPanel(activeNotifFilter);
        }
        if (href && !window.location.pathname.endsWith(href)) {
          window.location.href = window.BV_UI.sanitizeRelativeHref(href);
        } else {
          closeAllDrops();
        }
      });
    }

    window.BV_LAYOUT = {
      refreshNotifPanel: () => refreshNotifPanel(activeNotifFilter)
    };

    // Global Search (Desktop)
    const globalSearch = document.getElementById("bv-global-search");
    if (globalSearch && searchResults) {
      const renderDesktopSearch = () => {
        const val = globalSearch.value.trim();
        if (!val) {
          searchResults.classList.remove("open");
          searchResults.innerHTML = "";
          return;
        }
        searchResults.innerHTML = buildSearchResults(val);
        searchResults.classList.add("open");
      };

      globalSearch.addEventListener("input", renderDesktopSearch);
      globalSearch.addEventListener("focus", () => {
        if (globalSearch.value.trim()) renderDesktopSearch();
      });
      globalSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && globalSearch.value.trim()) {
          e.preventDefault();
          const firstLink = searchResults.querySelector("a.search-result-item");
          if (firstLink) {
            window.location.href = firstLink.getAttribute("href");
          } else {
            renderDesktopSearch();
          }
        }
        if (e.key === "Escape") {
          searchResults.classList.remove("open");
          globalSearch.blur();
        }
      });
    }

    // Mobile Search toggle & live results
    const mobileSearchBtn = document.getElementById("bv-mobile-search-btn");
    const mobileSearchBar = document.getElementById("bv-mobile-search-bar");
    const mobileSearchInput = document.getElementById("bv-mobile-search-input");
    const mobileSearchResults = document.getElementById("bv-mobile-search-results");

    if (mobileSearchBtn && mobileSearchBar) {
      mobileSearchBtn.addEventListener("click", () => {
        const isOpen = mobileSearchBar.classList.toggle("open");
        if (isOpen && mobileSearchInput) mobileSearchInput.focus();
      });
    }
    if (mobileSearchInput && mobileSearchResults) {
      mobileSearchInput.addEventListener("input", () => {
        const val = mobileSearchInput.value.trim();
        mobileSearchResults.innerHTML = val ? buildSearchResults(val) : "";
      });
    }

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".user-menu-wrap")) {
        closeAllDrops();
      }
      if (!e.target.closest(".topbar-search") && searchResults) {
        searchResults.classList.remove("open");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        if (globalSearch && window.innerWidth > 768) {
          e.preventDefault();
          globalSearch.focus();
        }
      }
      if (e.key === "Escape") {
        closeAllDrops();
        setMobileMenu(false);
        if (searchResults) searchResults.classList.remove("open");
      }
    });

    // Logout triggers
    document.querySelectorAll(".bv-logout-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (window.BV_AUTH) {
          window.BV_AUTH.logout();
        } else {
          window.location.href = "../index.html";
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderAppShell();
    if (window.BV_UI) {
      window.BV_UI.bindModalDismissals();
    }
    if (window.BV_AUTH) {
      window.BV_AUTH.handleUrlNotices();
    }
  });
})();

/* ==========================================================================
   BikeVault Overstay Monitoring, Lost Pass, Unauthorized & Notification Mgmt
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const tbody = document.getElementById("incidents-tbody");
  const tabs = document.querySelectorAll("[data-inc-status]");
  const categoryFilter = document.getElementById("inc-category-filter");
  const dateFromInput = document.getElementById("inc-date-from");
  const dateToInput = document.getElementById("inc-date-to");
  const searchInput = document.getElementById("inc-search-input");
  const openBtn = document.getElementById("btn-open-incident");
  const form = document.getElementById("form-log-incident");

  const overstayMonitorEl = document.getElementById("inc-overstay-monitor");
  const notifManagerEl = document.getElementById("inc-notifications-manager");
  const broadcastBtn = document.getElementById("btn-broadcast-alert");
  const markAllReadBtn = document.getElementById("btn-inc-mark-all-read");
  const exportCsvBtn = document.getElementById("btn-export-incidents-csv");

  const kpiOverstayEl = document.getElementById("inc-kpi-overstay");
  const kpiLostEl = document.getElementById("inc-kpi-lost");
  const kpiUnauthEl = document.getElementById("inc-kpi-unauth");
  const kpiOpenEl = document.getElementById("inc-kpi-open");
  const kpiResolvedEl = document.getElementById("inc-kpi-resolved");

  let activeFilter = "all";

  function getFilteredIncidents() {
    const cat = categoryFilter ? categoryFilter.value : "all";
    const from = dateFromInput ? dateFromInput.value : "";
    const to = dateToInput ? dateToInput.value : "";
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";

    return window.BV_STATE.getIncidents().filter((i) => {
      if (activeFilter !== "all" && i.status !== activeFilter) return false;
      if (cat !== "all" && i.type !== cat) return false;
      const iso = window.BV_STATE.parseRecordIsoDate(i.isoDate || i.reportedAt);
      if (from && iso < from) return false;
      if (to && iso > to) return false;
      if (q && !`${i.id} ${i.type} ${i.vehicle} ${i.rider} ${i.zoneSlot} ${i.notes}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }

  function renderKpis() {
    const all = window.BV_STATE.getIncidents();
    const overstayLogs = window.BV_STATE.getParkingLogs().filter((l) => l.status === "Overstay");
    const overstayCount = Math.max(overstayLogs.length, all.filter((i) => i.type === "Overnight Overstay" && i.status !== "Resolved").length);
    const lostCount = all.filter((i) => i.type === "Lost Digital Pass / Device").length;
    const unauthCount = all.filter((i) => i.type.toLowerCase().includes("unauthorized")).length;
    const openCount = all.filter((i) => i.status !== "Resolved").length;
    const resolvedCount = all.filter((i) => i.status === "Resolved").length;

    if (kpiOverstayEl) kpiOverstayEl.textContent = overstayCount;
    if (kpiLostEl) kpiLostEl.textContent = lostCount;
    if (kpiUnauthEl) kpiUnauthEl.textContent = unauthCount;
    if (kpiOpenEl) kpiOpenEl.textContent = openCount;
    if (kpiResolvedEl) kpiResolvedEl.textContent = `${resolvedCount} Resolved`;
  }

  function renderOverstayMonitor() {
    if (!overstayMonitorEl) return;
    const overstays = window.BV_STATE.getParkingLogs().filter((l) => l.status === "Overstay");
    if (!overstays.length) {
      overstayMonitorEl.innerHTML = `<div class="alert-banner success"><div><strong>No Active Overstays</strong><div class="fs-xs">All currently parked vehicles are within campus curfew hours.</div></div></div>`;
      return;
    }

    overstayMonitorEl.innerHTML = overstays
      .map(
        (l) => `
      <div class="alert-banner warning">
        <div class="alert-leading">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <div>
            <div class="fw-600">${window.BV_UI.escapeHtml(l.vehicle)} &bull; <span class="mono">${window.BV_UI.escapeHtml(l.slot)}</span></div>
            <div class="fs-xs" style="margin-top:2px;">${window.BV_UI.escapeHtml(l.riderName)} (${window.BV_UI.escapeHtml(l.riderId)}) &bull; Duration: <strong>${window.BV_UI.escapeHtml(l.duration)}</strong></div>
          </div>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" data-notify-overstay="${window.BV_UI.escapeHtml(l.passId)}" data-overstay-desc="${window.BV_UI.escapeHtml(`${l.vehicle} (${l.slot}) parked ${l.duration}`)}">
          Send Alert
        </button>
      </div>`
      )
      .join("");
  }

  if (overstayMonitorEl) {
    overstayMonitorEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-notify-overstay]");
      if (!btn) return;
      const passId = btn.getAttribute("data-notify-overstay");
      const desc = btn.getAttribute("data-overstay-desc");
      window.BV_STATE.pushNotification({
        title: `Overstay Warning Sent (${passId})`,
        desc,
        type: "danger",
        href: "incidents.html"
      });
      renderNotificationsManager();
      if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
      window.BV_UI.showToast("Overstay Alert Sent", `Dispatched warning notice for ${passId}.`, "warning");
    });
  }

  function renderNotificationsManager() {
    if (!notifManagerEl) return;
    const list = window.BV_STATE.getNotifications();
    if (!list.length) {
      notifManagerEl.innerHTML = `<div style="padding:20px;text-align:center;color:var(--gray-500);font-size:0.84rem;">No active notifications in the queue.</div>`;
      return;
    }

    notifManagerEl.innerHTML = list
      .map(
        (n) => `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid var(--border-color);border-radius:var(--radius-md);background:${n.unread ? "var(--navy-50)" : "var(--white)"};">
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="notif-unread-dot ${n.unread ? "" : "read"}" style="margin-top:0;"></span>
            <strong class="fs-sm text-navy">${window.BV_UI.escapeHtml(n.title)}</strong>
            <span class="fs-xs text-muted">&bull; ${window.BV_UI.escapeHtml(n.time)}</span>
          </div>
          <div class="fs-xs text-muted" style="margin-top:3px;">${window.BV_UI.escapeHtml(n.desc)}</div>
        </div>
        <div style="display:flex;gap:4px;flex-shrink:0;">
          <button type="button" class="btn btn-ghost btn-sm" data-mgr-toggle="${n.id}" style="height:28px;padding:0 8px;font-size:0.72rem;">${n.unread ? "Mark Read" : "Unread"}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-mgr-dismiss="${n.id}" style="height:28px;padding:0 7px;color:var(--danger-600);">&times;</button>
        </div>
      </div>`
      )
      .join("");
  }

  if (notifManagerEl) {
    notifManagerEl.addEventListener("click", (e) => {
      const toggleBtn = e.target.closest("[data-mgr-toggle]");
      if (toggleBtn) {
        window.BV_STATE.toggleNotificationRead(toggleBtn.getAttribute("data-mgr-toggle"));
        renderNotificationsManager();
        if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
        return;
      }
      const dismissBtn = e.target.closest("[data-mgr-dismiss]");
      if (dismissBtn) {
        window.BV_STATE.dismissNotification(dismissBtn.getAttribute("data-mgr-dismiss"));
        renderNotificationsManager();
        if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
      }
    });
  }

  if (broadcastBtn) {
    broadcastBtn.addEventListener("click", () => {
      const stats = window.BV_STATE.getOverallSlotStats();
      window.BV_STATE.pushNotification({
        title: "Campus Garage Status Broadcast",
        desc: `${stats.available} of ${stats.total} slots currently open across Zones A–C.`,
        type: "navy",
        href: "garage-zones.html"
      });
      renderNotificationsManager();
      if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
      window.BV_UI.showToast("Alert Broadcasted", "Garage capacity notice added to Notification Panel.", "success");
    });
  }

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener("click", () => {
      const list = window.BV_STATE.getNotifications().map((n) => ({ ...n, unread: false }));
      window.BV_STATE.saveNotifications(list);
      renderNotificationsManager();
      if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
      window.BV_UI.showToast("All Marked Read", "Notification queue marked as read.", "navy");
    });
  }

  function renderTable() {
    const list = getFilteredIncidents();

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--gray-500);">No incidents match the selected filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (inc) => `
      <tr>
        <td>
          <span class="mono fw-600 text-navy">${window.BV_UI.escapeHtml(inc.id)}</span>
          <span class="cell-secondary">${window.BV_UI.escapeHtml(inc.reportedAt)}</span>
        </td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(inc.type)}</span>
          <span class="cell-secondary">Severity: ${window.BV_UI.escapeHtml(inc.severity)}</span>
        </td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(inc.vehicle)}</span>
          <span class="cell-secondary">${window.BV_UI.escapeHtml(inc.rider)}</span>
        </td>
        <td class="mono fs-xs">${window.BV_UI.escapeHtml(inc.zoneSlot)}</td>
        <td style="max-width:280px;font-size:0.8rem;color:var(--gray-600);">${window.BV_UI.escapeHtml(inc.notes)}</td>
        <td>${window.BV_UI.statusBadge(inc.status)}</td>
        <td>
          <div class="table-actions">
            ${
              inc.status !== "Resolved"
                ? `<button type="button" class="btn btn-soft btn-sm" data-resolve-inc="${inc.id}">Mark Resolved</button>`
                : `<span class="fs-xs text-muted">Closed</span>`
            }
          </div>
        </td>
      </tr>`
      )
      .join("");
  }

  if (tbody) {
    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-resolve-inc]");
      if (!btn) return;
      const id = btn.getAttribute("data-resolve-inc");
      const all = window.BV_STATE.getIncidents();
      const item = all.find((x) => x.id === id);
      if (!item) return;
      item.status = "Resolved";
      window.BV_STATE.saveIncidents(all);
      renderKpis();
      renderTable();
      window.BV_UI.showToast("Incident Resolved", `${id} marked as Resolved.`, "success");
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", () => {
      const rows = getFilteredIncidents();
      const escCsv = window.BV_UI.escapeCsvCell;
      const header = ["Incident ID", "Type", "Severity", "Vehicle", "Rider", "Location", "Reported At", "Status", "Notes"];
      const lines = [header.map(escCsv).join(",")];
      rows.forEach((r) => {
        lines.push([r.id, r.type, r.severity, r.vehicle, r.rider, r.zoneSlot, r.reportedAt, r.status, r.notes].map(escCsv).join(","));
      });
      const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `BikeVault-Security-Incidents-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      window.BV_UI.showToast("Incidents CSV Exported", `Downloaded ${rows.length} incident records.`, "success");
    });
  }

  tabs.forEach((t) => {
    t.addEventListener("click", () => {
      tabs.forEach((b) => b.classList.remove("active"));
      t.classList.add("active");
      activeFilter = t.getAttribute("data-inc-status");
      renderTable();
    });
  });

  if (categoryFilter) categoryFilter.addEventListener("change", renderTable);
  if (dateFromInput) dateFromInput.addEventListener("change", renderTable);
  if (dateToInput) dateToInput.addEventListener("change", renderTable);
  if (searchInput) searchInput.addEventListener("input", renderTable);

  if (openBtn) {
    openBtn.addEventListener("click", () => window.BV_UI.openModal("modal-log-incident"));
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const type = document.getElementById("inc-type").value;
      const severity = document.getElementById("inc-severity").value;
      const vehicle = document.getElementById("inc-vehicle").value.trim();
      const location = document.getElementById("inc-location").value.trim();
      const notes = document.getElementById("inc-notes").value.trim();
      if (!vehicle || !location || !notes) return;
      if (vehicle.length > 80 || location.length > 80 || notes.length > 400) {
        window.BV_UI.showToast("Invalid Input", "Incident details exceed allowed length limits.", "warning");
        return;
      }

      const roleCfg = window.BV_STATE.getRoleConfig();
      const all = window.BV_STATE.getIncidents();
      const incId = `INC-${Math.floor(410 + Math.random() * 580)}`;
      all.unshift({
        id: incId,
        type,
        severity,
        vehicle,
        rider: `${roleCfg.user.name} (${roleCfg.user.id})`,
        zoneSlot: location,
        reportedAt: "Just now",
        isoDate: new Date().toISOString().slice(0, 10),
        reportedBy: roleCfg.user.name,
        notes,
        status: "Open"
      });
      window.BV_STATE.saveIncidents(all);
      window.BV_STATE.pushNotification({
        title: `${type} (${incId})`,
        desc: `${vehicle} at ${location}`,
        type: severity === "High" ? "danger" : "warning",
        href: "incidents.html"
      });
      window.BV_UI.closeModal("modal-log-incident");
      form.reset();
      renderKpis();
      renderTable();
      renderNotificationsManager();
      if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
      window.BV_UI.showToast("Incident Logged", "Security report added to campus audit log.", "warning");
    });
  }

  renderKpis();
  renderOverstayMonitor();
  renderNotificationsManager();
  renderTable();
});

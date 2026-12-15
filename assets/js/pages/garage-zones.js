/* ==========================================================================
   BikeVault Live Garage Slot Management (Stage 5 Shared-Data Map)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const overallKpisEl = document.getElementById("overall-slot-kpis");
  const summaryGrid = document.getElementById("zones-summary-grid");
  const tabsEl = document.getElementById("zone-tabs");
  const vehicleFilter = document.getElementById("slot-vehicle-filter");
  const statusFilter = document.getElementById("slot-status-filter");
  const mapSummaryEl = document.getElementById("map-showing-summary");
  const slotGrid = document.getElementById("interactive-slot-grid");
  const inspectorBody = document.getElementById("slot-inspector-body");
  const inspectorBadge = document.getElementById("inspector-badge");

  const roleKey = window.BV_STATE.getRole();
  const canManageSlots = roleKey === "admin" || roleKey === "attendant";

  let activeZoneId = "all";
  let selectedSlotCode = "B-042";

  function syncSidebarCampusCounter() {
    const overall = window.BV_STATE.getOverallSlotStats();
    const metaSpan = document.querySelector(".sidebar-campus-meta span");
    if (metaSpan) {
      metaSpan.textContent = `${overall.occupied} / ${overall.total} Slots Occupied`;
    }
  }

  function renderOverallKpis() {
    if (!overallKpisEl) return;
    const overall = window.BV_STATE.getOverallSlotStats();
    overallKpisEl.innerHTML = `
      <article class="kpi-card">
        <div class="kpi-top">
          <div>
            <div class="kpi-label">Total Garage Slots</div>
            <div class="kpi-value">${overall.total}</div>
          </div>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>
          </div>
        </div>
        <div class="kpi-meta"><span>3 Campus Zones</span><span class="badge badge-navy">${overall.pct}% Occupied</span></div>
      </article>

      <article class="kpi-card">
        <div class="kpi-top">
          <div>
            <div class="kpi-label">Available Slots</div>
            <div class="kpi-value text-success">${overall.available}</div>
          </div>
          <div class="kpi-icon success">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </div>
        </div>
        <div class="kpi-meta"><span class="badge badge-success">${overall.availPct}% Free</span><span>Ready for Check-In</span></div>
      </article>

      <article class="kpi-card">
        <div class="kpi-top">
          <div>
            <div class="kpi-label">Occupied Slots</div>
            <div class="kpi-value text-danger">${overall.occupied}</div>
          </div>
          <div class="kpi-icon danger">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h3"/></svg>
          </div>
        </div>
        <div class="kpi-meta"><span>${overall.motorcycleOccupied} Moto &bull; ${overall.bicycleOccupied} Bike</span><span class="badge badge-danger">${overall.overstay} Overstay</span></div>
      </article>

      <article class="kpi-card">
        <div class="kpi-top">
          <div>
            <div class="kpi-label">Reserved &amp; Maintenance</div>
            <div class="kpi-value">${overall.reserved + overall.maintenance}</div>
          </div>
          <div class="kpi-icon warning">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
        </div>
        <div class="kpi-meta"><span class="badge badge-warning">${overall.reserved} Reserved</span><span>${overall.maintenance} Maintenance</span></div>
      </article>
    `;
  }

  function renderZoneSummary() {
    if (!summaryGrid) return;
    const zones = window.BV_STATE.getZoneStats();
    summaryGrid.innerHTML = zones
      .map((z) => {
        const pct = z.totalSlots ? Math.round((z.occupied / z.totalSlots) * 100) : 0;
        const isSelected = activeZoneId === z.id;
        return `
          <article class="kpi-card" style="cursor:pointer;${isSelected ? "border-color:var(--navy-700);box-shadow:var(--shadow-md);" : ""}" data-select-zone="${z.id}">
            <div class="kpi-top">
              <div>
                <div class="kpi-label">${z.code} &bull; ${z.vehicleType}</div>
                <div style="font-size:1.05rem;font-weight:700;color:var(--gray-900);margin-top:2px;">${z.name}</div>
              </div>
              <span class="badge badge-navy">${z.totalSlots} Total</span>
            </div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
              <span style="font-size:1.35rem;font-weight:700;color:var(--success-700);" class="tabular-nums">${z.available} Available</span>
              <span class="fs-xs text-muted tabular-nums">${z.occupied} Occupied &bull; ${z.reserved} Rsv &bull; ${z.maintenance} Mnt</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${pct >= 80 ? "warning" : "success"}" style="width:${pct}%"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--gray-500);">
              <span>${z.location}</span>
              <span class="fw-600">${pct}% occupied</span>
            </div>
          </article>`;
      })
      .join("");
  }

  if (summaryGrid) {
    summaryGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-select-zone]");
      if (!card) return;
      const zoneId = card.getAttribute("data-select-zone");
      activeZoneId = activeZoneId === zoneId ? "all" : zoneId;
      const zoneSlots = window.BV_STATE.getSlots().filter((s) => activeZoneId === "all" || s.zoneId === activeZoneId);
      if (zoneSlots.length && !zoneSlots.some((s) => s.code === selectedSlotCode)) {
        selectedSlotCode = zoneSlots[0].code;
      }
      renderAll();
    });
  }

  function renderTabs() {
    if (!tabsEl) return;
    const zones = window.BV_STATE.getZoneStats();
    const totalAll = zones.reduce((sum, z) => sum + z.totalSlots, 0);

    tabsEl.innerHTML = `
      <button type="button" class="tab-btn ${activeZoneId === "all" ? "active" : ""}" data-zone-tab="all">
        All Zones (${totalAll})
      </button>
      ${zones
        .map(
          (z) => `
        <button type="button" class="tab-btn ${z.id === activeZoneId ? "active" : ""}" data-zone-tab="${z.id}">
          ${z.code} (${z.totalSlots})
        </button>`
        )
        .join("")}
    `;
  }

  if (tabsEl) {
    tabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-zone-tab]");
      if (!btn) return;
      activeZoneId = btn.getAttribute("data-zone-tab");
      const zoneSlots = window.BV_STATE.getSlots().filter((s) => activeZoneId === "all" || s.zoneId === activeZoneId);
      if (zoneSlots.length && !zoneSlots.some((s) => s.code === selectedSlotCode)) {
        selectedSlotCode = zoneSlots[0].code;
      }
      renderAll();
    });
  }

  function getFilteredSlots() {
    const allSlots = window.BV_STATE.getSlots();
    const vType = vehicleFilter ? vehicleFilter.value : "all";
    const stFilter = statusFilter ? statusFilter.value : "all";

    return allSlots.filter((s) => {
      if (activeZoneId !== "all" && s.zoneId !== activeZoneId) return false;
      if (stFilter !== "all" && s.state !== stFilter) return false;
      if (vType !== "all") {
        if (s.zoneId === "zone-a" && vType !== "Bicycle") return false;
        if (s.zoneId === "zone-b" && vType !== "Motorcycle") return false;
        if (s.zoneId === "zone-c" && s.state === "occupied" && s.session && s.session.vehicleType !== vType) {
          return false;
        }
      }
      return true;
    });
  }

  function renderSlots() {
    if (!slotGrid) return;
    const allSlots = window.BV_STATE.getSlots();
    const filtered = getFilteredSlots();

    if (mapSummaryEl) {
      mapSummaryEl.textContent = `Showing ${filtered.length} of ${allSlots.length} campus garage slots`;
    }

    if (!filtered.length) {
      slotGrid.innerHTML = `<div style="text-align:center;padding:34px;color:var(--gray-500);border:1px dashed var(--border-strong);border-radius:var(--radius-md);">No garage slots match the selected zone, vehicle type, and status filters.</div>`;
      return;
    }

    const zones = window.BV_STATE.getZoneStats().filter((z) => activeZoneId === "all" || z.id === activeZoneId);

    const blocksHtml = zones
      .map((z) => {
        const zSlots = filtered.filter((s) => s.zoneId === z.id);
        if (!zSlots.length) return "";
        return `
          <div class="garage-zone-block">
            <div class="garage-zone-head">
              <div>
                <strong style="color:var(--navy-900);font-size:0.92rem;">${window.BV_UI.escapeHtml(z.code)}: ${window.BV_UI.escapeHtml(z.name)}</strong>
                <span class="fs-xs text-muted" style="margin-left:8px;">${window.BV_UI.escapeHtml(z.vehicleType)} &bull; ${window.BV_UI.escapeHtml(z.location)}</span>
              </div>
              <div class="fs-xs fw-600 tabular-nums">
                <span class="text-success">${z.available} Available</span> &bull;
                <span class="text-danger">${z.occupied} Occupied</span> &bull;
                <span>${z.totalSlots} Total</span>
              </div>
            </div>
            <div class="slot-grid">
              ${zSlots
                .map((s) => {
                  const isOverstay = s.state === "occupied" && s.session && s.session.status === "Overstay";
                  const labelText = isOverstay ? "Overstay" : s.state;
                  return `
                    <button
                      type="button"
                      class="slot-tile ${window.BV_UI.escapeHtml(s.state)} ${s.code === selectedSlotCode ? "selected" : ""}"
                      data-slot-code="${window.BV_UI.escapeHtml(s.code)}"
                      title="${window.BV_UI.escapeHtml(s.code)} — ${window.BV_UI.escapeHtml(s.state.toUpperCase())}${s.session ? ` (${window.BV_UI.escapeHtml(s.session.vehicle)})` : ""}"
                    >
                      <span class="slot-code"><span class="slot-dot" aria-hidden="true"></span>${window.BV_UI.escapeHtml(s.code)}</span>
                      <span class="slot-state">${window.BV_UI.escapeHtml(labelText)}</span>
                    </button>`;
                })
                .join("")}
            </div>
          </div>`;
      })
      .filter(Boolean)
      .join("");

    slotGrid.innerHTML = blocksHtml;
  }

  if (slotGrid) {
    slotGrid.addEventListener("click", (e) => {
      const tile = e.target.closest("[data-slot-code]");
      if (!tile) return;
      selectedSlotCode = tile.getAttribute("data-slot-code");
      renderSlots();
      renderInspector();
    });
  }

  function renderInspector() {
    if (!inspectorBody) return;
    const allSlots = window.BV_STATE.getSlots();
    const filtered = getFilteredSlots();
    const slot = allSlots.find((s) => s.code === selectedSlotCode) || filtered[0] || allSlots[0];
    if (!slot) return;
    selectedSlotCode = slot.code;

    const statusText = slot.state.charAt(0).toUpperCase() + slot.state.slice(1);
    if (inspectorBadge) {
      inspectorBadge.innerHTML = window.BV_UI.statusBadge(statusText);
    }

    // Look up live session in parkingLogs if linked
    const logs = window.BV_STATE.getParkingLogs();
    const linkedLog = slot.session
      ? logs.find((l) => l.id === slot.session.logId) || slot.session
      : null;

    const approvedOutsideVehicles = window.BV_STATE.getVehicles().filter(
      (v) =>
        v.status === "Approved" &&
        v.parkedState === "Outside" &&
        (slot.zoneId === "zone-c" ||
          (slot.zoneId === "zone-a" && v.type === "Bicycle") ||
          (slot.zoneId === "zone-b" && v.type === "Motorcycle"))
    );

    let sessionHtml = "";
    if (slot.state === "occupied" && linkedLog) {
      const sessStatus = linkedLog.status || "Active";
      sessionHtml = `
        <div style="border:1px solid var(--border-color);border-radius:var(--radius-md);padding:12px;background:var(--white);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <strong class="fs-sm text-navy">Connected Parking Session</strong>
            ${window.BV_UI.statusBadge(sessStatus)}
          </div>
          <div class="detail-kv-grid" style="margin-top:0;padding-top:0;border-top:none;">
            <div class="detail-kv"><span>Session Log ID</span><strong class="mono">${window.BV_UI.escapeHtml(linkedLog.id || linkedLog.logId)}</strong></div>
            <div class="detail-kv"><span>QR Pass ID</span><strong class="mono">${window.BV_UI.escapeHtml(linkedLog.passId)}</strong></div>
            <div class="detail-kv"><span>Rider</span><strong>${window.BV_UI.escapeHtml(linkedLog.riderName)}</strong></div>
            <div class="detail-kv"><span>DIU ID</span><strong class="mono">${window.BV_UI.escapeHtml(linkedLog.riderId)}</strong></div>
            <div class="detail-kv"><span>Vehicle</span><strong>${window.BV_UI.escapeHtml(linkedLog.vehicle)}</strong></div>
            <div class="detail-kv"><span>Plate / Frame</span><strong class="mono">${window.BV_UI.escapeHtml(linkedLog.identifier)}</strong></div>
            <div class="detail-kv"><span>Entry Gate</span><strong>${window.BV_UI.escapeHtml(linkedLog.gate)}</strong></div>
            <div class="detail-kv"><span>Checked In</span><strong>${window.BV_UI.escapeHtml(linkedLog.checkIn)}</strong></div>
          </div>
        </div>`;
    } else if (slot.state === "available") {
      sessionHtml = `
        <div class="alert-banner success">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <div>
              <div class="fw-600">Slot Ready for Assignment</div>
              <div class="fs-xs">Available for ${window.BV_UI.escapeHtml(slot.allowedType)} check-in.</div>
            </div>
          </div>
        </div>`;
    } else if (slot.state === "reserved") {
      sessionHtml = `
        <div class="alert-banner warning">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <div>
              <div class="fw-600">Reserved Parking Slot</div>
              <div class="fs-xs">Held for ${slot.zoneId === "zone-c" ? "Faculty / Staff pass holders" : "campus priority / permit use"}.</div>
            </div>
          </div>
        </div>`;
    } else {
      sessionHtml = `
        <div class="alert-banner">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            <div>
              <div class="fw-600">Under Maintenance</div>
              <div class="fs-xs">Temporarily blocked from gate check-in assignment.</div>
            </div>
          </div>
        </div>`;
    }

    let adminControlsHtml = "";
    if (canManageSlots) {
      if (slot.state === "occupied") {
        adminControlsHtml = `
          <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border-color);">
            <button type="button" class="btn btn-primary btn-sm" id="btn-slot-checkout">Free Slot &amp; Check-Out</button>
            <a href="parking-logs.html?q=${encodeURIComponent(slot.code)}" class="btn btn-secondary btn-sm">View Session Log</a>
          </div>`;
      } else if (slot.state === "available") {
        adminControlsHtml = `
          <div style="display:flex;flex-direction:column;gap:10px;padding-top:10px;border-top:1px solid var(--border-color);">
            ${
              approvedOutsideVehicles.length
                ? `<div style="display:flex;flex-direction:column;gap:8px;">
                     <select id="slot-assign-vehicle" class="form-select form-select-sm" style="width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" aria-label="Select vehicle to check in">
                       ${approvedOutsideVehicles.map((v) => `<option value="${window.BV_UI.escapeHtml(v.id)}">${window.BV_UI.escapeHtml(v.passId)} — ${window.BV_UI.escapeHtml(v.brand)} ${window.BV_UI.escapeHtml(v.model)} (${window.BV_UI.escapeHtml(v.ownerName)})</option>`).join("")}
                     </select>
                     <button type="button" class="btn btn-success btn-sm btn-block" id="btn-slot-assign">Check-In Here</button>
                   </div>`
                : ""
            }
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-slot-reserve">Reserve Slot</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-slot-maint">Set Maintenance</button>
            </div>
          </div>`;
      } else {
        adminControlsHtml = `
          <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border-color);">
            <button type="button" class="btn btn-success btn-sm" id="btn-slot-available">Mark Available</button>
            ${
              slot.state !== "reserved"
                ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-slot-reserve">Reserve Slot</button>`
                : `<button type="button" class="btn btn-secondary btn-sm" id="btn-slot-maint">Set Maintenance</button>`
            }
          </div>`;
      }
    }

    inspectorBody.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:var(--radius-md);background:var(--bg-subtle);border:1px solid var(--border-color);">
          <div>
            <span class="fs-xs text-muted">Slot ID</span>
            <div class="mono fw-700" style="font-size:1.3rem;color:var(--navy-900);">${slot.code}</div>
          </div>
          <div style="text-align:right;">
            <span class="fs-xs text-muted">${slot.zoneCode} &bull; ${slot.allowedType}</span>
            <div class="fw-600 fs-sm">${slot.zoneName}</div>
          </div>
        </div>

        ${sessionHtml}
        ${adminControlsHtml}
      </div>
    `;

    const checkoutBtn = document.getElementById("btn-slot-checkout");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        const res = window.BV_STATE.checkOutSlot(slot.code);
        if (!res.ok) {
          window.BV_UI.showToast("Check-Out Error", res.error, "danger");
          return;
        }
        renderAll();
        window.BV_UI.showToast("Slot Freed", `Slot ${slot.code} is now Available and parking session completed.`, "success");
      });
    }

    const assignBtn = document.getElementById("btn-slot-assign");
    if (assignBtn) {
      assignBtn.addEventListener("click", () => {
        const sel = document.getElementById("slot-assign-vehicle");
        if (!sel || !sel.value) return;
        const res = window.BV_STATE.checkInVehicleToSlot(sel.value, slot.code, "Gate 1 (Main)");
        if (!res.ok) {
          window.BV_UI.showToast("Check-In Blocked", res.error, "danger");
          return;
        }
        renderAll();
        window.BV_UI.showToast("Vehicle Checked In", `${res.vehicle.brand} ${res.vehicle.model} parked at ${res.slotCode}.`, "success");
      });
    }

    const reserveBtn = document.getElementById("btn-slot-reserve");
    if (reserveBtn) {
      reserveBtn.addEventListener("click", () => {
        window.BV_STATE.updateSlotStatus(slot.code, "reserved");
        renderAll();
        window.BV_UI.showToast("Slot Reserved", `Slot ${slot.code} marked as Reserved (Orange).`, "warning");
      });
    }

    const maintBtn = document.getElementById("btn-slot-maint");
    if (maintBtn) {
      maintBtn.addEventListener("click", () => {
        window.BV_STATE.updateSlotStatus(slot.code, "maintenance");
        renderAll();
        window.BV_UI.showToast("Slot Maintenance", `Slot ${slot.code} set to Maintenance (Gray).`, "navy");
      });
    }

    const availBtn = document.getElementById("btn-slot-available");
    if (availBtn) {
      availBtn.addEventListener("click", () => {
        window.BV_STATE.updateSlotStatus(slot.code, "available");
        renderAll();
        window.BV_UI.showToast("Slot Available", `Slot ${slot.code} is now Available (Green).`, "success");
      });
    }
  }

  function renderAll() {
    renderOverallKpis();
    renderZoneSummary();
    renderTabs();
    renderSlots();
    renderInspector();
    syncSidebarCampusCounter();
  }

  if (vehicleFilter) vehicleFilter.addEventListener("change", () => { renderSlots(); renderInspector(); });
  if (statusFilter) statusFilter.addEventListener("change", () => { renderSlots(); renderInspector(); });

  renderAll();
});

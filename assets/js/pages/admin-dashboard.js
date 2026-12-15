/* ==========================================================================
   BikeVault Admin Dashboard Logic (Stage 2: Chart.js + Live Stats + Activity)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const dailyCtx = document.getElementById("chart-daily-entries");
  const bikeMotoCtx = document.getElementById("chart-bike-vs-moto");
  const availCtx = document.getElementById("chart-availability-donut");

  const entryModeSelect = document.getElementById("admin-chart-day");
  const dailySubtitle = document.getElementById("daily-chart-subtitle");
  const splitModeSelect = document.getElementById("admin-split-mode");
  const splitSubtitle = document.getElementById("bike-moto-subtitle");

  const zoneBarsEl = document.getElementById("admin-zone-bars");
  const activityTbody = document.getElementById("admin-recent-activity-tbody");
  const activityTabs = document.getElementById("admin-activity-tabs");
  const pendingTbody = document.getElementById("admin-pending-tbody");
  const pendingCountEl = document.getElementById("kpi-pending-count");
  const alertsCountEl = document.getElementById("kpi-alerts-count");
  const alertsFeedEl = document.getElementById("admin-alerts-feed");

  let dailyChart = null;
  let bikeMotoChart = null;
  let availChart = null;
  let activityFilter = "all";

  function computeParkingStats() {
    const s = window.BV_STATE.getOverallSlotStats();
    return {
      total: s.total,
      occupied: s.occupied,
      available: s.available,
      reserved: s.reserved,
      maintenance: s.maintenance,
      pct: s.pct,
      availPct: s.availPct,
      bikeCount: s.bicycleOccupied,
      motoCount: s.motorcycleOccupied
    };
  }

  function renderKpis() {
    const s = computeParkingStats();
    const vehicles = window.BV_STATE.getVehicles();
    const pendingCount = vehicles.filter((v) => v.status === "Pending").length;
    const openAlertsCount = window.BV_STATE.getIncidents().filter((i) => i.status !== "Resolved").length;

    const elOcc = document.getElementById("kpi-occupied-value");
    const elUtil = document.getElementById("kpi-utilization-badge");
    const elSplit = document.getElementById("kpi-veh-breakdown");
    const elAvail = document.getElementById("kpi-available-value");
    const elAvailPct = document.getElementById("kpi-available-pct");
    const elRatioBadge = document.getElementById("avail-occ-ratio-badge");
    const elStatTotal = document.getElementById("stat-total-slots");
    const elStatOcc = document.getElementById("stat-occupied-slots");
    const elStatAvail = document.getElementById("stat-available-slots");

    if (elOcc) elOcc.textContent = `${s.occupied} / ${s.total}`;
    if (elUtil) elUtil.textContent = `${s.pct}% Utilized`;
    if (elSplit) elSplit.textContent = `${s.motoCount} Moto • ${s.bikeCount} Bike`;
    if (elAvail) elAvail.textContent = s.available;
    if (elAvailPct) elAvailPct.textContent = `${s.availPct}% Free`;
    if (elRatioBadge) elRatioBadge.textContent = `${s.pct}% Full`;
    if (elStatTotal) elStatTotal.textContent = s.total;
    if (elStatOcc) elStatOcc.textContent = s.occupied;
    if (elStatAvail) elStatAvail.textContent = s.available;
    if (pendingCountEl) pendingCountEl.textContent = pendingCount;
    if (alertsCountEl) alertsCountEl.textContent = openAlertsCount;
  }

  function renderDailyEntryChart(mode = "daily") {
    if (!dailyCtx || typeof Chart === "undefined") return;
    if (dailyChart) dailyChart.destroy();

    const isHourly = mode === "hourly";
    const labels = isHourly
      ? window.BV_DATA.peakHours.map((r) => r.hour)
      : window.BV_DATA.dailyEntries.map((r) => r.day);
    const motoData = isHourly
      ? window.BV_DATA.peakHours.map((r) => r.moto)
      : window.BV_DATA.dailyEntries.map((r) => r.moto);
    const bikeData = isHourly
      ? window.BV_DATA.peakHours.map((r) => r.bike)
      : window.BV_DATA.dailyEntries.map((r) => r.bike);

    if (dailySubtitle) {
      dailySubtitle.textContent = isHourly
        ? "Today's hourly campus rush across Motorcycle Bays & Bicycle Racks"
        : "7-day campus gate entry volume (Motorcycles vs Bicycles)";
    }

    dailyChart = new Chart(dailyCtx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Motorcycles",
            data: motoData,
            backgroundColor: "#0b1f3a",
            borderRadius: 5,
            maxBarThickness: 22
          },
          {
            label: "Bicycles",
            data: bikeData,
            backgroundColor: "#60a5fa",
            borderRadius: 5,
            maxBarThickness: 22
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: { boxWidth: 12, boxHeight: 12, usePointStyle: true, pointStyle: "rectRounded", color: "#334155", font: { family: "Inter", size: 12, weight: "500" } }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#64748b", font: { family: "Inter", size: 11 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: "#eef2f6" },
            ticks: { color: "#64748b", font: { family: "Inter", size: 11 } }
          }
        }
      }
    });
  }

  function renderBikeVsMotoChart(mode = "doughnut") {
    if (!bikeMotoCtx || typeof Chart === "undefined") return;
    if (bikeMotoChart) bikeMotoChart.destroy();

    const s = computeParkingStats();

    if (mode === "zones") {
      const zones = window.BV_STATE.getZoneStats();
      if (splitSubtitle) splitSubtitle.textContent = "Bicycle vs Motorcycle occupancy separated by garage zone";
      bikeMotoChart = new Chart(bikeMotoCtx, {
        type: "bar",
        data: {
          labels: zones.map((z) => `${z.code} (${z.name.split(" ")[0]})`),
          datasets: [
            {
              label: "Motorcycles",
              data: zones.map((z) => z.motorcycleOccupied),
              backgroundColor: "#0b1f3a",
              borderRadius: 5,
              maxBarThickness: 26
            },
            {
              label: "Bicycles",
              data: zones.map((z) => z.bicycleOccupied),
              backgroundColor: "#3b82f6",
              borderRadius: 5,
              maxBarThickness: 26
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "top",
              align: "start",
              labels: { boxWidth: 12, boxHeight: 12, usePointStyle: true, pointStyle: "rectRounded", color: "#334155", font: { family: "Inter", size: 12 } }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: "#64748b", font: { family: "Inter", size: 11 } } },
            y: { beginAtZero: true, grid: { color: "#eef2f6" }, ticks: { color: "#64748b", font: { family: "Inter", size: 11 } } }
          }
        }
      });
      return;
    }

    if (splitSubtitle) splitSubtitle.textContent = `Active campus two-wheeler distribution (${s.motoCount} Motorcycles vs ${s.bikeCount} Bicycles)`;
    bikeMotoChart = new Chart(bikeMotoCtx, {
      type: "doughnut",
      data: {
        labels: ["Motorcycles", "Bicycles"],
        datasets: [
          {
            data: [s.motoCount, s.bikeCount],
            backgroundColor: ["#0b1f3a", "#60a5fa"],
            borderColor: "#ffffff",
            borderWidth: 3,
            hoverOffset: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "66%",
        plugins: {
          legend: {
            position: "bottom",
            labels: { padding: 18, boxWidth: 12, usePointStyle: true, color: "#334155", font: { family: "Inter", size: 12, weight: "600" } }
          }
        }
      }
    });
  }

  function renderAvailabilityChart() {
    if (!availCtx || typeof Chart === "undefined") return;
    if (availChart) availChart.destroy();
    const s = computeParkingStats();

    availChart = new Chart(availCtx, {
      type: "doughnut",
      data: {
        labels: ["Available Slots", "Occupied Slots", "Reserved", "Maintenance"],
        datasets: [
          {
            data: [s.available, s.occupied, s.reserved, s.maintenance],
            backgroundColor: ["#10b981", "#0b1f3a", "#f97316", "#cbd5e1"],
            borderColor: "#ffffff",
            borderWidth: 3,
            hoverOffset: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
          legend: {
            position: "bottom",
            labels: { padding: 12, boxWidth: 11, usePointStyle: true, color: "#334155", font: { family: "Inter", size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  function renderZoneBars() {
    if (!zoneBarsEl) return;
    zoneBarsEl.innerHTML = window.BV_STATE.getZoneStats()
      .map((z) => {
        const pct = z.totalSlots ? Math.round((z.occupied / z.totalSlots) * 100) : 0;
        const fillClass = pct >= 85 ? "warning" : pct >= 70 ? "" : "success";
        return `
          <div class="zone-row">
            <div class="zone-row-head">
              <div>
                <strong>${z.code}: ${z.name}</strong>
                <span class="fs-xs text-muted" style="display:block;">${z.location} &bull; ${z.vehicleType}</span>
              </div>
              <div style="text-align:right;">
                <strong class="tabular-nums">${z.occupied} Occupied &bull; <span class="text-success">${z.available} Available</span></strong>
                <span class="fs-xs text-muted" style="display:block;">${pct}% of ${z.totalSlots} slots (${z.reserved} Rsv, ${z.maintenance} Mnt)</span>
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${fillClass}" style="width:${pct}%"></div>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderRecentActivity() {
    if (!activityTbody) return;
    const logs = window.BV_STATE.getParkingLogs().filter(
      (l) => activityFilter === "all" || l.status === activityFilter
    );

    if (!logs.length) {
      activityTbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--gray-500);">No recent parking activity in this category.</td></tr>`;
      return;
    }

    activityTbody.innerHTML = logs
      .slice(0, 6)
      .map(
        (l) => `
      <tr>
        <td class="mono fw-600 text-navy">${window.BV_UI.escapeHtml(l.id)}</td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(l.riderName)}</span>
          <span class="cell-secondary mono">${window.BV_UI.escapeHtml(l.riderId)}</span>
        </td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(l.vehicle)}</span>
          <span class="cell-secondary mono">${window.BV_UI.escapeHtml(l.identifier)}</span>
        </td>
        <td>
          <span class="cell-primary mono">${window.BV_UI.escapeHtml(l.slot)} (${window.BV_UI.escapeHtml(l.zone)})</span>
          <span class="cell-secondary">${window.BV_UI.escapeHtml(l.gate)}</span>
        </td>
        <td>
          <span class="cell-primary fs-xs">${window.BV_UI.escapeHtml(l.checkIn)}</span>
          <span class="cell-secondary">Out: ${window.BV_UI.escapeHtml(l.checkOut)}</span>
        </td>
        <td class="fs-xs fw-600">${window.BV_UI.escapeHtml(l.duration)}</td>
        <td>${window.BV_UI.statusBadge(l.status)}</td>
      </tr>`
      )
      .join("");
  }

  if (activityTabs) {
    activityTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-activity-filter]");
      if (!btn) return;
      activityFilter = btn.getAttribute("data-activity-filter");
      activityTabs.querySelectorAll("[data-activity-filter]").forEach((b) => b.classList.toggle("active", b === btn));
      renderRecentActivity();
    });
  }

  function renderPendingApprovals() {
    const vehicles = window.BV_STATE.getVehicles();
    const pending = vehicles.filter((v) => v.status === "Pending");

    if (pendingCountEl) pendingCountEl.textContent = pending.length;
    if (!pendingTbody) return;

    if (!pending.length) {
      pendingTbody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align:center;padding:28px;color:var(--gray-500);">
            All vehicle pass requests have been reviewed.
          </td>
        </tr>`;
      return;
    }

    pendingTbody.innerHTML = pending
      .map(
        (v) => `
      <tr>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(v.ownerName)}</span>
          <span class="cell-secondary mono">${window.BV_UI.escapeHtml(v.ownerId)} &bull; ${window.BV_UI.escapeHtml(v.ownerRole)}</span>
        </td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(v.brand)} ${window.BV_UI.escapeHtml(v.model)}</span>
          <span class="cell-secondary mono">${window.BV_UI.escapeHtml(v.identifier)}</span>
        </td>
        <td><span class="badge badge-navy">${window.BV_UI.escapeHtml(v.zone)}</span></td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-primary btn-sm" data-approve-veh="${v.id}">Approve</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-reject-veh="${v.id}">Reject</button>
          </div>
        </td>
      </tr>`
      )
      .join("");
  }

  if (pendingTbody) {
    pendingTbody.addEventListener("click", (e) => {
      const approveBtn = e.target.closest("[data-approve-veh]");
      if (approveBtn) {
        updateVehicleStatus(approveBtn.getAttribute("data-approve-veh"), "Approved");
        return;
      }
      const rejectBtn = e.target.closest("[data-reject-veh]");
      if (rejectBtn) {
        updateVehicleStatus(rejectBtn.getAttribute("data-reject-veh"), "Rejected");
      }
    });
  }

  function updateVehicleStatus(id, status) {
    const vehicles = window.BV_STATE.getVehicles();
    const target = vehicles.find((v) => v.id === id);
    if (!target) return;
    target.status = status;
    if (status === "Approved" && target.passId.startsWith("PENDING")) {
      target.passId = window.BV_STATE.generateUniquePassId();
    } else if (status === "Rejected" && !target.rejectionReason) {
      target.rejectionReason = "Rejected by Garage Admin during review.";
    }
    window.BV_STATE.saveVehicles(vehicles);
    window.BV_STATE.pushNotification({
      title: status === "Approved" ? `QR Pass Issued: ${target.passId}` : "Vehicle Registration Rejected",
      desc: `${target.ownerName}'s ${target.brand} ${target.model} marked as ${status}.`,
      type: status === "Approved" ? "navy" : "warning",
      href: "vehicles.html"
    });
    if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
    renderPendingApprovals();
    renderKpis();
    window.BV_UI.showToast(
      status === "Approved" ? "QR Pass Approved" : "Registration Rejected",
      status === "Approved"
        ? `Generated pass ${target.passId} for ${target.ownerName}.`
        : `${target.ownerName}'s ${target.brand} ${target.model} marked as ${status}.`,
      status === "Approved" ? "success" : "warning"
    );
  }

  function renderAlertsFeed() {
    if (!alertsFeedEl) return;
    const incidents = window.BV_STATE.getIncidents().slice(0, 3);
    alertsFeedEl.innerHTML = incidents
      .map((inc) => {
        const variant = inc.severity === "High" ? "danger" : inc.severity === "Medium" ? "warning" : "navy";
        return `
          <div class="alert-banner ${variant}">
            <div class="alert-leading">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <div>
                <div class="fw-600">${window.BV_UI.escapeHtml(inc.type)}</div>
                <div class="fs-xs" style="opacity:0.9;margin-top:2px;">${window.BV_UI.escapeHtml(inc.vehicle)} &bull; ${window.BV_UI.escapeHtml(inc.zoneSlot)}</div>
                <div class="fs-xs" style="opacity:0.78;margin-top:4px;">${window.BV_UI.escapeHtml(inc.reportedAt)}</div>
              </div>
            </div>
            ${window.BV_UI.statusBadge(inc.status)}
          </div>`;
      })
      .join("");
  }

  if (entryModeSelect) {
    entryModeSelect.addEventListener("change", () => renderDailyEntryChart(entryModeSelect.value));
  }
  if (splitModeSelect) {
    splitModeSelect.addEventListener("change", () => renderBikeVsMotoChart(splitModeSelect.value));
  }

  renderKpis();
  renderDailyEntryChart("daily");
  renderBikeVsMotoChart("doughnut");
  renderAvailabilityChart();
  renderZoneBars();
  renderRecentActivity();
  renderPendingApprovals();
  renderAlertsFeed();
});

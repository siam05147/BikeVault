/* ==========================================================================
   BikeVault Parking Logs & Active Session Filter
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const tbody = document.getElementById("parking-logs-tbody");
  const tabs = document.querySelectorAll("[data-log-status]");
  const searchInput = document.getElementById("logs-search-input");
  const tabsBar = document.getElementById("logs-status-tabs");
  let activeStatus = "all";

  function renderLogs() {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const logs = window.BV_STATE.getParkingLogs().filter((l) => {
      if (activeStatus === "Active") {
        if (l.status !== "Active" && l.status !== "Overstay") return false;
      } else if (activeStatus !== "all" && l.status !== activeStatus) {
        return false;
      }
      if (
        q &&
        !`${l.id} ${l.passId} ${l.riderName} ${l.riderId} ${l.vehicle} ${l.identifier} ${l.slot}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (!logs.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:30px;color:var(--gray-500);">No parking logs match your current filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = logs
      .map(
        (l) => `
      <tr>
        <td>
          <span class="mono fw-600 text-navy">${window.BV_UI.escapeHtml(l.id)}</span>
          <span class="cell-secondary mono">${window.BV_UI.escapeHtml(l.passId)}</span>
        </td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(l.riderName)}</span>
          <span class="cell-secondary mono">${window.BV_UI.escapeHtml(l.riderId)}</span>
        </td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(l.vehicle)}</span>
          <span class="cell-secondary mono">${window.BV_UI.escapeHtml(l.identifier)}</span>
        </td>
        <td>
          <span class="cell-primary mono">${window.BV_UI.escapeHtml(l.slot)} &bull; ${window.BV_UI.escapeHtml(l.zone)}</span>
          <span class="cell-secondary">${window.BV_UI.escapeHtml(l.gate)}</span>
        </td>
        <td class="fs-xs">${window.BV_UI.escapeHtml(l.checkIn)}</td>
        <td class="fs-xs">${window.BV_UI.escapeHtml(l.checkOut)}</td>
        <td class="fs-xs fw-600">${window.BV_UI.escapeHtml(l.duration)}</td>
        <td>${window.BV_UI.statusBadge(l.status)}</td>
      </tr>`
      )
      .join("");
  }

  if (tabsBar) {
    tabsBar.addEventListener("click", (e) => {
      const t = e.target.closest("[data-log-status]");
      if (!t) return;
      tabs.forEach((b) => b.classList.remove("active"));
      t.classList.add("active");
      activeStatus = t.getAttribute("data-log-status");
      renderLogs();
    });
  }

  if (searchInput) {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q");
    if (initialQ) searchInput.value = initialQ;
    searchInput.addEventListener("input", renderLogs);
  }
  renderLogs();
});

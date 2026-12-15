/* ==========================================================================
   BikeVault Analytics, Alerts & Reports Controller (Stage 7)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const monthSelect = document.getElementById("report-month-select");
  const dateFromInput = document.getElementById("report-date-from");
  const dateToInput = document.getElementById("report-date-to");
  const zoneFilterSelect = document.getElementById("report-zone-filter");
  const resetFiltersBtn = document.getElementById("btn-reset-report-filters");

  const periodLabel = document.getElementById("report-period-label");
  const generatedDateEl = document.getElementById("report-generated-date");

  const dailyCheckinsEl = document.getElementById("rep-daily-checkins");
  const dailyCheckoutsEl = document.getElementById("rep-daily-checkouts");
  const totalCheckinsEl = document.getElementById("rep-total-checkins");
  const filteredLogsNoteEl = document.getElementById("rep-filtered-logs-note");
  const liveUtilEl = document.getElementById("rep-live-util");
  const liveSlotsSubEl = document.getElementById("rep-live-slots-sub");
  const secFlagsEl = document.getElementById("rep-security-flags");
  const secBreakdownEl = document.getElementById("rep-security-breakdown");

  const zonesTbody = document.getElementById("report-zones-tbody");
  const logsTbody = document.getElementById("report-logs-tbody");
  const auditTbody = document.getElementById("report-audit-tbody");
  const logsCountEl = document.getElementById("rep-logs-count");
  const incCountEl = document.getElementById("rep-inc-count");

  const exportPdfBtn = document.getElementById("btn-export-pdf");
  const printBtn = document.getElementById("btn-print-report");
  const exportCsvBtn = document.getElementById("btn-export-csv");

  const dailyCtx = document.getElementById("chart-report-daily");
  const peakCtx = document.getElementById("chart-report-peak");
  const usageCtx = document.getElementById("chart-report-usage");
  const zonesCtx = document.getElementById("chart-report-zones");

  let chartDaily = null;
  let chartPeak = null;
  let chartUsage = null;
  let chartZones = null;

  if (generatedDateEl) {
    generatedDateEl.textContent = `Generated: ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`;
  }

  function applyPresetDates(preset) {
    const todayIso = new Date().toISOString().slice(0, 10);
    if (!dateFromInput || !dateToInput) return;

    if (preset === "Today Only") {
      dateFromInput.value = todayIso;
      dateToInput.value = todayIso;
    } else if (preset === "Last 7 Days") {
      const weekAgo = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
      dateFromInput.value = weekAgo;
      dateToInput.value = todayIso;
    } else if (preset === "November 2026") {
      dateFromInput.value = "2026-11-01";
      dateToInput.value = "2026-11-30";
    } else if (preset === "October 2026") {
      dateFromInput.value = "2026-10-01";
      dateToInput.value = "2026-10-31";
    } else if (preset === "September 2026") {
      dateFromInput.value = "2026-09-01";
      dateToInput.value = "2026-09-30";
    } else {
      dateFromInput.value = "2026-11-01";
      dateToInput.value = "2026-12-31";
    }
  }

  function getFilteredData() {
    const from = dateFromInput ? dateFromInput.value : "";
    const to = dateToInput ? dateToInput.value : "";
    const zoneFilter = zoneFilterSelect ? zoneFilterSelect.value : "all";

    const allZones = window.BV_STATE.getZoneStats();
    const zones = zoneFilter === "all" ? allZones : allZones.filter((z) => z.code === zoneFilter);

    const logs = window.BV_STATE.getParkingLogs().filter((l) => {
      if (zoneFilter !== "all" && l.zone !== zoneFilter) return false;
      const iso = window.BV_STATE.parseRecordIsoDate(l.isoDate || l.checkIn);
      if (from && iso < from) return false;
      if (to && iso > to) return false;
      return true;
    });

    const incidents = window.BV_STATE.getIncidents().filter((i) => {
      if (zoneFilter !== "all" && !String(i.zoneSlot || "").includes(zoneFilter)) return false;
      const iso = window.BV_STATE.parseRecordIsoDate(i.isoDate || i.reportedAt);
      if (from && iso < from) return false;
      if (to && iso > to) return false;
      return true;
    });

    const gate = window.BV_STATE.getGateCounters();
    const overall = window.BV_STATE.getOverallSlotStats();

    return { from, to, zoneFilter, zones, logs, incidents, gate, overall };
  }

  function computePeriodCheckInCount(preset, data) {
    const extraGate = Math.max(0, data.gate.checkIns - 184);
    const baseByPreset = {
      "October 2026": 6310,
      "September 2026": 5945,
      "November 2026": 6842 + extraGate,
      "Last 7 Days": 1280 + extraGate + data.logs.length,
      "Today Only": data.gate.checkIns,
      "All Active (Nov–Dec 2026)": 6842 + extraGate + Math.max(0, data.logs.length - 7)
    };
    let val = baseByPreset[preset] ?? 6842 + extraGate;
    if (data.zoneFilter === "Zone A") val = Math.round(val * 0.34);
    if (data.zoneFilter === "Zone B") val = Math.round(val * 0.51);
    if (data.zoneFilter === "Zone C") val = Math.round(val * 0.15);
    return val;
  }

  function renderKpis(data) {
    const preset = monthSelect ? monthSelect.value : "All Active (Nov–Dec 2026)";
    if (periodLabel) periodLabel.textContent = preset;

    const totalSlots = data.zones.reduce((s, z) => s + z.totalSlots, 0);
    const occSlots = data.zones.reduce((s, z) => s + z.occupied, 0);
    const utilPct = totalSlots ? ((occSlots / totalSlots) * 100).toFixed(1) : "0.0";

    const periodCount = computePeriodCheckInCount(preset, data);
    const resolvedInc = data.incidents.filter((i) => i.status === "Resolved").length;
    const openInc = data.incidents.filter((i) => i.status !== "Resolved").length;

    if (dailyCheckinsEl) dailyCheckinsEl.textContent = data.gate.checkIns.toLocaleString();
    if (dailyCheckoutsEl) dailyCheckoutsEl.textContent = `${data.gate.checkOuts} check-outs today`;
    if (totalCheckinsEl) totalCheckinsEl.textContent = periodCount.toLocaleString();
    if (filteredLogsNoteEl) filteredLogsNoteEl.textContent = `${data.logs.length} detailed session logs in range`;
    if (liveUtilEl) liveUtilEl.textContent = `${utilPct}%`;
    if (liveSlotsSubEl) liveSlotsSubEl.textContent = `${occSlots} / ${totalSlots} slots occupied`;
    if (secFlagsEl) secFlagsEl.textContent = data.incidents.length;
    if (secBreakdownEl) secBreakdownEl.textContent = `${resolvedInc} resolved • ${openInc} active`;
  }

  function renderCharts(data) {
    if (typeof Chart === "undefined") return;

    const zoneScale =
      data.zoneFilter === "Zone A" ? 0.34 : data.zoneFilter === "Zone B" ? 0.51 : data.zoneFilter === "Zone C" ? 0.15 : 1;

    // 1. Daily Parking Statistics
    if (dailyCtx) {
      if (chartDaily) chartDaily.destroy();
      const extraToday = Math.max(0, data.gate.checkIns - 184);
      const dailyLabels = window.BV_DATA.dailyEntries.map((d) => d.day);
      const motoSeries = window.BV_DATA.dailyEntries.map((d, idx) =>
        Math.round((d.moto + (idx === 1 ? extraToday : 0)) * (data.zoneFilter === "Zone A" ? 0 : zoneScale))
      );
      const bikeSeries = window.BV_DATA.dailyEntries.map((d) =>
        Math.round(d.bike * (data.zoneFilter === "Zone B" ? 0 : zoneScale))
      );

      chartDaily = new Chart(dailyCtx, {
        type: "bar",
        data: {
          labels: dailyLabels,
          datasets: [
            { label: "Motorcycles", data: motoSeries, backgroundColor: "#0b1f3a", borderRadius: 4, maxBarThickness: 18 },
            { label: "Bicycles", data: bikeSeries, backgroundColor: "#60a5fa", borderRadius: 4, maxBarThickness: 18 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom", labels: { boxWidth: 11, usePointStyle: true } } },
          scales: {
            x: { grid: { display: false }, ticks: { color: "#64748b", font: { size: 11 } } },
            y: { beginAtZero: true, grid: { color: "#eef2f6" }, ticks: { color: "#64748b", font: { size: 11 } } }
          }
        }
      });
    }

    // 2. Peak-Hour Parking Analysis
    if (peakCtx) {
      if (chartPeak) chartPeak.destroy();
      const labels = window.BV_DATA.peakHours.map((p) => p.hour);
      const motoPeak = window.BV_DATA.peakHours.map((p) =>
        Math.round(p.moto * (data.zoneFilter === "Zone A" ? 0 : zoneScale))
      );
      const bikePeak = window.BV_DATA.peakHours.map((p) =>
        Math.round(p.bike * (data.zoneFilter === "Zone B" ? 0 : zoneScale))
      );

      chartPeak = new Chart(peakCtx, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Motorcycles",
              data: motoPeak,
              borderColor: "#0b1f3a",
              backgroundColor: "rgba(11, 31, 58, 0.12)",
              fill: true,
              tension: 0.35,
              pointRadius: 3
            },
            {
              label: "Bicycles",
              data: bikePeak,
              borderColor: "#2563ab",
              backgroundColor: "rgba(96, 165, 250, 0.16)",
              fill: true,
              tension: 0.35,
              pointRadius: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom", labels: { boxWidth: 11, usePointStyle: true } } },
          scales: {
            x: { grid: { display: false }, ticks: { color: "#64748b", font: { size: 10.5 } } },
            y: { beginAtZero: true, grid: { color: "#eef2f6" }, ticks: { color: "#64748b", font: { size: 10.5 } } }
          }
        }
      });
    }

    // 3. Bicycle vs Motorcycle Usage (Real shared slots + registered fleet)
    if (usageCtx) {
      if (chartUsage) chartUsage.destroy();
      const motoActive = data.zones.reduce((sum, z) => sum + z.motorcycleOccupied, 0);
      const bikeActive = data.zones.reduce((sum, z) => sum + z.bicycleOccupied, 0);
      const usageSub = document.getElementById("rep-usage-sub");
      if (usageSub) {
        usageSub.textContent = `${motoActive} Motorcycles vs ${bikeActive} Bicycles currently parked`;
      }

      chartUsage = new Chart(usageCtx, {
        type: "doughnut",
        data: {
          labels: ["Motorcycles", "Bicycles"],
          datasets: [
            {
              data: [motoActive, bikeActive],
              backgroundColor: ["#0b1f3a", "#60a5fa"],
              borderColor: "#ffffff",
              borderWidth: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "65%",
          plugins: { legend: { position: "bottom", labels: { boxWidth: 11, usePointStyle: true } } }
        }
      });
    }

    // 4. Garage Zone Utilization (Real live slot counts)
    if (zonesCtx) {
      if (chartZones) chartZones.destroy();
      chartZones = new Chart(zonesCtx, {
        type: "bar",
        data: {
          labels: data.zones.map((z) => z.code),
          datasets: [
            { label: "Occupied", data: data.zones.map((z) => z.occupied), backgroundColor: "#0b1f3a", borderRadius: 3 },
            { label: "Available", data: data.zones.map((z) => z.available), backgroundColor: "#10b981", borderRadius: 3 },
            { label: "Reserved", data: data.zones.map((z) => z.reserved), backgroundColor: "#f97316", borderRadius: 3 },
            { label: "Maintenance", data: data.zones.map((z) => z.maintenance), backgroundColor: "#cbd5e1", borderRadius: 3 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom", labels: { boxWidth: 10, usePointStyle: true } } },
          scales: {
            x: { stacked: true, grid: { display: false }, ticks: { color: "#64748b", font: { size: 11 } } },
            y: { stacked: true, beginAtZero: true, grid: { color: "#eef2f6" }, ticks: { color: "#64748b", font: { size: 11 } } }
          }
        }
      });
    }
  }

  function renderTables(data) {
    if (zonesTbody) {
      zonesTbody.innerHTML = data.zones
        .map((z) => {
          const pct = z.totalSlots ? Math.round((z.occupied / z.totalSlots) * 100) : 0;
          return `
            <tr>
              <td>
                <span class="cell-primary">${window.BV_UI.escapeHtml(z.code)}: ${window.BV_UI.escapeHtml(z.name)}</span>
                <span class="cell-secondary">${window.BV_UI.escapeHtml(z.location)}</span>
              </td>
              <td>${window.BV_UI.escapeHtml(z.vehicleType)}</td>
              <td class="mono fw-600">${z.totalSlots}</td>
              <td class="mono text-success fw-600">${z.available}</td>
              <td class="tabular-nums">${z.occupied} (${pct}%)</td>
              <td class="mono">${z.reserved} / ${z.maintenance}</td>
              <td class="mono">${z.overstay}</td>
            </tr>`;
        })
        .join("");
    }

    if (logsCountEl) logsCountEl.textContent = data.logs.length;
    if (logsTbody) {
      logsTbody.innerHTML = data.logs.length
        ? data.logs
            .slice(0, 8)
            .map(
              (l) => `
            <tr>
              <td>
                <span class="mono fw-600 text-navy">${window.BV_UI.escapeHtml(l.id)}</span>
                <span class="cell-secondary mono">${window.BV_UI.escapeHtml(l.slot)} (${window.BV_UI.escapeHtml(l.zone)})</span>
              </td>
              <td>
                <span class="cell-primary">${window.BV_UI.escapeHtml(l.riderName)}</span>
                <span class="cell-secondary">${window.BV_UI.escapeHtml(l.vehicle)}</span>
              </td>
              <td class="fs-xs">${window.BV_UI.escapeHtml(l.checkIn)}</td>
              <td>${window.BV_UI.statusBadge(l.status)}</td>
            </tr>`
            )
            .join("")
        : `<tr><td colspan="4" style="text-align:center;padding:20px;color:var(--gray-500);">No parking logs match this date/zone filter.</td></tr>`;
    }

    if (incCountEl) incCountEl.textContent = data.incidents.length;
    if (auditTbody) {
      auditTbody.innerHTML = data.incidents.length
        ? data.incidents
            .slice(0, 8)
            .map(
              (inc) => `
            <tr>
              <td>
                <span class="mono fw-600 text-navy">${window.BV_UI.escapeHtml(inc.id)}</span>
                <span class="cell-secondary">${window.BV_UI.escapeHtml(inc.type)}</span>
              </td>
              <td>
                <span class="cell-primary">${window.BV_UI.escapeHtml(inc.vehicle)}</span>
                <span class="cell-secondary mono">${window.BV_UI.escapeHtml(inc.zoneSlot)}</span>
              </td>
              <td class="fs-xs">${window.BV_UI.escapeHtml(inc.reportedAt)}</td>
              <td>${window.BV_UI.statusBadge(inc.status)}</td>
            </tr>`
            )
            .join("")
        : `<tr><td colspan="4" style="text-align:center;padding:20px;color:var(--gray-500);">No security incidents match this date/zone filter.</td></tr>`;
    }
  }

  function renderAll() {
    const data = getFilteredData();
    renderKpis(data);
    renderCharts(data);
    renderTables(data);
  }

  function exportCsv(data) {
    const esc = window.BV_UI.escapeCsvCell;
    const lines = [];
    lines.push(["BikeVault Analytics & Audit Export", periodLabel ? periodLabel.textContent : "", `Filter: ${data.from} to ${data.to}`, `Zone: ${data.zoneFilter}`].map(esc).join(","));
    lines.push("");
    lines.push(["ZONE UTILIZATION SUMMARY"].map(esc).join(","));
    lines.push(["Zone", "Name", "Category", "Total Slots", "Available", "Occupied", "Reserved", "Maintenance", "Overstays"].map(esc).join(","));
    data.zones.forEach((z) => {
      lines.push([z.code, z.name, z.vehicleType, z.totalSlots, z.available, z.occupied, z.reserved, z.maintenance, z.overstay].map(esc).join(","));
    });

    lines.push("");
    lines.push(["PARKING SESSIONS"].map(esc).join(","));
    lines.push(["Log ID", "Pass ID", "Rider", "DIU ID", "Vehicle", "Type", "Plate/Frame", "Zone", "Slot", "Check-In", "Check-Out", "Status"].map(esc).join(","));
    data.logs.forEach((l) => {
      lines.push([l.id, l.passId, l.riderName, l.riderId, l.vehicle, l.vehicleType, l.identifier, l.zone, l.slot, l.checkIn, l.checkOut, l.status].map(esc).join(","));
    });

    lines.push("");
    lines.push(["SECURITY & OVERSTAY INCIDENTS"].map(esc).join(","));
    lines.push(["Incident ID", "Type", "Severity", "Vehicle", "Rider", "Location", "Reported At", "Status"].map(esc).join(","));
    data.incidents.forEach((i) => {
      lines.push([i.id, i.type, i.severity, i.vehicle, i.rider, i.zoneSlot, i.reportedAt, i.status].map(esc).join(","));
    });

    const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BikeVault-Analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    window.BV_UI.showToast("CSV Exported", `Downloaded analytics, ${data.logs.length} logs, and ${data.incidents.length} incidents.`, "success");
  }

  function exportPdf(data) {
    if (window.jspdf && typeof window.jspdf.jsPDF === "function") {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();

      // Navy Header
      doc.setFillColor(11, 31, 58);
      doc.rect(0, 0, pageW, 74, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      doc.text("BikeVault — Campus Garage Audit Report", 40, 34);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(191, 219, 254);
      doc.text(`Daffodil International University  |  Period: ${periodLabel ? periodLabel.textContent : ""}  |  Zone: ${data.zoneFilter}`, 40, 54);

      let y = 104;
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Executive Summary", 40, y);
      y += 18;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const totalSlots = data.zones.reduce((s, z) => s + z.totalSlots, 0);
      const occSlots = data.zones.reduce((s, z) => s + z.occupied, 0);
      const availSlots = data.zones.reduce((s, z) => s + z.available, 0);
      const motoCount = data.zones.reduce((s, z) => s + z.motorcycleOccupied, 0);
      const bikeCount = data.zones.reduce((s, z) => s + z.bicycleOccupied, 0);

      doc.text(`• Daily Gate Check-Ins: ${data.gate.checkIns}   |   Daily Check-Outs: ${data.gate.checkOuts}`, 44, y);
      y += 16;
      doc.text(`• Garage Occupancy: ${occSlots} / ${totalSlots} Occupied (${availSlots} Available)`, 44, y);
      y += 16;
      doc.text(`• Active Fleet Split: ${motoCount} Motorcycles vs ${bikeCount} Bicycles`, 44, y);
      y += 16;
      doc.text(`• Filtered Parking Sessions: ${data.logs.length}   |   Security & Overstay Incidents: ${data.incidents.length}`, 44, y);
      y += 26;

      // Zone Utilization Section
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Zone-by-Zone Utilization", 40, y);
      y += 18;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      data.zones.forEach((z) => {
        const pct = z.totalSlots ? Math.round((z.occupied / z.totalSlots) * 100) : 0;
        doc.text(
          `${z.code} (${z.name}): ${z.occupied}/${z.totalSlots} occupied (${pct}%), ${z.available} available, ${z.reserved} reserved, ${z.maintenance} maint, ${z.overstay} overstays`,
          44,
          y
        );
        y += 16;
      });

      y += 14;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Security, Overstay & Lost Pass Audit", 40, y);
      y += 18;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      if (!data.incidents.length) {
        doc.text("No security incidents recorded in the selected date/zone filter.", 44, y);
      } else {
        data.incidents.slice(0, 10).forEach((inc) => {
          if (y > 760) {
            doc.addPage();
            y = 50;
          }
          doc.text(`${inc.id} [${inc.status}] ${inc.type} — ${inc.vehicle} (${inc.zoneSlot})`, 44, y);
          y += 15;
        });
      }

      const filename = `BikeVault-Audit-Report-${new Date().toISOString().slice(0, 10)}.pdf`;
      doc.save(filename);
      window.BV_UI.showToast("PDF Report Generated", `Downloaded ${filename}`, "success");
      return;
    }

    window.BV_UI.showToast("Preparing Print PDF", "Opening browser Print / Save-as-PDF dialog...", "navy");
    setTimeout(() => window.print(), 250);
  }

  if (monthSelect) {
    monthSelect.addEventListener("change", () => {
      applyPresetDates(monthSelect.value);
      renderAll();
    });
  }
  if (dateFromInput) dateFromInput.addEventListener("change", renderAll);
  if (dateToInput) dateToInput.addEventListener("change", renderAll);
  if (zoneFilterSelect) zoneFilterSelect.addEventListener("change", renderAll);

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      if (monthSelect) monthSelect.value = "All Active (Nov–Dec 2026)";
      if (zoneFilterSelect) zoneFilterSelect.value = "all";
      applyPresetDates("All Active (Nov–Dec 2026)");
      renderAll();
      window.BV_UI.showToast("Filters Reset", "Showing all active campus analytics.", "navy");
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", () => exportCsv(getFilteredData()));
  }
  if (exportPdfBtn) {
    exportPdfBtn.addEventListener("click", () => exportPdf(getFilteredData()));
  }
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  renderAll();
});

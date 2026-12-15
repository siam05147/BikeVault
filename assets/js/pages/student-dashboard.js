/* ==========================================================================
   BikeVault Student / Faculty Rider Dashboard Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const selectEl = document.getElementById("student-pass-select");
  const qrBoxEl = document.getElementById("student-qr-box");
  const titleEl = document.getElementById("qr-pass-vehicle-title");
  const passIdEl = document.getElementById("qr-pass-id");
  const statusEl = document.getElementById("qr-pass-status");
  const typeEl = document.getElementById("qr-pass-type");
  const identLabelEl = document.getElementById("qr-pass-ident-label");
  const identEl = document.getElementById("qr-pass-ident");
  const zoneEl = document.getElementById("qr-pass-zone");
  const ownerEl = document.getElementById("qr-pass-owner");

  const zoneCardsEl = document.getElementById("student-zone-cards");
  const myVehiclesEl = document.getElementById("student-vehicles-list");
  const historyTbody = document.getElementById("student-history-tbody");

  const roleCfg = window.BV_STATE.getRoleConfig();
  const riderId = roleCfg.user.id || "STU-DEMO-01";
  const welcomeNameEl = document.getElementById("student-welcome-name");
  const welcomeIdEl = document.getElementById("student-welcome-id");
  if (welcomeNameEl) welcomeNameEl.textContent = `Welcome back, ${roleCfg.user.name}`;
  if (welcomeIdEl) welcomeIdEl.textContent = riderId;

  const allVehicles = window.BV_STATE.getVehicles();
  const myVehicles = allVehicles.filter((v) => v.ownerId === riderId);
  const approvedVehicles = myVehicles.filter((v) => v.status === "Approved");
  let activeVehicle = approvedVehicles[0] || null;

  const activeBannerEl = document.getElementById("student-active-banner");
  const parkedVehicle = myVehicles.find((v) => v.parkedState === "Checked In" || v.parkedState === "Overstay");
  if (activeBannerEl) {
    if (!parkedVehicle) {
      activeBannerEl.style.display = "none";
    } else {
      activeBannerEl.style.display = "flex";
      const titleDiv = activeBannerEl.querySelector(".fw-600");
      const subDiv = activeBannerEl.querySelector(".fs-xs");
      if (titleDiv) {
        titleDiv.innerHTML = `Active Campus Parking Session: Slot <span class="mono">${window.BV_UI.escapeHtml(parkedVehicle.slot)}</span> (${window.BV_UI.escapeHtml(parkedVehicle.zone)})`;
      }
      if (subDiv) {
        subDiv.innerHTML = `${window.BV_UI.escapeHtml(parkedVehicle.brand)} ${window.BV_UI.escapeHtml(parkedVehicle.model)} (<span class="mono">${window.BV_UI.escapeHtml(parkedVehicle.identifier)}</span>) checked in at ${window.BV_UI.escapeHtml(parkedVehicle.checkInTime || "Today")}. Present your QR pass to the gate attendant on exit.`;
      }
    }
  }

  function renderQRPass(v) {
    if (!v) return;
    activeVehicle = v;
    if (titleEl) titleEl.textContent = `${v.brand} ${v.model}`;
    if (passIdEl) passIdEl.textContent = v.passId;
    if (statusEl) statusEl.textContent = v.slot ? `${v.parkedState} (${v.slot})` : v.parkedState;
    if (typeEl) typeEl.textContent = v.type;
    if (identLabelEl) identLabelEl.textContent = v.identifierLabel;
    if (identEl) identEl.textContent = v.identifier;
    if (zoneEl) zoneEl.textContent = v.zone;
    if (ownerEl) ownerEl.textContent = v.ownerName || roleCfg.user.name;
    if (qrBoxEl && window.renderPassQR) {
      window.renderPassQR(qrBoxEl, window.buildPassQrPayload(v), 128);
    }
  }

  if (selectEl && approvedVehicles.length) {
    selectEl.innerHTML = approvedVehicles
      .map((v) => `<option value="${window.BV_UI.escapeHtml(v.id)}" style="color:#0f172a;">${window.BV_UI.escapeHtml(v.type)}: ${window.BV_UI.escapeHtml(v.brand)} ${window.BV_UI.escapeHtml(v.model)}</option>`)
      .join("");
    selectEl.addEventListener("change", () => {
      const next = approvedVehicles.find((v) => v.id === selectEl.value);
      if (next) renderQRPass(next);
    });
    renderQRPass(approvedVehicles[0]);
  } else if (selectEl) {
    selectEl.innerHTML = `<option value="" style="color:#0f172a;">${myVehicles.length ? "Pending Admin Approval" : "No Vehicles Registered"}</option>`;
    if (titleEl) titleEl.textContent = myVehicles.length ? "Pass Pending Approval" : "No Active Parking Pass";
    if (passIdEl) passIdEl.textContent = myVehicles.length ? "PENDING" : "UNREGISTERED";
    if (statusEl) statusEl.textContent = myVehicles.length ? "Awaiting Admin review" : "Register a bike first";
    if (typeEl) typeEl.textContent = "—";
    if (identEl) identEl.textContent = "—";
    if (zoneEl) zoneEl.textContent = "—";
    if (ownerEl) ownerEl.textContent = roleCfg.user.name;
    if (qrBoxEl && window.renderPassQR) {
      window.renderPassQR(qrBoxEl, `BIKEVAULT|UNREGISTERED|ID:${riderId}`, 128);
    }
  }

  // Enlarge QR modal
  const enlargeBtn = document.getElementById("btn-enlarge-qr");
  if (enlargeBtn) {
    enlargeBtn.addEventListener("click", () => {
      if (!activeVehicle) {
        window.BV_UI.showToast("No Vehicle Pass", "Register a vehicle first to generate your QR pass.", "warning");
        return;
      }
      window.renderPassQR(document.getElementById("modal-qr-canvas"), window.buildPassQrPayload(activeVehicle), 220);
      document.getElementById("modal-qr-passid").textContent = activeVehicle.passId;
      document.getElementById("modal-qr-veh").textContent = `${activeVehicle.brand} ${activeVehicle.model} • ${activeVehicle.identifier}`;
      window.BV_UI.openModal("modal-enlarge-qr");
    });
  }

  const downloadPassBtn = document.getElementById("btn-download-pass");
  const modalDownloadBtn = document.getElementById("btn-modal-download-pass");
  [downloadPassBtn, modalDownloadBtn].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (!activeVehicle) {
        window.BV_UI.showToast("No Pass Available", "Register and approve a vehicle pass to download.", "warning");
        return;
      }
      window.downloadParkingPassPNG(activeVehicle);
    });
  });

  const printPassBtn = document.getElementById("btn-print-pass");
  const modalPrintBtn = document.getElementById("btn-modal-print-pass");
  [printPassBtn, modalPrintBtn].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (!activeVehicle) {
        window.BV_UI.showToast("No Pass Available", "Register a vehicle pass first before printing.", "warning");
        return;
      }
      window.printParkingPass(activeVehicle);
    });
  });

  const copyBtn = document.getElementById("btn-copy-pass");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      if (!activeVehicle) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(activeVehicle.passId).catch(() => {});
      }
      window.BV_UI.showToast("Pass ID Copied", `${activeVehicle.passId} copied to clipboard.`, "success");
    });
  }

  // Live Zone Cards (shared slot data)
  if (zoneCardsEl) {
    zoneCardsEl.innerHTML = window.BV_STATE.getZoneStats()
      .map((z) => {
        const pct = z.totalSlots ? Math.round((z.occupied / z.totalSlots) * 100) : 0;
        const badgeCls = pct >= 85 ? "badge-warning" : "badge-success";
        const barCls = pct >= 85 ? "warning" : "success";
        return `
          <div style="border:1px solid var(--border-color);border-radius:var(--radius-md);padding:14px;background:var(--bg-subtle);display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
              <div>
                <div class="fw-600 text-navy fs-sm">${window.BV_UI.escapeHtml(z.code)}: ${window.BV_UI.escapeHtml(z.name)}</div>
                <div class="fs-xs text-muted">${window.BV_UI.escapeHtml(z.location)}</div>
              </div>
              <span class="badge ${badgeCls}">${z.available} Available</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${barCls}" style="width:${pct}%"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--gray-500);">
              <span>${window.BV_UI.escapeHtml(z.vehicleType)}</span>
              <span class="tabular-nums">${z.occupied} / ${z.totalSlots} occupied</span>
            </div>
          </div>`;
      })
      .join("");
  }

  // My Vehicles summary
  if (myVehiclesEl) {
    myVehiclesEl.innerHTML = myVehicles.length
      ? myVehicles
          .map(
            (v) => `
        <div style="border:1px solid var(--border-color);border-radius:var(--radius-md);padding:13px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;align-items:center;gap:11px;min-width:0;">
            ${(() => {
              const safePhoto = window.BV_UI.sanitizeImageDataUrl(v.photoDataUrl);
              return safePhoto
                ? `<img src="${safePhoto}" alt="${window.BV_UI.escapeHtml(v.brand)} photo" class="veh-thumb" />`
                : `<div class="veh-thumb-placeholder">${v.type === "Bicycle" ? "BIKE" : "MOTO"}</div>`;
            })()}
            <div style="min-width:0;">
              <div class="fw-600 text-navy fs-sm">${window.BV_UI.escapeHtml(v.brand)} ${window.BV_UI.escapeHtml(v.model)}</div>
              <div class="fs-xs text-muted">${window.BV_UI.escapeHtml(v.type)} &bull; ${window.BV_UI.escapeHtml(v.color)}</div>
              <div class="fs-xs mono text-muted" style="margin-top:3px;">${window.BV_UI.escapeHtml(v.identifier)}</div>
              ${v.status === "Rejected" && v.rejectionReason ? `<div class="fs-xs text-danger" style="margin-top:2px;">Reason: ${window.BV_UI.escapeHtml(v.rejectionReason)}</div>` : ""}
            </div>
          </div>
          <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex-shrink:0;">
            ${window.BV_UI.statusBadge(v.status === "Approved" ? v.parkedState : v.status)}
            <span class="fs-xs mono text-muted">${window.BV_UI.escapeHtml(v.passId)}</span>
          </div>
        </div>`
          )
          .join("")
      : `<div style="padding:18px;text-align:center;border:1px dashed var(--border-strong);border-radius:var(--radius-md);">
           <div class="fw-600 text-navy fs-sm">No two-wheelers registered yet</div>
           <div class="fs-xs text-muted" style="margin:4px 0 10px;">Add your bicycle or motorcycle to request a digital QR pass.</div>
           <a href="vehicles.html" class="btn btn-primary btn-sm">Register First Vehicle</a>
         </div>`;
  }

  // Recent Parking History for student
  if (historyTbody) {
    const myLogs = window.BV_STATE.getParkingLogs().filter((l) => l.riderId === riderId);
    historyTbody.innerHTML = myLogs.length
      ? myLogs
          .map(
            (l) => `
        <tr>
          <td>
            <span class="cell-primary mono">${window.BV_UI.escapeHtml(l.slot)} (${window.BV_UI.escapeHtml(l.zone)})</span>
            <span class="cell-secondary">${window.BV_UI.escapeHtml(l.gate)}</span>
          </td>
          <td>
            <span class="cell-primary">${window.BV_UI.escapeHtml(l.vehicle)}</span>
            <span class="cell-secondary">${window.BV_UI.escapeHtml(l.vehicleType)}</span>
          </td>
          <td>
            <span class="cell-primary fs-xs">${window.BV_UI.escapeHtml(l.checkIn)}</span>
            <span class="cell-secondary">Out: ${window.BV_UI.escapeHtml(l.checkOut)}</span>
          </td>
          <td class="fs-xs fw-600">${window.BV_UI.escapeHtml(l.duration)}</td>
          <td>${window.BV_UI.statusBadge(l.status)}</td>
        </tr>`
          )
          .join("")
      : `<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--gray-500);">No campus parking sessions recorded for your account yet.</td></tr>`;
  }
});

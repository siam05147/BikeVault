/* ==========================================================================
   BikeVault Gate Attendant Console Logic (Stage 6: Camera/Upload/Manual QR + Sessions)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const scanForm = document.getElementById("gate-scan-form");
  const scanInput = document.getElementById("gate-scan-input");
  const verifyPanel = document.getElementById("gate-verify-panel");
  const statusPill = document.getElementById("verify-status-pill");
  const feedEl = document.getElementById("gate-activity-feed");
  const sessionsTbody = document.getElementById("gate-active-sessions-tbody");
  const sessionSearchInput = document.getElementById("gate-session-search");
  const checkinsEl = document.getElementById("gate-checkins-count");
  const checkoutsEl = document.getElementById("gate-checkouts-count");

  const cameraBtn = document.getElementById("btn-toggle-camera");
  const stopCameraBtn = document.getElementById("btn-stop-camera");
  const cameraPanel = document.getElementById("gate-camera-panel");
  const cameraVideo = document.getElementById("gate-camera-video");
  const cameraStatus = document.getElementById("gate-camera-status");
  const fallbackUploadBtn = document.getElementById("btn-camera-fallback-upload");

  const uploadBtn = document.getElementById("btn-upload-qr");
  const uploadInput = document.getElementById("gate-qr-upload");
  const uploadStatusWrap = document.getElementById("gate-upload-status");
  const uploadThumb = document.getElementById("gate-upload-thumb");
  const uploadTitle = document.getElementById("gate-upload-title");
  const uploadMeta = document.getElementById("gate-upload-meta");

  let cameraStream = null;
  let cameraRafId = null;

  function renderGateCounters() {
    const c = window.BV_STATE.getGateCounters();
    if (checkinsEl) checkinsEl.textContent = c.checkIns;
    if (checkoutsEl) checkoutsEl.textContent = c.checkOuts;
  }

  function parseScannedCode(raw) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) return "";
    const passMatch = trimmed.match(/PASS:([^|\s]+)/i);
    if (passMatch && passMatch[1]) return passMatch[1].trim();
    return trimmed;
  }

  function syncSidebarCampusCounter() {
    const overall = window.BV_STATE.getOverallSlotStats();
    const metaSpan = document.querySelector(".sidebar-campus-meta span");
    if (metaSpan) {
      metaSpan.textContent = `${overall.occupied} / ${overall.total} Slots Occupied`;
    }
  }

  function updateZoneKpis() {
    const zones = window.BV_STATE.getZoneStats();
    const zoneB = zones.find((z) => z.id === "zone-b");
    const zoneA = zones.find((z) => z.id === "zone-a");
    const openMotoEl = document.getElementById("gate-open-moto");
    const metaMotoEl = document.getElementById("gate-moto-meta");
    const openBikeEl = document.getElementById("gate-open-bike");
    const metaBikeEl = document.getElementById("gate-bike-meta");
    if (zoneB && openMotoEl && metaMotoEl) {
      openMotoEl.textContent = zoneB.available;
      metaMotoEl.textContent = `Zone B (${zoneB.occupied}/${zoneB.totalSlots})`;
    }
    if (zoneA && openBikeEl && metaBikeEl) {
      openBikeEl.textContent = zoneA.available;
      metaBikeEl.textContent = `Zone A (${zoneA.occupied}/${zoneA.totalSlots})`;
    }
    syncSidebarCampusCounter();
  }

  function renderFeed() {
    if (!feedEl) return;
    const logs = window.BV_STATE.getParkingLogs().slice(0, 5);
    feedEl.innerHTML = logs
      .map((item) => {
        const actionLabel = item.status === "Completed" ? "Check-Out" : item.status === "Overstay" ? "Overstay" : "Check-In";
        const stateCls = item.status === "Completed" ? "navy" : item.status === "Overstay" ? "danger" : "success";
        const timeStr = item.status === "Completed" ? item.checkOut : item.checkIn;
        return `
        <div class="feed-item">
          <div>
            <div class="fw-600 text-navy fs-sm">${window.BV_UI.escapeHtml(item.vehicle)}</div>
            <div class="fs-xs text-muted">${window.BV_UI.escapeHtml(item.riderName)} &bull; <span class="mono">${window.BV_UI.escapeHtml(item.slot)}</span></div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <span class="badge badge-${stateCls}">${actionLabel}</span>
            <div class="fs-xs text-muted" style="margin-top:3px;">${window.BV_UI.escapeHtml(timeStr)}</div>
          </div>
        </div>`;
      })
      .join("");
  }

  function renderActiveSessions() {
    if (!sessionsTbody) return;
    const q = sessionSearchInput ? sessionSearchInput.value.trim().toLowerCase() : "";
    const active = window.BV_STATE.getParkingLogs().filter((l) => {
      if (l.status !== "Active" && l.status !== "Overstay") return false;
      if (q && !`${l.id} ${l.passId} ${l.riderName} ${l.riderId} ${l.vehicle} ${l.identifier} ${l.slot}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (!active.length) {
      sessionsTbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--gray-500);">No active parking sessions match your filter.</td></tr>`;
      return;
    }

    sessionsTbody.innerHTML = active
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
          <span class="badge badge-navy mono">${window.BV_UI.escapeHtml(l.slot)}</span>
          <span class="cell-secondary">${window.BV_UI.escapeHtml(l.zone)}</span>
        </td>
        <td class="fs-xs">${window.BV_UI.escapeHtml(l.checkIn)}</td>
        <td>${window.BV_UI.statusBadge(l.status)}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-soft btn-sm" data-inspect-pass="${window.BV_UI.escapeHtml(l.passId)}">Inspect</button>
            <button type="button" class="btn btn-primary btn-sm" data-session-checkout="${window.BV_UI.escapeHtml(l.slot)}">Check-Out</button>
          </div>
        </td>
      </tr>`
      )
      .join("");
  }

  if (sessionsTbody) {
    sessionsTbody.addEventListener("click", (e) => {
      const inspectBtn = e.target.closest("[data-inspect-pass]");
      if (inspectBtn) {
        const passId = inspectBtn.getAttribute("data-inspect-pass");
        if (scanInput) scanInput.value = passId;
        renderVerification(passId);
        return;
      }

      const outBtn = e.target.closest("[data-session-checkout]");
      if (outBtn) {
        const slotCode = outBtn.getAttribute("data-session-checkout");
        const res = window.BV_STATE.checkOutSlot(slotCode);
        if (!res.ok) {
          window.BV_UI.showToast("Check-Out Error", res.error, "danger");
          return;
        }
        renderGateCounters();
        updateZoneKpis();
        renderFeed();
        renderActiveSessions();
        if (scanInput && scanInput.value.trim()) {
          renderVerification(scanInput.value);
        }
        window.BV_UI.showToast("Exit Verified", `Slot ${slotCode} released back to Available.`, "navy");
      }
    });
  }

  if (sessionSearchInput) {
    sessionSearchInput.addEventListener("input", renderActiveSessions);
  }

  function lookupVehicle(rawQuery) {
    const clean = parseScannedCode(rawQuery).toLowerCase();
    if (!clean) return null;
    const vehicles = window.BV_STATE.getVehicles();
    return vehicles.find(
      (v) =>
        v.passId.toLowerCase() === clean ||
        v.ownerId.toLowerCase() === clean ||
        v.identifier.toLowerCase().includes(clean)
    );
  }

  function renderVerification(query) {
    const cleanCode = parseScannedCode(query);
    const v = lookupVehicle(cleanCode);
    if (!v) {
      if (statusPill) statusPill.innerHTML = `<span class="badge badge-danger">Invalid / Not Found</span>`;
      verifyPanel.innerHTML = `
        <div class="alert-banner danger">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <div>
              <div class="fw-600">No Matching Pass or Vehicle Found</div>
              <div class="fs-xs" style="margin-top:2px;">Query "${window.BV_UI.escapeHtml(query)}" did not match any registered rider pass. Ask the rider for DIU ID or log an unauthorized vehicle incident.</div>
            </div>
          </div>
        </div>`;
      return;
    }

    const isRejected = v.status === "Rejected";
    const isPending = v.status !== "Approved";
    const isParked = v.parkedState === "Checked In" || v.parkedState === "Overstay";
    const isOverstay = v.parkedState === "Overstay";
    const suggestedSlot = v.slot || window.BV_STATE.findNextAvailableSlotCode(v.zone) || "FULL";

    if (statusPill) {
      statusPill.innerHTML = isPending
        ? window.BV_UI.statusBadge(isRejected ? "Rejected" : "Pending Approval")
        : window.BV_UI.statusBadge(v.parkedState);
    }

    let bannerHtml = "";
    if (isRejected) {
      bannerHtml = `
        <div class="alert-banner danger" style="margin-bottom:16px;">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <div>
              <div class="fw-600">Entry Denied — Pass Rejected</div>
              <div class="fs-xs">${window.BV_UI.escapeHtml(v.rejectionReason || "This vehicle registration was rejected by Garage Admin.")}</div>
            </div>
          </div>
        </div>`;
    } else if (isPending) {
      bannerHtml = `
        <div class="alert-banner danger" style="margin-bottom:16px;">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <div>
              <div class="fw-600">Entry Denied — Pass Not Yet Approved</div>
              <div class="fs-xs">Garage Admin approval is required before issuing a campus slot.</div>
            </div>
          </div>
        </div>`;
    } else if (isOverstay) {
      bannerHtml = `
        <div class="alert-banner warning" style="margin-bottom:16px;">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <div>
              <div class="fw-600">Overnight Overstay Flagged (${window.BV_UI.escapeHtml(v.checkInTime || "Overnight")})</div>
              <div class="fs-xs">Duplicate check-in blocked. Verify owner DIU ID card carefully and confirm check-out to free slot <span class="mono">${window.BV_UI.escapeHtml(v.slot)}</span>.</div>
            </div>
          </div>
        </div>`;
    } else if (isParked) {
      bannerHtml = `
        <div class="alert-banner navy" style="margin-bottom:16px;">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <div>
              <div class="fw-600">Vehicle Currently Inside at <span class="mono">${window.BV_UI.escapeHtml(v.slot)}</span></div>
              <div class="fs-xs">Duplicate active check-in is blocked. Confirm rider photo &amp; plate to authorize Exit Check-Out and release slot.</div>
            </div>
          </div>
        </div>`;
    } else if (suggestedSlot === "FULL") {
      bannerHtml = `
        <div class="alert-banner danger" style="margin-bottom:16px;">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <div>
              <div class="fw-600">Pass Validated — ${window.BV_UI.escapeHtml(v.zone)} Currently Full</div>
              <div class="fs-xs">No available slots remain in ${window.BV_UI.escapeHtml(v.zone)}.</div>
            </div>
          </div>
        </div>`;
    } else {
      bannerHtml = `
        <div class="alert-banner success" style="margin-bottom:16px;">
          <div class="alert-leading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <div>
              <div class="fw-600">Pass Validated — Ready for Check-In</div>
              <div class="fs-xs">Auto-assigned available slot: <span class="mono fw-600">${window.BV_UI.escapeHtml(suggestedSlot)}</span> (${window.BV_UI.escapeHtml(v.zone)})</div>
            </div>
          </div>
        </div>`;
    }

    const safePhoto = window.BV_UI.sanitizeImageDataUrl(v.photoDataUrl);
    const photoFrameHtml = safePhoto
      ? `<img src="${safePhoto}" alt="${window.BV_UI.escapeHtml(v.ownerName)} vehicle photo" class="owner-photo-frame" style="object-fit:cover;" />`
      : `<div class="owner-photo-frame" title="Registered Rider Verification Photo">${window.BV_UI.escapeHtml(v.ownerInitials)}</div>`;

    verifyPanel.innerHTML = `
      ${bannerHtml}
      <div class="owner-verify-box">
        ${photoFrameHtml}
        <div style="flex:1;min-width:200px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <h3 style="font-size:1.1rem;">${window.BV_UI.escapeHtml(v.ownerName)}</h3>
              <div class="fs-sm text-muted">DIU ID: <span class="mono fw-600">${window.BV_UI.escapeHtml(v.ownerId)}</span> &bull; ${window.BV_UI.escapeHtml(v.ownerRole)}${v.department ? ` &bull; ${window.BV_UI.escapeHtml(v.department)}` : ""}</div>
              ${v.phone ? `<div class="fs-xs text-muted mono" style="margin-top:2px;">Phone: ${window.BV_UI.escapeHtml(v.phone)}</div>` : ""}
            </div>
            <span class="badge badge-navy mono">${window.BV_UI.escapeHtml(v.passId)}</span>
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-neutral">${window.BV_UI.escapeHtml(v.type)}</span>
            <span class="badge badge-neutral">${window.BV_UI.escapeHtml(v.zone)}</span>
          </div>
        </div>
      </div>

      <div class="detail-kv-grid">
        <div class="detail-kv">
          <span>Vehicle Brand &amp; Model</span>
          <strong>${window.BV_UI.escapeHtml(v.brand)} ${window.BV_UI.escapeHtml(v.model)}</strong>
        </div>
        <div class="detail-kv">
          <span>${window.BV_UI.escapeHtml(v.identifierLabel)}</span>
          <strong class="mono">${window.BV_UI.escapeHtml(v.identifier)}</strong>
        </div>
        <div class="detail-kv">
          <span>Color</span>
          <strong>${window.BV_UI.escapeHtml(v.color)}</strong>
        </div>
        <div class="detail-kv">
          <span>${isParked ? "Occupied Slot" : "Auto-Assigned Slot"}</span>
          <strong class="mono">${window.BV_UI.escapeHtml(suggestedSlot)}</strong>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:20px;padding-top:16px;border-top:1px solid var(--border-color);flex-wrap:wrap;">
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${
            isPending
              ? `<button type="button" class="btn btn-secondary" disabled style="opacity:0.6;cursor:not-allowed;">${isRejected ? "Pass Rejected" : "Approval Required"}</button>`
              : isParked
              ? `<button type="button" class="btn btn-primary" id="btn-confirm-checkout">Verify Owner &amp; Confirm Check-Out</button>
                 <button type="button" class="btn btn-danger-outline" id="btn-block-dup">Simulate Duplicate Check-In Block</button>`
              : suggestedSlot === "FULL"
              ? `<button type="button" class="btn btn-secondary" disabled style="opacity:0.6;cursor:not-allowed;">Zone Full</button>`
              : `<button type="button" class="btn btn-success" id="btn-confirm-checkin">Assign Slot ${window.BV_UI.escapeHtml(suggestedSlot)} &amp; Check-In</button>`
          }
        </div>
        <a href="incidents.html" class="btn btn-ghost btn-sm">Report Security Issue</a>
      </div>
    `;

    const checkInBtn = document.getElementById("btn-confirm-checkin");
    if (checkInBtn) {
      checkInBtn.addEventListener("click", () => {
        const res = window.BV_STATE.checkInVehicleToSlot(v.id, suggestedSlot, "Gate 1 (Main)");
        if (!res.ok) {
          window.BV_UI.showToast("Check-In Blocked", res.error, "danger");
          return;
        }
        renderGateCounters();
        updateZoneKpis();
        renderFeed();
        renderActiveSessions();
        renderVerification(v.passId);
        window.BV_UI.showToast("Check-In Confirmed", `${v.brand} ${v.model} assigned to ${res.slotCode}.`, "success");
      });
    }

    const checkOutBtn = document.getElementById("btn-confirm-checkout");
    if (checkOutBtn) {
      checkOutBtn.addEventListener("click", () => {
        const freedSlot = v.slot;
        const res = window.BV_STATE.checkOutSlot(freedSlot);
        if (!res.ok) {
          window.BV_UI.showToast("Check-Out Error", res.error, "danger");
          return;
        }
        renderGateCounters();
        updateZoneKpis();
        renderFeed();
        renderActiveSessions();
        renderVerification(v.passId);
        window.BV_UI.showToast("Exit Verified", `Slot ${freedSlot} freed and session completed.`, "navy");
      });
    }

    const dupBtn = document.getElementById("btn-block-dup");
    if (dupBtn) {
      dupBtn.addEventListener("click", () => {
        const dupCheck = window.BV_STATE.checkInVehicleToSlot(v.id);
        window.BV_UI.showToast(
          "Duplicate Check-In Blocked",
          dupCheck.error || `${v.passId} is already parked at ${v.slot}. Gate entry denied.`,
          "danger"
        );
      });
    }
  }

  // Camera QR Scanner (Browser MediaDevices + jsQR / BarcodeDetector)
  function stopCameraScan() {
    if (cameraRafId) {
      cancelAnimationFrame(cameraRafId);
      cameraRafId = null;
    }
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    if (cameraVideo) cameraVideo.srcObject = null;
    if (cameraPanel) cameraPanel.classList.remove("open");
  }

  async function startCameraScan() {
    if (!cameraPanel || !cameraVideo) return;
    cameraPanel.classList.add("open");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (cameraStatus) {
        cameraStatus.textContent = "Browser camera API unavailable here. Use Manual Pass ID input or Upload QR Image instead.";
      }
      window.BV_UI.showToast("Camera Unavailable", "Use Manual Pass ID or Upload QR Image instead.", "warning");
      return;
    }

    try {
      if (cameraStatus) cameraStatus.textContent = "Requesting camera access...";
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      cameraVideo.srcObject = cameraStream;
      await cameraVideo.play();
      if (cameraStatus) cameraStatus.textContent = "Scanning for BikeVault QR Pass...";

      const scanCanvas = document.createElement("canvas");
      const scanCtx = scanCanvas.getContext("2d", { willReadFrequently: true });

      const tick = () => {
        if (!cameraStream) return;
        if (cameraVideo.readyState === cameraVideo.HAVE_ENOUGH_DATA) {
          scanCanvas.width = cameraVideo.videoWidth;
          scanCanvas.height = cameraVideo.videoHeight;
          scanCtx.drawImage(cameraVideo, 0, 0, scanCanvas.width, scanCanvas.height);

          if (typeof window.jsQR === "function") {
            const imgData = scanCtx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
            const code = window.jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: "dontInvert" });
            if (code && code.data) {
              const passId = parseScannedCode(code.data);
              stopCameraScan();
              if (scanInput) scanInput.value = passId;
              renderVerification(passId);
              window.BV_UI.showToast("Camera QR Scanned", `Decoded pass ${passId}`, "success");
              return;
            }
          }
        }
        cameraRafId = requestAnimationFrame(tick);
      };
      cameraRafId = requestAnimationFrame(tick);
    } catch (_) {
      if (cameraStatus) {
        cameraStatus.textContent = "No camera detected or permission denied. Use Manual Pass ID or Upload QR Image instead.";
      }
      window.BV_UI.showToast("Camera Unavailable", "Use Manual Pass ID or Upload QR Image.", "warning");
    }
  }

  if (cameraBtn) {
    cameraBtn.addEventListener("click", () => {
      if (cameraPanel && cameraPanel.classList.contains("open")) {
        stopCameraScan();
      } else {
        startCameraScan();
      }
    });
  }
  if (stopCameraBtn) stopCameraBtn.addEventListener("click", stopCameraScan);
  if (fallbackUploadBtn && uploadInput) {
    fallbackUploadBtn.addEventListener("click", () => {
      stopCameraScan();
      uploadInput.click();
    });
  }
  window.addEventListener("beforeunload", stopCameraScan);

  // QR Image Upload Decoder (jsQR across full image + BikeVault PNG card crop)
  function decodeImageWithJsQR(img) {
    if (typeof window.jsQR !== "function") return null;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    // Attempt 1: full image
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    let imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let result = window.jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: "attemptBoth" });
    if (result && result.data) return result.data;

    // Attempt 2: BikeVault PNG Pass card QR crop (640x840 card -> QR region around 160,178,320,320)
    if (img.width >= 500 && img.height >= 600) {
      const sx = Math.round(img.width * 0.24);
      const sy = Math.round(img.height * 0.2);
      const sw = Math.round(img.width * 0.52);
      const sh = Math.round(img.height * 0.42);
      canvas.width = sw;
      canvas.height = sh;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      imgData = ctx.getImageData(0, 0, sw, sh);
      result = window.jsQR(imgData.data, sw, sh, { inversionAttempts: "attemptBoth" });
      if (result && result.data) return result.data;
    }

    return null;
  }

  if (uploadBtn && uploadInput) {
    uploadBtn.addEventListener("click", () => uploadInput.click());
  }

  if (uploadInput) {
    const ALLOWED_QR_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
    const MAX_QR_BYTES = 5 * 1024 * 1024;
    uploadInput.addEventListener("change", () => {
      const file = uploadInput.files && uploadInput.files[0];
      if (!file) return;
      if (!ALLOWED_QR_MIME.has(String(file.type || "").toLowerCase())) {
        uploadInput.value = "";
        window.BV_UI.showToast("Invalid QR Image", "Only PNG, JPEG, or WebP images are supported.", "danger");
        return;
      }
      if (file.size > MAX_QR_BYTES) {
        uploadInput.value = "";
        window.BV_UI.showToast("File Too Large", "Uploaded QR image must be 5 MB or smaller.", "danger");
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => {
        uploadInput.value = "";
        window.BV_UI.showToast("Upload Failed", "Could not read the selected image file.", "danger");
      };
      reader.onload = () => {
        const dataUrl = reader.result;
        if (uploadThumb) uploadThumb.src = dataUrl;
        if (uploadStatusWrap) uploadStatusWrap.style.display = "flex";

        const img = new Image();
        img.onerror = () => {
          uploadInput.value = "";
          window.BV_UI.showToast("Corrupt Image", "The selected file is not a valid raster image.", "danger");
        };
        img.onload = async () => {
          let decoded = decodeImageWithJsQR(img);
          if (!decoded && typeof window.BarcodeDetector === "function") {
            try {
              const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
              const found = await detector.detect(img);
              if (found && found[0]) decoded = found[0].rawValue;
            } catch (_) {}
          }

          if (decoded) {
            const passId = parseScannedCode(decoded);
            if (uploadTitle) uploadTitle.textContent = `QR Image Decoded: ${passId}`;
            if (uploadMeta) uploadMeta.textContent = `${file.name} • Payload verified`;
            if (scanInput) scanInput.value = passId;
            renderVerification(passId);
            window.BV_UI.showToast("QR Image Verified", `Decoded Pass ID ${passId} from ${file.name}.`, "success");
          } else {
            if (uploadTitle) uploadTitle.textContent = "No QR Code Detected in Image";
            if (uploadMeta) uploadMeta.textContent = `${file.name} • Upload a BikeVault QR pass image or enter Pass ID manually.`;
            window.BV_UI.showToast("QR Decode Failed", "Could not detect a valid QR code in the uploaded image.", "warning");
          }
          uploadInput.value = "";
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  if (scanForm) {
    scanForm.addEventListener("submit", (e) => {
      e.preventDefault();
      renderVerification(scanInput.value);
    });
  }

  const quickChipsWrap = document.querySelector(".quick-scan-chips");
  if (quickChipsWrap) {
    quickChipsWrap.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-sample-scan]");
      if (!chip) return;
      e.preventDefault();
      const code = chip.getAttribute("data-sample-scan");
      if (scanInput) scanInput.value = code;
      renderVerification(code);
    });
  }

  renderGateCounters();
  updateZoneKpis();
  renderFeed();
  renderActiveSessions();
  renderVerification(scanInput ? scanInput.value : "BV-2026-0350");
});

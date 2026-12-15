/* ==========================================================================
   BikeVault Vehicle Registry, Photo Upload, Admin Review & QR Pass Module
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const tbody = document.getElementById("vehicles-tbody");
  const statusTabs = document.querySelectorAll("[data-veh-status]");
  const typeFilter = document.getElementById("veh-type-filter");
  const searchInput = document.getElementById("veh-search-input");
  const openModalBtn = document.getElementById("btn-open-register-vehicle");
  const regForm = document.getElementById("form-register-vehicle");

  const vOwnerId = document.getElementById("v-owner-id");
  const vOwnerName = document.getElementById("v-owner-name");
  const vOwnerDept = document.getElementById("v-owner-dept");
  const vOwnerPhone = document.getElementById("v-owner-phone");
  const vTypeSelect = document.getElementById("v-type");
  const vIdentLabel = document.getElementById("v-ident-label");
  const vIdentInput = document.getElementById("v-identifier");
  const vZoneSelect = document.getElementById("v-zone");

  const vPhotoInput = document.getElementById("v-photo");
  const vPhotoPreviewWrap = document.getElementById("v-photo-preview-wrap");
  const vPhotoPreviewImg = document.getElementById("v-photo-preview-img");
  const vPhotoFilename = document.getElementById("v-photo-filename");
  const vPhotoClear = document.getElementById("v-photo-clear");

  const rejectForm = document.getElementById("form-reject-vehicle");
  const rejectReasonInput = document.getElementById("reject-reason-input");
  const rejectSubtitle = document.getElementById("reject-veh-subtitle");

  const roleCfg = window.BV_STATE.getRoleConfig();
  const roleKey = window.BV_STATE.getRole();

  let activeStatus = "all";
  let pendingPhotoDataUrl = "";
  let activeInspectVehicle = null;
  let pendingRejectId = null;

  // Adapt page heading for Student ("My Vehicles") vs Admin/Attendant
  const pageHeading = document.getElementById("veh-page-heading");
  const pageSub = document.getElementById("veh-page-sub");
  if (roleKey === "student") {
    if (pageHeading) pageHeading.textContent = "My Vehicles & Digital QR Passes";
    if (pageSub) pageSub.textContent = `Manage your registered bicycles and motorcycles for ${roleCfg.user.name} (${roleCfg.user.id}).`;
  } else if (roleKey === "attendant") {
    if (pageHeading) pageHeading.textContent = "Approved Campus Vehicles";
    if (pageSub) pageSub.textContent = "Look up verified student and faculty two-wheelers and inspect QR pass credentials.";
    if (openModalBtn) openModalBtn.style.display = "none";
  }

  function prefillOwnerFields() {
    if (vOwnerId) vOwnerId.value = roleCfg.user.id || "";
    if (vOwnerName) vOwnerName.value = roleCfg.user.name || "";
    if (vOwnerDept) vOwnerDept.value = roleCfg.user.department || "";
    if (vOwnerPhone && !vOwnerPhone.value) vOwnerPhone.value = "01000-000000";
  }

  function syncTypeFields() {
    if (!vTypeSelect) return;
    const isBike = vTypeSelect.value === "Bicycle";
    vIdentLabel.innerHTML = isBike
      ? 'Frame / Serial Number <span class="req">*</span>'
      : 'License Plate No. <span class="req">*</span>';
    vIdentInput.placeholder = isBike ? "e.g. PHX-FRM-90211" : "Dhaka Metro-LA-XX-XXXX";
    vZoneSelect.value = isBike ? "Zone A" : "Zone B";
  }

  if (vTypeSelect) {
    vTypeSelect.addEventListener("change", syncTypeFields);
  }

  const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!ALLOWED_IMAGE_MIME.has(String(file.type || "").toLowerCase())) {
        reject(new Error("Only PNG, JPEG, or WebP raster images are permitted."));
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        reject(new Error("Image exceeds maximum allowed size of 5 MB."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read selected image file."));
      reader.onload = () => {
        const rawUrl = reader.result;
        const img = new Image();
        img.onload = () => {
          const maxW = 320;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            resolve(canvas.toDataURL("image/jpeg", 0.78));
          } catch (_) {
            reject(new Error("Failed to re-encode image safely."));
          }
        };
        img.onerror = () => reject(new Error("Uploaded file is not a valid raster image."));
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function clearPhotoPreview() {
    pendingPhotoDataUrl = "";
    if (vPhotoInput) vPhotoInput.value = "";
    if (vPhotoPreviewWrap) vPhotoPreviewWrap.style.display = "none";
    if (vPhotoPreviewImg) vPhotoPreviewImg.removeAttribute("src");
  }

  if (vPhotoInput) {
    vPhotoInput.addEventListener("change", async () => {
      const file = vPhotoInput.files && vPhotoInput.files[0];
      if (!file) {
        clearPhotoPreview();
        return;
      }
      try {
        pendingPhotoDataUrl = await compressImageFile(file);
        if (vPhotoPreviewImg) vPhotoPreviewImg.src = pendingPhotoDataUrl;
        if (vPhotoFilename) vPhotoFilename.textContent = file.name;
        if (vPhotoPreviewWrap) vPhotoPreviewWrap.style.display = "flex";
      } catch (err) {
        clearPhotoPreview();
        window.BV_UI.showToast("Invalid Image Upload", err.message || "Unsupported image file.", "danger");
      }
    });
  }

  if (vPhotoClear) {
    vPhotoClear.addEventListener("click", clearPhotoPreview);
  }

  function renderTable() {
    let vehicles = window.BV_STATE.getVehicles();
    if (roleKey === "student") {
      vehicles = vehicles.filter((v) => v.ownerId === roleCfg.user.id);
    } else if (roleKey === "attendant") {
      vehicles = vehicles.filter((v) => v.status === "Approved");
    }

    const tVal = typeFilter ? typeFilter.value : "all";
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";

    const filtered = vehicles.filter((v) => {
      if (activeStatus !== "all" && v.status !== activeStatus) return false;
      if (tVal !== "all" && v.type !== tVal) return false;
      if (
        q &&
        !`${v.passId} ${v.ownerName} ${v.ownerId} ${v.brand} ${v.model} ${v.identifier}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (!filtered.length) {
      const emptyMsg =
        roleKey === "student" && vehicles.length === 0
          ? `No vehicles registered yet for ${window.BV_UI.escapeHtml(roleCfg.user.name)}. Click "Register Vehicle" above to apply for your QR parking pass.`
          : "No vehicles match your search or filter.";
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--gray-500);">${emptyMsg}</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (v) => `
      <tr>
        <td class="mono fw-600 text-navy">${window.BV_UI.escapeHtml(v.passId)}</td>
        <td>
          <span class="cell-primary">${window.BV_UI.escapeHtml(v.ownerName)}</span>
          <span class="cell-secondary mono">${window.BV_UI.escapeHtml(v.ownerId)} &bull; ${window.BV_UI.escapeHtml(v.ownerRole)}${v.phone ? ` &bull; ${window.BV_UI.escapeHtml(v.phone)}` : ""}</span>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            ${(() => {
              const safePhoto = window.BV_UI.sanitizeImageDataUrl(v.photoDataUrl);
              return safePhoto
                ? `<img src="${safePhoto}" alt="${window.BV_UI.escapeHtml(v.brand)} photo" class="veh-thumb" />`
                : `<div class="veh-thumb-placeholder">${v.type === "Bicycle" ? "BIKE" : "MOTO"}</div>`;
            })()}
            <div>
              <span class="cell-primary">${window.BV_UI.escapeHtml(v.brand)} ${window.BV_UI.escapeHtml(v.model)}</span>
              <span class="cell-secondary">${window.BV_UI.escapeHtml(v.type)} &bull; ${window.BV_UI.escapeHtml(v.color)}</span>
            </div>
          </div>
        </td>
        <td>
          <span class="mono fs-sm">${window.BV_UI.escapeHtml(v.identifier)}</span>
          <span class="cell-secondary">${window.BV_UI.escapeHtml(v.identifierLabel)}</span>
        </td>
        <td>
          <span class="badge badge-navy">${window.BV_UI.escapeHtml(v.zone)}</span>
          <span class="cell-secondary mono">${v.slot ? `Slot ${v.slot}` : v.parkedState}</span>
        </td>
        <td>
          ${window.BV_UI.statusBadge(v.status)}
          ${
            v.status === "Rejected" && v.rejectionReason
              ? `<span class="cell-secondary text-danger">${window.BV_UI.escapeHtml(v.rejectionReason)}</span>`
              : ""
          }
        </td>
        <td>
          <div class="table-actions">
            ${
              v.status === "Approved"
                ? `<button type="button" class="btn btn-soft btn-sm" data-view-qr="${v.id}">View QR</button>`
                : v.status === "Pending" && roleKey === "admin"
                ? `<button type="button" class="btn btn-primary btn-sm" data-approve="${v.id}">Approve</button>
                   <button type="button" class="btn btn-danger-outline btn-sm" data-reject="${v.id}">Reject</button>`
                : v.status === "Pending"
                ? `<span class="fs-xs text-muted">Awaiting Admin</span>`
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
      const viewBtn = e.target.closest("[data-view-qr]");
      if (viewBtn) {
        const veh = window.BV_STATE.getVehicles().find((x) => x.id === viewBtn.getAttribute("data-view-qr"));
        if (!veh) return;
        activeInspectVehicle = veh;
        window.renderPassQR(document.getElementById("view-qr-svg"), window.buildPassQrPayload(veh), 190);
        document.getElementById("view-qr-pass").textContent = veh.passId;
        document.getElementById("view-qr-meta").textContent = `${veh.ownerName} (${veh.ownerId}) • ${veh.brand} ${veh.model} (${veh.identifier})`;

        const photoWrap = document.getElementById("view-qr-photo-wrap");
        const photoImg = document.getElementById("view-qr-photo");
        if (photoWrap && photoImg) {
          const safeQrPhoto = window.BV_UI.sanitizeImageDataUrl(veh.photoDataUrl);
          if (safeQrPhoto) {
            photoImg.src = safeQrPhoto;
            photoWrap.style.display = "flex";
          } else {
            photoWrap.style.display = "none";
          }
        }

        window.BV_UI.openModal("modal-view-qr");
        return;
      }

      const approveBtn = e.target.closest("[data-approve]");
      if (approveBtn) {
        approveVehicle(approveBtn.getAttribute("data-approve"));
        return;
      }

      const rejectBtn = e.target.closest("[data-reject]");
      if (rejectBtn) {
        const id = rejectBtn.getAttribute("data-reject");
        const veh = window.BV_STATE.getVehicles().find((x) => x.id === id);
        if (!veh) return;
        pendingRejectId = id;
        if (rejectSubtitle) {
          rejectSubtitle.textContent = `${veh.ownerName} • ${veh.brand} ${veh.model} (${veh.identifier})`;
        }
        if (rejectReasonInput) rejectReasonInput.value = "";
        window.BV_UI.openModal("modal-reject-vehicle");
      }
    });
  }

  function approveVehicle(id) {
    const list = window.BV_STATE.getVehicles();
    const target = list.find((x) => x.id === id);
    if (!target) return;
    target.status = "Approved";
    target.rejectionReason = "";
    if (target.passId.startsWith("PENDING")) {
      target.passId = window.BV_STATE.generateUniquePassId();
    }
    window.BV_STATE.saveVehicles(list);
    window.BV_STATE.pushNotification({
      title: `QR Pass Issued: ${target.passId}`,
      desc: `${target.ownerName}'s ${target.brand} ${target.model} approved for ${target.zone}.`,
      type: "navy",
      href: "vehicles.html"
    });
    if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
    renderTable();
    window.BV_UI.showToast(
      "QR Pass Approved",
      `Generated unique pass ${target.passId} for ${target.ownerName}.`,
      "success"
    );
  }

  if (rejectForm) {
    rejectForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!pendingRejectId) return;
      const reason = rejectReasonInput ? rejectReasonInput.value.trim() : "";
      const list = window.BV_STATE.getVehicles();
      const target = list.find((x) => x.id === pendingRejectId);
      if (!target) return;
      target.status = "Rejected";
      target.rejectionReason = reason || "Verification details incomplete.";
      window.BV_STATE.saveVehicles(list);
      window.BV_STATE.pushNotification({
        title: "Vehicle Registration Rejected",
        desc: `${target.brand} ${target.model} (${target.ownerName}) was rejected.`,
        type: "warning",
        href: "vehicles.html"
      });
      if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
      pendingRejectId = null;
      window.BV_UI.closeModal("modal-reject-vehicle");
      renderTable();
      window.BV_UI.showToast("Registration Rejected", `${target.brand} ${target.model} marked as Rejected.`, "warning");
    });
  }

  const dlBtn = document.getElementById("btn-veh-download-qr");
  if (dlBtn) {
    dlBtn.addEventListener("click", () => {
      if (activeInspectVehicle) window.downloadParkingPassPNG(activeInspectVehicle);
    });
  }

  const printBtn = document.getElementById("btn-veh-print-qr");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      if (activeInspectVehicle) window.printParkingPass(activeInspectVehicle);
    });
  }

  statusTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      statusTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeStatus = tab.getAttribute("data-veh-status");
      renderTable();
    });
  });

  if (typeFilter) typeFilter.addEventListener("change", renderTable);
  if (searchInput) {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q");
    if (initialQ) searchInput.value = initialQ;
    searchInput.addEventListener("input", renderTable);
  }

  if (openModalBtn) {
    openModalBtn.addEventListener("click", () => {
      prefillOwnerFields();
      syncTypeFields();
      clearPhotoPreview();
      window.BV_UI.openModal("modal-register-vehicle");
    });
  }

  if (regForm) {
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const ownerId = (vOwnerId ? vOwnerId.value.trim() : "") || roleCfg.user.id;
      const ownerName = (vOwnerName ? vOwnerName.value.trim() : "") || roleCfg.user.name;
      const department = (vOwnerDept ? vOwnerDept.value.trim() : "") || roleCfg.user.department;
      const phone = vOwnerPhone ? vOwnerPhone.value.trim() : "";

      const type = vTypeSelect.value;
      const zone = vZoneSelect.value;
      const brand = document.getElementById("v-brand").value.trim();
      const model = document.getElementById("v-model").value.trim();
      const color = document.getElementById("v-color").value.trim();
      const ident = vIdentInput.value.trim();
      if (!ownerId || !ownerName || !brand || !model || !color || !ident) return;
      if (
        ownerId.length > 32 ||
        ownerName.length > 80 ||
        department.length > 80 ||
        phone.length > 20 ||
        brand.length > 40 ||
        model.length > 50 ||
        color.length > 30 ||
        ident.length > 40
      ) {
        window.BV_UI.showToast("Invalid Input", "One or more vehicle registration fields exceed maximum length.", "warning");
        return;
      }
      if (phone && !/^[0-9+\-\s()]{6,20}$/.test(phone)) {
        window.BV_UI.showToast("Invalid Phone Number", "Enter a valid phone number (digits, '+', '-' or spaces).", "warning");
        return;
      }

      const list = window.BV_STATE.getVehicles();
      const normIdent = ident.toUpperCase();
      const duplicate = list.find(
        (v) => v.status !== "Rejected" && String(v.identifier || "").trim().toUpperCase() === normIdent
      );
      if (duplicate) {
        window.BV_UI.showToast(
          "Duplicate Vehicle Identifier",
          `${duplicate.identifierLabel} "${ident}" is already registered (${duplicate.status}).`,
          "warning"
        );
        return;
      }

      const initials = ownerName
        .split(/\s+/)
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      list.unshift({
        id: `VEH-${Date.now().toString().slice(-5)}`,
        passId: `PENDING-${Math.floor(100 + Math.random() * 899)}`,
        ownerName,
        ownerId,
        ownerRole: roleCfg.label.includes("Faculty") ? "Faculty" : roleCfg.shortLabel === "Admin" ? "Staff" : "Student",
        ownerInitials: initials || roleCfg.user.initials,
        department,
        phone,
        type,
        brand,
        model,
        color,
        identifierLabel: type === "Bicycle" ? "Frame Serial" : "License Plate",
        identifier: ident,
        zone,
        slot: null,
        parkedState: "Outside",
        checkInTime: null,
        photoDataUrl: pendingPhotoDataUrl || "",
        status: "Pending",
        submittedAt: new Date().toISOString().slice(0, 10)
      });
      window.BV_STATE.saveVehicles(list);
      window.BV_STATE.pushNotification({
        title: "New Vehicle Registration",
        desc: `${ownerName} submitted ${brand} ${model} (${ident}) for ${zone}.`,
        type: "navy",
        href: "vehicles.html"
      });
      if (window.BV_LAYOUT) window.BV_LAYOUT.refreshNotifPanel();
      window.BV_UI.closeModal("modal-register-vehicle");
      regForm.reset();
      clearPhotoPreview();
      renderTable();
      window.BV_UI.showToast("Vehicle Submitted", "Registration saved and queued for Garage Admin approval.", "success");
    });
  }

  renderTable();
});

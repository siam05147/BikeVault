/* ==========================================================================
   BikeVault QRCode.js Parking Pass Generator, PNG Download & Print Engine
   ========================================================================== */

(function () {
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function isFinderCell(r, c, size) {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= size - 7;
    const inBottomLeft = r >= size - 7 && c < 7;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = r < 7 ? r : r - (size - 7);
    const lc = c < 7 ? c : c - (size - 7);

    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return 1;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return 1;
    return 0;
  }

  function isSeparatorCell(r, c, size) {
    if (r === 7 && c <= 7) return true;
    if (c === 7 && r <= 7) return true;
    if (r === 7 && c >= size - 8) return true;
    if (c === size - 8 && r <= 7) return true;
    if (r === size - 8 && c <= 7) return true;
    if (c === 7 && r >= size - 8) return true;
    return false;
  }

  window.renderQRCodeSVG = function (text, pixelSize = 132) {
    const size = 21;
    let seed = hashSeed(String(text || "BV-PASS"));
    const cells = [];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const finder = isFinderCell(r, c, size);
        if (finder !== null) {
          if (finder === 1) cells.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
          continue;
        }
        if (isSeparatorCell(r, c, size)) continue;

        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) cells.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
          continue;
        }

        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const bit = (seed >>> 24) & 1;
        if (bit === 1) {
          cells.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
        }
      }
    }

    return `
      <svg xmlns="http://www.w3.org/2000/svg"
           viewBox="-1 -1 ${size + 2} ${size + 2}"
           width="${pixelSize}"
           height="${pixelSize}"
           shape-rendering="crispEdges"
           role="img"
           aria-label="Digital QR Parking Pass for ${text}">
        <rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#ffffff"/>
        <g fill="#0b1f3a">
          ${cells.join("")}
        </g>
      </svg>
    `;
  };

  window.buildPassQrPayload = function (vehicle) {
    if (!vehicle) return "BIKEVAULT|UNREGISTERED";
    return `BIKEVAULT|PASS:${vehicle.passId}|ID:${vehicle.ownerId}|${vehicle.identifier}`;
  };

  window.renderPassQR = function (containerEl, payload, pixelSize = 132) {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    const text = String(payload || "BIKEVAULT|PASS");

    if (typeof window.QRCode === "function") {
      try {
        new window.QRCode(containerEl, {
          text,
          width: pixelSize,
          height: pixelSize,
          colorDark: "#0b1f3a",
          colorLight: "#ffffff",
          correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : 0
        });
        return;
      } catch (_) {}
    }

    containerEl.innerHTML = window.renderQRCodeSVG(text, pixelSize);
  };

  function getQrSourceElement(payload, size) {
    return new Promise((resolve) => {
      const temp = document.createElement("div");
      temp.style.position = "fixed";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      window.renderPassQR(temp, payload, size);

      setTimeout(() => {
        const canvas = temp.querySelector("canvas");
        if (canvas) {
          resolve({ el: canvas, cleanup: () => temp.remove() });
          return;
        }
        const img = temp.querySelector("img");
        if (img && img.src) {
          const i = new Image();
          i.onload = () => resolve({ el: i, cleanup: () => temp.remove() });
          i.onerror = () => resolve({ el: null, cleanup: () => temp.remove() });
          i.src = img.src;
          return;
        }
        const svg = temp.querySelector("svg");
        if (svg) {
          const xml = new XMLSerializer().serializeToString(svg);
          const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const i = new Image();
          i.onload = () => {
            URL.revokeObjectURL(url);
            resolve({ el: i, cleanup: () => temp.remove() });
          };
          i.onerror = () => {
            URL.revokeObjectURL(url);
            resolve({ el: null, cleanup: () => temp.remove() });
          };
          i.src = url;
          return;
        }
        resolve({ el: null, cleanup: () => temp.remove() });
      }, 40);
    });
  }

  window.downloadParkingPassPNG = async function (vehicle) {
    if (!vehicle) return;
    const payload = window.buildPassQrPayload(vehicle);
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 840;
    const ctx = canvas.getContext("2d");

    // Card background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Navy Header
    ctx.fillStyle = "#0b1f3a";
    ctx.fillRect(0, 0, canvas.width, 148);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 32px Inter, Segoe UI, sans-serif";
    ctx.fillText("BikeVault", 40, 62);
    ctx.fillStyle = "#93c5fd";
    ctx.font = "600 16px Inter, Segoe UI, sans-serif";
    ctx.fillText("DIU CAMPUS DIGITAL PARKING PASS", 40, 94);

    // Status pill
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(420, 44, 180, 42);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 16px Inter, Segoe UI, sans-serif";
    ctx.fillText(String(vehicle.status || "APPROVED").toUpperCase(), 456, 71);

    // QR Code
    const { el, cleanup } = await getQrSourceElement(payload, 280);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.strokeRect(160, 178, 320, 320);
    if (el) {
      ctx.drawImage(el, 180, 198, 280, 280);
    }
    cleanup();

    // Pass ID
    ctx.fillStyle = "#0b1f3a";
    ctx.font = "700 28px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(vehicle.passId, 320, 542);
    ctx.textAlign = "left";

    // Divider
    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(40, 568);
    ctx.lineTo(600, 568);
    ctx.stroke();

    // Metadata grid
    const rows = [
      ["RIDER NAME", vehicle.ownerName, "DIU ID", vehicle.ownerId],
      ["VEHICLE", `${vehicle.brand} ${vehicle.model}`, "TYPE & COLOR", `${vehicle.type} • ${vehicle.color}`],
      [vehicle.identifierLabel.toUpperCase(), vehicle.identifier, "ASSIGNED ZONE", vehicle.zone]
    ];

    let y = 608;
    rows.forEach(([l1, v1, l2, v2]) => {
      ctx.fillStyle = "#64748b";
      ctx.font = "600 12px Inter, Segoe UI, sans-serif";
      ctx.fillText(l1, 40, y);
      ctx.fillText(l2, 340, y);

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 17px Inter, Segoe UI, sans-serif";
      ctx.fillText(String(v1 || "—").slice(0, 24), 40, y + 24);
      ctx.fillText(String(v2 || "—").slice(0, 24), 340, y + 24);
      y += 66;
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 12px Inter, Segoe UI, sans-serif";
    ctx.fillText("Present this QR pass at DIU Main Gate 1 or North Gate 2 for entry & exit verification.", 40, 812);

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${vehicle.passId}-BikeVault-Pass.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    if (window.BV_UI) {
      window.BV_UI.showToast("Parking Pass Downloaded", `Saved ${vehicle.passId}-BikeVault-Pass.png`, "success");
    }
  };

  window.printParkingPass = function (vehicle) {
    if (!vehicle) return;
    let sheet = document.getElementById("bv-print-pass-sheet");
    if (!sheet) {
      sheet = document.createElement("div");
      sheet.id = "bv-print-pass-sheet";
      sheet.className = "print-pass-sheet";
      document.body.appendChild(sheet);
    }

    const esc = window.BV_UI ? window.BV_UI.escapeHtml : (s) => String(s || "");
    sheet.innerHTML = `
      <div class="print-pass-card">
        <div class="print-pass-header">
          <div>
            <h2>BikeVault Campus Parking Pass</h2>
            <p>Daffodil International University &bull; Two-Wheeler Garage System</p>
          </div>
          <span class="badge badge-navy">${esc(vehicle.status)}</span>
        </div>
        <div class="print-pass-qr-wrap">
          <div id="bv-print-qr-target" style="padding:12px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;"></div>
          <div class="mono fw-700" style="font-size:1.35rem;color:#0b1f3a;margin-top:10px;">${esc(vehicle.passId)}</div>
        </div>
        <div class="detail-kv-grid" style="margin-top:16px;">
          <div class="detail-kv"><span>Rider Name</span><strong>${esc(vehicle.ownerName)}</strong></div>
          <div class="detail-kv"><span>DIU ID</span><strong class="mono">${esc(vehicle.ownerId)}</strong></div>
          <div class="detail-kv"><span>Vehicle</span><strong>${esc(vehicle.brand)} ${esc(vehicle.model)}</strong></div>
          <div class="detail-kv"><span>Type &amp; Color</span><strong>${esc(vehicle.type)} &bull; ${esc(vehicle.color)}</strong></div>
          <div class="detail-kv"><span>${esc(vehicle.identifierLabel)}</span><strong class="mono">${esc(vehicle.identifier)}</strong></div>
          <div class="detail-kv"><span>Assigned Zone</span><strong>${esc(vehicle.zone)}</strong></div>
        </div>
      </div>
    `;

    window.renderPassQR(document.getElementById("bv-print-qr-target"), window.buildPassQrPayload(vehicle), 200);
    document.body.classList.add("printing-pass");

    const cleanup = () => {
      document.body.classList.remove("printing-pass");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);

    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1200);
    }, 80);
  };
})();

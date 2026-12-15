/* ==========================================================================
   BikeVault Reusable UI Helpers (Toasts, Modals, Badges)
   ========================================================================== */

(function () {
  function ensureToastContainer() {
    let container = document.getElementById("bv-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "bv-toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    return container;
  }

  window.BV_UI = {
    escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },

    sanitizeImageDataUrl(url) {
      const s = String(url || "").trim();
      if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(s)) {
        return s;
      }
      return "";
    },

    sanitizeRelativeHref(href, fallback = "incidents.html") {
      const s = String(href || "").trim();
      if (/^[a-z0-9-]+\.html([?#][A-Za-z0-9=&_%+.-]*)?$/i.test(s)) {
        return s;
      }
      return fallback;
    },

    escapeCsvCell(val) {
      let s = String(val ?? "");
      if (/^[=+\-@\t\r]/.test(s)) {
        s = `'${s}`;
      }
      return `"${s.replace(/"/g, '""')}"`;
    },

    showToast(title, message = "", variant = "navy", duration = 3600) {
      const container = ensureToastContainer();
      const toast = document.createElement("div");
      toast.className = `toast ${variant}`;
      toast.innerHTML = `
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;font-size:0.84rem;">${this.escapeHtml(title)}</div>
          ${message ? `<div style="font-size:0.78rem;color:rgba(226,232,240,0.85);margin-top:2px;">${this.escapeHtml(message)}</div>` : ""}
        </div>
        <button type="button" aria-label="Close notification" style="background:none;border:none;color:rgba(255,255,255,0.65);font-size:1rem;line-height:1;padding:0 2px;">&times;</button>
      `;

      const closeBtn = toast.querySelector("button");
      const dismiss = () => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(6px)";
        toast.style.transition = "all 160ms ease";
        setTimeout(() => toast.remove(), 170);
      };
      closeBtn.addEventListener("click", dismiss);
      container.appendChild(toast);
      if (duration > 0) setTimeout(dismiss, duration);
    },

    openModal(modalId) {
      const el = document.getElementById(modalId);
      if (!el) return;
      el.classList.add("open");
      document.body.style.overflow = "hidden";
    },

    closeModal(modalId) {
      const el = document.getElementById(modalId);
      if (!el) return;
      el.classList.remove("open");
      document.body.style.overflow = "";
    },

    bindModalDismissals() {
      document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
        backdrop.addEventListener("click", (e) => {
          if (e.target === backdrop) {
            backdrop.classList.remove("open");
            document.body.style.overflow = "";
          }
        });
      });

      document.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetId = btn.getAttribute("data-close-modal");
          this.closeModal(targetId);
        });
      });
    },

    statusBadge(status) {
      const s = String(status || "").toLowerCase();
      if (["approved", "active", "checked in", "completed", "resolved", "available"].includes(s)) {
        return `<span class="badge badge-success"><span class="badge-dot"></span>${this.escapeHtml(status)}</span>`;
      }
      if (["pending", "investigating", "warning", "overstay", "overstay flag", "reserved"].includes(s)) {
        return `<span class="badge badge-warning"><span class="badge-dot"></span>${this.escapeHtml(status)}</span>`;
      }
      if (["rejected", "open", "high", "critical", "duplicate", "occupied"].includes(s)) {
        return `<span class="badge badge-danger"><span class="badge-dot"></span>${this.escapeHtml(status)}</span>`;
      }
      if (["faculty", "outside"].includes(s)) {
        return `<span class="badge badge-navy">${this.escapeHtml(status)}</span>`;
      }
      return `<span class="badge badge-neutral">${this.escapeHtml(status)}</span>`;
    }
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop.open").forEach((m) => {
        m.classList.remove("open");
        document.body.style.overflow = "";
      });
    }
  });
})();

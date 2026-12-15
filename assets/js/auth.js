/* ==========================================================================
   BikeVault Authentication & Role-Based Access Control (Frontend Prototype)
   --------------------------------------------------------------------------
   SECURITY NOTE: Static frontend prototype only. Production authentication
   (bcrypt/Argon2 hashing, signed HttpOnly cookies/JWT, server-side RBAC)
   MUST be enforced by a backend REST API before production deployment.
   No hardcoded passwords are stored in this file.
   ========================================================================== */

(function () {
  const ACCOUNTS_KEY = "bikevault_auth_accounts";
  const SESSION_KEY = "bikevault_auth_session";

  // Synthetic prototype-only demo personas (no real PII, no hardcoded passwords)
  const DEMO_ACCOUNTS = [
    {
      id: "ADM-DEMO-01",
      name: "Alex Rahman",
      email: "admin.demo@bikevault.example",
      role: "admin",
      roleLabel: "Garage Administrator",
      department: "Campus Transport & Security",
      initials: "AR",
      isDemo: true
    },
    {
      id: "STU-DEMO-01",
      name: "Rafiul Karim",
      email: "rider.demo@bikevault.example",
      role: "student",
      roleLabel: "Student / Faculty Rider",
      department: "Software Engineering",
      initials: "RK",
      isDemo: true
    },
    {
      id: "GATE-DEMO-01",
      name: "Tariq Hasan",
      email: "gate1.demo@bikevault.example",
      role: "attendant",
      roleLabel: "Gate Attendant",
      department: "Main Gate Booth 1",
      initials: "TH",
      isDemo: true
    }
  ];

  const ROLE_HOME = {
    admin: "admin-dashboard.html",
    student: "student-dashboard.html",
    attendant: "attendant-dashboard.html"
  };

  const ROLE_LABELS = {
    admin: "Garage Administrator",
    student: "Student / Faculty Rider",
    attendant: "Gate Attendant"
  };

  // Explicit page-level RBAC matrix (enforced UI-side; backend must also enforce)
  const ROLE_PERMISSIONS = {
    admin: [
      "admin-dashboard",
      "garage-zones",
      "vehicles",
      "parking-logs",
      "incidents",
      "reports",
      "users"
    ],
    student: [
      "student-dashboard",
      "vehicles",
      "garage-zones",
      "parking-logs",
      "incidents"
    ],
    attendant: [
      "attendant-dashboard",
      "garage-zones",
      "parking-logs",
      "vehicles",
      "incidents"
    ]
  };

  function isLocalPreviewHost() {
    const host = (window.location && window.location.hostname ? window.location.hostname : "").toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
  }

  function makeInitials(name) {
    const parts = String(name || "BV").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function generateSaltHex() {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      return toHex(bytes);
    }
    return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
  }

  async function hashPassword(password, saltHex) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Secure Web Crypto API is unavailable in this browser context.");
    }
    const enc = new TextEncoder();
    const data = enc.encode(`${saltHex}:${password}`);
    const digest = await window.crypto.subtle.digest("SHA-256", data);
    return toHex(digest);
  }

  function sanitizeStoredAccount(acc) {
    if (!acc || typeof acc !== "object") return null;
    const clean = {
      id: String(acc.id || "").trim(),
      name: String(acc.name || "").trim(),
      email: String(acc.email || "").trim().toLowerCase(),
      role: ROLE_HOME[acc.role] ? acc.role : "student",
      roleLabel: String(acc.roleLabel || ROLE_LABELS[acc.role] || "Student / Faculty Rider"),
      department: String(acc.department || "Campus"),
      initials: String(acc.initials || makeInitials(acc.name)),
      isDemo: Boolean(acc.isDemo),
      passwordSalt: acc.passwordSalt ? String(acc.passwordSalt) : "",
      passwordHash: acc.passwordHash ? String(acc.passwordHash) : "",
      createdAt: acc.createdAt || undefined
    };
    return clean;
  }

  function ensureDemoAccounts() {
    let stored = [];
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (raw) stored = JSON.parse(raw);
    } catch (_) {
      stored = [];
    }

    if (!Array.isArray(stored) || !stored.length) {
      stored = DEMO_ACCOUNTS.map((a) => ({ ...a }));
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(stored));
      return stored;
    }

    let changed = false;
    const sanitized = stored
      .map((item) => {
        if (item && Object.prototype.hasOwnProperty.call(item, "demoCode")) {
          changed = true;
        }
        return sanitizeStoredAccount(item);
      })
      .filter(Boolean);

    DEMO_ACCOUNTS.forEach((demo) => {
      const exists = sanitized.some((acc) => acc.email.toLowerCase() === demo.email.toLowerCase());
      if (!exists) {
        sanitized.push({ ...demo });
        changed = true;
      }
    });

    if (changed) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(sanitized));
    }
    return sanitized;
  }

  function saveAccounts(list) {
    const clean = (Array.isArray(list) ? list : []).map(sanitizeStoredAccount).filter(Boolean);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(clean));
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.role || !ROLE_HOME[parsed.role]) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function createSessionFromAccount(acc) {
    const session = {
      userId: acc.id,
      name: acc.name,
      email: acc.email,
      role: acc.role,
      roleLabel: ROLE_LABELS[acc.role] || acc.roleLabel || "User",
      department: acc.department || "Campus",
      initials: acc.initials || makeInitials(acc.name),
      isDemo: Boolean(acc.isDemo),
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem("bikevault_active_role", session.role);
    }
    return session;
  }

  function isInPagesDir() {
    return window.location.pathname.toLowerCase().includes("/pages/");
  }

  function getDashboardUrl(roleKey, fromRoot = false) {
    const page = ROLE_HOME[roleKey] || ROLE_HOME.student;
    if (fromRoot) return `./pages/${page}`;
    return isInPagesDir() ? page : `./pages/${page}`;
  }

  function getLoginUrl() {
    return isInPagesDir() ? "../index.html" : "./index.html";
  }

  const AUTH_API = {
    ROLE_LABELS,
    ROLE_PERMISSIONS,
    isLocalPreviewHost,

    getDemoAccounts() {
      if (!isLocalPreviewHost()) return [];
      return DEMO_ACCOUNTS.map((a) => ({
        id: a.id,
        name: a.name,
        email: a.email,
        role: a.role,
        roleLabel: a.roleLabel,
        department: a.department,
        initials: a.initials,
        isDemo: true
      }));
    },

    getAccounts() {
      return ensureDemoAccounts().map(({ passwordHash, passwordSalt, ...pub }) => pub);
    },

    getSession() {
      return getSession();
    },

    isAuthenticated() {
      return Boolean(getSession());
    },

    async login(identifier, password) {
      const idOrEmail = String(identifier || "").trim().toLowerCase();
      const pw = String(password || "");
      if (!idOrEmail || !pw) {
        return { ok: false, error: "Please enter both your email/ID and password." };
      }
      if (idOrEmail.length > 120 || pw.length > 128) {
        return { ok: false, error: "Input exceeds maximum allowed length." };
      }

      const accounts = ensureDemoAccounts();
      const match = accounts.find(
        (acc) => acc.email.toLowerCase() === idOrEmail || acc.id.toLowerCase() === idOrEmail
      );

      if (!match) {
        return { ok: false, error: "Invalid email/ID or password." };
      }

      if (match.isDemo || !match.passwordHash || !match.passwordSalt) {
        return {
          ok: false,
          error: isLocalPreviewHost()
            ? "Demo accounts use one-click Demo Login on localhost rather than hardcoded passwords."
            : "Account requires backend authentication or self-registration."
        };
      }

      try {
        const candidateHash = await hashPassword(pw, match.passwordSalt);
        if (candidateHash !== match.passwordHash) {
          return { ok: false, error: "Invalid email/ID or password." };
        }
      } catch (err) {
        return { ok: false, error: err && err.message ? err.message : "Authentication error." };
      }

      const session = createSessionFromAccount(match);
      return { ok: true, session };
    },

    loginAsDemo(roleKey) {
      if (!isLocalPreviewHost()) return null;
      const match = DEMO_ACCOUNTS.find((a) => a.role === roleKey);
      if (!match) return null;
      return createSessionFromAccount(match);
    },

    async registerUser({ name, id, category, department, email, password }) {
      const cleanName = String(name || "").trim();
      const cleanId = String(id || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanDept = String(department || "Campus").trim();
      const pw = String(password || "");

      if (!cleanName || !cleanId || !cleanEmail || !pw) {
        return { ok: false, error: "Please complete all required registration fields." };
      }
      if (cleanName.length > 80 || cleanId.length > 32 || cleanEmail.length > 120 || cleanDept.length > 80) {
        return { ok: false, error: "One or more fields exceed the allowed character limit." };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (!/^[A-Za-z0-9._-]+$/.test(cleanId)) {
        return { ok: false, error: "User / Student ID may only contain letters, numbers, '.', '_' or '-'." };
      }
      if (pw.length < 8 || pw.length > 128) {
        return { ok: false, error: "Password must be between 8 and 128 characters long." };
      }

      const accounts = ensureDemoAccounts();
      if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: "An account with this email is already registered." };
      }
      if (accounts.some((a) => a.id.toLowerCase() === cleanId.toLowerCase())) {
        return { ok: false, error: "This Student / Staff ID is already registered." };
      }

      let passwordSalt = "";
      let passwordHash = "";
      try {
        passwordSalt = generateSaltHex();
        passwordHash = await hashPassword(pw, passwordSalt);
      } catch (err) {
        return { ok: false, error: err && err.message ? err.message : "Password hashing unavailable in this context." };
      }

      // Public self-registration strictly assigns Rider role ("student"); never Admin or Attendant
      const assignedRole = "student";
      const newAcc = {
        id: cleanId,
        name: cleanName,
        email: cleanEmail,
        passwordSalt,
        passwordHash,
        role: assignedRole,
        roleLabel: category === "Faculty" ? "Faculty Rider" : ROLE_LABELS[assignedRole],
        department: cleanDept,
        initials: makeInitials(cleanName),
        isDemo: false,
        createdAt: new Date().toISOString()
      };

      accounts.push(newAcc);
      saveAccounts(accounts);

      const session = createSessionFromAccount(newAcc);
      return { ok: true, session };
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.removeItem("bikevault_active_role");
      }
      window.location.href = `${getLoginUrl()}?logged_out=1`;
    },

    canAccessPage(roleKey, pageId) {
      const allowed = ROLE_PERMISSIONS[roleKey] || [];
      return allowed.includes(pageId);
    },

    getDashboardUrl,

    enforcePageGuard() {
      const pageId = document.body ? document.body.dataset.page : "";
      if (!pageId || pageId === "login" || pageId === "register") return true;

      const session = getSession();
      if (!session) {
        window.location.replace(`${getLoginUrl()}?reason=auth_required`);
        return false;
      }

      if (!this.canAccessPage(session.role, pageId)) {
        const home = getDashboardUrl(session.role, false);
        window.location.replace(`${home}?denied=1`);
        return false;
      }

      return true;
    },

    handleUrlNotices() {
      const params = new URLSearchParams(window.location.search);
      if (!window.BV_UI) return;

      if (params.get("denied") === "1") {
        window.BV_UI.showToast(
          "Access Restricted",
          "You do not have permission to view that page with your current role.",
          "warning",
          4500
        );
      } else if (params.get("reason") === "auth_required") {
        window.BV_UI.showToast(
          "Sign In Required",
          "Please sign in to access protected BikeVault pages.",
          "warning",
          4500
        );
      } else if (params.get("logged_out") === "1") {
        window.BV_UI.showToast(
          "Signed Out",
          "Your BikeVault session has been cleared.",
          "navy",
          3600
        );
      }
    }
  };

  window.BV_AUTH = AUTH_API;
  ensureDemoAccounts();
  AUTH_API.enforcePageGuard();
})();

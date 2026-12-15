/* ==========================================================================
   BikeVault Login & Quick Sign-Up Controller (Stage 3 Demo Auth)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const signinForm = document.getElementById("bv-signin-form");
  const signupForm = document.getElementById("bv-signup-form");
  const tabBtns = document.querySelectorAll("[data-auth-tab]");
  const togglePwBtn = document.getElementById("bv-toggle-pw");
  const pwInput = document.getElementById("login-password");
  const roleSelect = document.getElementById("login-role");
  const emailInput = document.getElementById("login-email");
  const forgotLink = document.getElementById("bv-forgot-link");
  const demoBox = document.getElementById("bv-demo-access-box");
  const errorBanner = document.getElementById("login-error-banner");
  const errorText = document.getElementById("login-error-text");

  const sessionBanner = document.getElementById("active-session-banner");
  const sessionTitle = document.getElementById("active-session-title");
  const sessionSub = document.getElementById("active-session-sub");
  const sessionGo = document.getElementById("active-session-go");
  const sessionLogout = document.getElementById("active-session-logout");

  function showError(msg) {
    if (errorBanner && errorText) {
      errorText.textContent = msg;
      errorBanner.style.display = "flex";
    }
    window.BV_UI.showToast("Authentication Failed", msg, "danger");
  }

  function clearError() {
    if (errorBanner) errorBanner.style.display = "none";
  }

  // Show active session notice if already signed in
  const existingSession = window.BV_AUTH.getSession();
  if (existingSession && sessionBanner) {
    sessionBanner.style.display = "flex";
    sessionTitle.textContent = `Active session: ${existingSession.name}`;
    sessionSub.textContent = `${existingSession.roleLabel} (${existingSession.email})`;
    sessionGo.href = window.BV_AUTH.getDashboardUrl(existingSession.role, true);
    if (sessionLogout) {
      sessionLogout.addEventListener("click", () => {
        window.BV_AUTH.logout();
      });
    }
  }

  // Handle URL notices (?reason=auth_required, ?logged_out=1)
  window.BV_AUTH.handleUrlNotices();

  // Auth Tabs (Sign In / Quick Sign Up)
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      clearError();
      const target = btn.getAttribute("data-auth-tab");
      tabBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      if (target === "signin") {
        signinForm.style.display = "block";
        signupForm.style.display = "none";
      } else {
        signinForm.style.display = "none";
        signupForm.style.display = "block";
      }
    });
  });

  // Show demo quick-launch panel strictly on localhost/127.0.0.1 preview hosts
  if (demoBox && window.BV_AUTH && window.BV_AUTH.isLocalPreviewHost()) {
    demoBox.style.display = "block";
  }

  // Optional demo role selector fills email only (never autofills hardcoded passwords)
  if (roleSelect && emailInput) {
    roleSelect.addEventListener("change", () => {
      clearError();
      const demo = window.BV_AUTH.getDemoAccounts().find((a) => a.role === roleSelect.value);
      if (demo) {
        emailInput.value = demo.email;
      }
    });
  }

  // Password show/hide
  if (togglePwBtn && pwInput) {
    togglePwBtn.addEventListener("click", () => {
      const isHidden = pwInput.type === "password";
      pwInput.type = isHidden ? "text" : "password";
      togglePwBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    });
  }

  // Sign In submit (localStorage hashed auth + role-based redirect)
  if (signinForm) {
    signinForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearError();
      const res = await window.BV_AUTH.login(emailInput.value, pwInput.value);
      if (!res.ok) {
        showError(res.error);
        return;
      }
      window.location.href = window.BV_AUTH.getDashboardUrl(res.session.role, true);
    });
  }

  // Quick Rider Sign Up submit (hashes password with salted SHA-256 + creates Rider session)
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearError();
      const name = document.getElementById("reg-name").value.trim();
      const id = document.getElementById("reg-id").value.trim();
      const category = document.getElementById("reg-type").value;
      const email = document.getElementById("reg-email").value.trim();
      const password = document.getElementById("reg-pw").value;

      const res = await window.BV_AUTH.registerUser({
        name,
        id,
        category,
        department: "Campus Rider",
        email,
        password
      });

      if (!res.ok) {
        showError(res.error);
        return;
      }

      window.BV_UI.showToast("Rider Account Created", "Redirecting to your Student/Faculty Rider Dashboard...", "success");
      setTimeout(() => {
        window.location.href = window.BV_AUTH.getDashboardUrl(res.session.role, true);
      }, 450);
    });
  }

  // Forgot password prompt
  if (forgotLink) {
    forgotLink.addEventListener("click", (e) => {
      e.preventDefault();
      window.BV_UI.showToast(
        "Demo Account Recovery",
        "Use one of the Demo Test Accounts below or register a new account via the Registration page.",
        "navy"
      );
    });
  }

  // Quick Demo Account Launchers
  document.querySelectorAll("[data-demo-login]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.getAttribute("data-demo-login");
      const session = window.BV_AUTH.loginAsDemo(role);
      if (session) {
        window.location.href = window.BV_AUTH.getDashboardUrl(session.role, true);
      }
    });
  });
});

/* ==========================================================================
   BikeVault Registration Page Controller (Stage 3 localStorage Demo Auth)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("bv-register-page-form");
  const errorBanner = document.getElementById("reg-error-banner");
  const errorText = document.getElementById("reg-error-text");

  function showError(msg) {
    if (errorBanner && errorText) {
      errorText.textContent = msg;
      errorBanner.style.display = "flex";
    }
    if (window.BV_UI) window.BV_UI.showToast("Registration Error", msg, "danger");
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errorBanner) errorBanner.style.display = "none";

      const name = document.getElementById("reg-fullname").value.trim();
      const id = document.getElementById("reg-userid").value.trim();
      const category = document.getElementById("reg-category").value;
      const department = document.getElementById("reg-dept").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const password = document.getElementById("reg-password").value;
      const confirm = document.getElementById("reg-confirm").value;

      if (!name || !id || !department || !email || !password) {
        showError("Please fill in all required registration fields.");
        return;
      }

      if (password !== confirm) {
        showError("Passwords do not match.");
        return;
      }

      const res = await window.BV_AUTH.registerUser({
        name,
        id,
        category,
        department,
        email,
        password
      });

      if (!res.ok) {
        showError(res.error);
        return;
      }

      window.BV_UI.showToast(
        "Account Created",
        `Welcome ${res.session.name}! Redirecting to your ${res.session.roleLabel} dashboard...`,
        "success"
      );

      setTimeout(() => {
        window.location.href = window.BV_AUTH.getDashboardUrl(res.session.role, false);
      }, 450);
    });
  }
});

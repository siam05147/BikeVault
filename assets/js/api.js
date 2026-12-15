/* Connects the existing UI to the REST API (replaces localStorage data). */
(function () {
  const S = window.BV_STATE, A = window.BV_AUTH, KEY = "bikevault_auth_session";
  const login = () => (location.pathname.includes("/pages/") ? "../index.html" : "./index.html");

  // Synchronous on purpose: the page controllers expect data immediately.
  function call(method, url, body) {
    const x = new XMLHttpRequest();
    x.open(method, url, false);
    x.setRequestHeader("Content-Type", "application/json");
    x.send(body ? JSON.stringify(body) : null);
    let data = {};
    try { data = JSON.parse(x.responseText); } catch (_) {}
    return { ok: x.status >= 200 && x.status < 300, status: x.status, data };
  }

  let db = { slots: [], vehicles: [], logs: [], incidents: [], notifications: [], counters: { checkIns: 0, checkOuts: 0 }, users: [] };
  function load() {
    if (!A.getSession()) return;
    const r = call("GET", "/api/state");
    if (r.ok) db = r.data;
    else if (r.status === 401) { localStorage.removeItem(KEY); location.replace(login()); }
  }
  const copy = (x) => JSON.parse(JSON.stringify(x));
  function send(method, url, body) {
    const r = call(method, url, body);
    load();
    if (!r.ok && window.BV_UI) window.BV_UI.showToast("Not Saved", r.data.error || "Server error", "danger");
    return r.ok ? { ...r.data, ok: true } : { ok: false, error: r.data.error || "Server error" };
  }

  Object.assign(S, {
    getVehicles: () => copy(db.vehicles),
    getSlots: () => copy(db.slots),
    getParkingLogs: () => copy(db.logs),
    getIncidents: () => copy(db.incidents),
    getNotifications: () => copy(db.notifications),
    getGateCounters: () => copy(db.counters),
    saveVehicles: (list) => send("PUT", "/api/vehicles", { list }),
    saveIncidents: (list) => send("PUT", "/api/incidents", { list }),
    saveNotifications: (list) => send("PUT", "/api/notifications", { list }),
    checkInVehicleToSlot: (vehicleId, slotCode, gate = "Gate 1 (Main)") => send("POST", "/api/checkin", { vehicleId, slotCode, gate }),
    checkOutSlot: (slotCode) => send("POST", "/api/checkout", { slotCode }),
    updateSlotStatus: (code, state) => send("POST", "/api/slot", { code, state })
  });

  function start(r) {
    if (!r.ok) return { ok: false, error: r.data.error || "Server unavailable." };
    const u = r.data.user;
    const session = { ...u, userId: u.id, initials: u.name.slice(0, 2).toUpperCase() };
    localStorage.setItem(KEY, JSON.stringify(session));
    return { ok: true, session };
  }
  const logout = A.logout.bind(A);
  Object.assign(A, {
    login: async (identifier, password) => start(call("POST", "/api/login", { identifier, password })),
    registerUser: async (form) => start(call("POST", "/api/register", form)),
    logout: () => { call("POST", "/api/logout"); logout(); },
    isLocalPreviewHost: () => false,
    loginAsDemo: () => null,
    getDemoAccounts: () => [],
    getAccounts: () => copy(db.users)
  });

  // remove built-in sample people
  window.BV_DATA.users = [];
  localStorage.removeItem("bikevault_provisioned_users");
  load();
})();

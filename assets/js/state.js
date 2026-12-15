/* ==========================================================================
   BikeVault Client State & Role Context (Stage 1 Demo Persistence)
   ========================================================================== */

(function () {
  const ROLE_KEY = "bikevault_active_role";
  const VEHICLES_KEY = "bikevault_vehicles";
  const INCIDENTS_KEY = "bikevault_incidents";
  const NOTIFS_KEY = "bikevault_notifications";
  const LOGS_KEY = "bikevault_parking_logs";
  const SLOTS_KEY = "bikevault_garage_slots";
  const GATE_COUNTERS_KEY = "bikevault_gate_counters";
  const SIDEBAR_COLLAPSED_KEY = "bikevault_sidebar_collapsed";

  function buildInitialSlots(logs) {
    const activeBySlot = {};
    (logs || []).forEach((l) => {
      if (l.status === "Active" || l.status === "Overstay") {
        activeBySlot[l.slot] = l;
      }
    });

    const slots = [];
    (window.BV_DATA.zones || []).forEach((zone) => {
      for (let i = 1; i <= zone.totalSlots; i++) {
        const code = `${zone.prefix}-${String(i).padStart(3, "0")}`;
        const activeLog = activeBySlot[code];

        let state = "available";
        let vehicleCategory = zone.id === "zone-a" ? "Bicycle" : zone.id === "zone-b" ? "Motorcycle" : i % 3 === 0 ? "Bicycle" : "Motorcycle";
        let session = null;

        if (activeLog) {
          state = "occupied";
          vehicleCategory = activeLog.vehicleType;
          session = {
            logId: activeLog.id,
            passId: activeLog.passId,
            riderName: activeLog.riderName,
            riderId: activeLog.riderId,
            vehicle: activeLog.vehicle,
            vehicleType: activeLog.vehicleType,
            identifier: activeLog.identifier,
            gate: activeLog.gate,
            checkIn: activeLog.checkIn,
            duration: activeLog.duration,
            status: activeLog.status
          };
        } else if (zone.id === "zone-a") {
          if (i >= 49) {
            state = "maintenance";
          } else if (i >= 46 && i <= 48) {
            state = "reserved";
          } else if (i <= 33 && i % 3 !== 0) {
            state = "occupied";
            session = {
              logId: `LOG-7${100 + i}`,
              passId: `BV-2026-1${String(i).padStart(3, "0")}`,
              riderName: "Registered Cyclist",
              riderId: `STU-DEMO-${200 + i}`,
              vehicle: i % 2 === 0 ? "Phoenix Tornado 27.5" : "Duranta Alloy MTB",
              vehicleType: "Bicycle",
              identifier: `FRM-A-${3000 + i}`,
              gate: "Gate 2 (North)",
              checkIn: "29 Nov, 08:35 AM",
              duration: "3h 50m (Active)",
              status: "Active"
            };
          }
        } else if (zone.id === "zone-b") {
          if (i >= 69) {
            state = "maintenance";
          } else if (i >= 65 && i <= 68) {
            state = "reserved";
          } else if (i <= 56 && i % 4 !== 0) {
            state = "occupied";
            session = {
              logId: `LOG-7${200 + i}`,
              passId: `BV-2026-2${String(i).padStart(3, "0")}`,
              riderName: "Motorcycle Rider",
              riderId: `STU-DEMO-${400 + i}`,
              vehicle: i % 3 === 0 ? "Yamaha FZ-S V3" : i % 2 === 0 ? "Bajaj Pulsar 150" : "TVS Apache RTR 160",
              vehicleType: "Motorcycle",
              identifier: `DEMO-LA-${20 + i}-41${String(i).padStart(2, "0")}`,
              gate: "Gate 1 (Main)",
              checkIn: "29 Nov, 08:50 AM",
              duration: "3h 35m (Active)",
              status: "Active"
            };
          }
        } else if (zone.id === "zone-c") {
          if (i === 30) {
            state = "maintenance";
          } else if (i >= 24 && i <= 29) {
            state = "reserved";
          } else if (i <= 20 && (i % 2 === 1 || i === 2 || i === 4 || i === 8)) {
            state = "occupied";
            const isBike = i % 3 === 0;
            vehicleCategory = isBike ? "Bicycle" : "Motorcycle";
            session = {
              logId: `LOG-7${300 + i}`,
              passId: `BV-2026-7${String(i).padStart(3, "0")}`,
              riderName: "Faculty / Staff Rider",
              riderId: `FAC-DEMO-${100 + i}`,
              vehicle: isBike ? "Trek FX 2 Disc" : "Honda CB Trigger 150",
              vehicleType: vehicleCategory,
              identifier: isBike ? `FAC-FRM-${500 + i}` : `Dhaka Metro-HA-18-30${String(i).padStart(2, "0")}`,
              gate: "Gate 1 (Main)",
              checkIn: "29 Nov, 08:25 AM",
              duration: "4h 00m (Active)",
              status: "Active"
            };
          }
        }

        slots.push({
          code,
          number: i,
          zoneId: zone.id,
          zoneCode: zone.code,
          zoneName: zone.name,
          allowedType: zone.vehicleType,
          vehicleCategory,
          state,
          session
        });
      }
    });

    return slots;
  }

  function getDefaultRoleFromPage() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes("student-dashboard")) return "student";
    if (path.includes("attendant-dashboard")) return "attendant";
    if (path.includes("admin-dashboard")) return "admin";
    return sessionStorage.getItem(ROLE_KEY) || "admin";
  }

  window.BV_STATE = {
    getRole() {
      if (window.BV_AUTH) {
        const session = window.BV_AUTH.getSession();
        if (session && session.role) return session.role;
      }
      return getDefaultRoleFromPage();
    },

    setRole(roleKey) {
      if (window.BV_AUTH) {
        const session = window.BV_AUTH.loginAsDemo(roleKey);
        if (!session) return null;
        return session;
      }
      return null;
    },

    getRoleConfig() {
      const roleKey = this.getRole();
      const base = window.BV_DATA.roles[roleKey] || window.BV_DATA.roles.admin;
      if (window.BV_AUTH) {
        const session = window.BV_AUTH.getSession();
        if (session) {
          return {
            ...base,
            label: session.roleLabel || base.label,
            user: {
              name: session.name,
              id: session.userId,
              email: session.email,
              department: session.department,
              initials: session.initials
            }
          };
        }
      }
      return base;
    },

    getVehicles() {
      const saved = localStorage.getItem(VEHICLES_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        } catch (_) {}
      }
      const seeded = window.BV_DATA.vehicles.map((v) => ({ ...v }));
      localStorage.setItem(VEHICLES_KEY, JSON.stringify(seeded));
      return seeded;
    },

    saveVehicles(list) {
      localStorage.setItem(VEHICLES_KEY, JSON.stringify(list));
    },

    generateUniquePassId() {
      const existing = new Set(this.getVehicles().map((v) => v.passId));
      this.getSlots().forEach((s) => {
        if (s.session && s.session.passId) existing.add(s.session.passId);
      });
      this.getParkingLogs().forEach((l) => {
        if (l.passId) existing.add(l.passId);
      });
      let candidate = "";
      do {
        candidate = `BV-2026-${Math.floor(3000 + Math.random() * 6999)}`;
      } while (existing.has(candidate));
      return candidate;
    },

    getIncidents() {
      const saved = localStorage.getItem(INCIDENTS_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        } catch (_) {}
      }
      return window.BV_DATA.incidents.map((i) => ({ ...i }));
    },

    saveIncidents(list) {
      localStorage.setItem(INCIDENTS_KEY, JSON.stringify(list));
    },

    getNotifications() {
      const saved = localStorage.getItem(NOTIFS_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        } catch (_) {}
      }
      return window.BV_DATA.notifications.map((n) => ({ ...n }));
    },

    saveNotifications(list) {
      localStorage.setItem(NOTIFS_KEY, JSON.stringify(list));
    },

    pushNotification({ title, desc, type = "navy", href = "vehicles.html" }) {
      const list = this.getNotifications();
      list.unshift({
        id: `N-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        title,
        desc,
        time: "Just now",
        type,
        unread: true,
        href
      });
      this.saveNotifications(list.slice(0, 15));
    },

    toggleNotificationRead(id) {
      const list = this.getNotifications();
      const target = list.find((n) => n.id === id);
      if (target) {
        target.unread = !target.unread;
        this.saveNotifications(list);
      }
      return list;
    },

    dismissNotification(id) {
      const list = this.getNotifications().filter((n) => n.id !== id);
      this.saveNotifications(list);
      return list;
    },

    clearReadNotifications() {
      const list = this.getNotifications().filter((n) => n.unread);
      this.saveNotifications(list);
      return list;
    },

    parseRecordIsoDate(labelOrIso) {
      const raw = String(labelOrIso || "").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
      if (!raw || /just now|today/i.test(raw)) {
        return new Date().toISOString().slice(0, 10);
      }
      const m = raw.match(/(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i);
      if (m) {
        const months = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12" };
        const day = m[1].padStart(2, "0");
        const mon = months[m[2].toLowerCase()] || "11";
        return `2026-${mon}-${day}`;
      }
      return new Date().toISOString().slice(0, 10);
    },

    getSidebarCollapsed() {
      return sessionStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
    },

    setSidebarCollapsed(collapsed) {
      sessionStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? "1" : "0");
    },

    getParkingLogs() {
      const saved = localStorage.getItem(LOGS_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        } catch (_) {}
      }
      const seeded = window.BV_DATA.parkingLogs.map((l) => ({ ...l }));
      localStorage.setItem(LOGS_KEY, JSON.stringify(seeded));
      return seeded;
    },

    saveParkingLogs(list) {
      localStorage.setItem(LOGS_KEY, JSON.stringify(list));
    },

    getSlots() {
      const saved = localStorage.getItem(SLOTS_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length === 150) return parsed;
        } catch (_) {}
      }
      const logs = this.getParkingLogs();
      const seeded = buildInitialSlots(logs);
      localStorage.setItem(SLOTS_KEY, JSON.stringify(seeded));
      return seeded;
    },

    saveSlots(list) {
      localStorage.setItem(SLOTS_KEY, JSON.stringify(list));
    },

    getZoneStats() {
      const slots = this.getSlots();
      return (window.BV_DATA.zones || []).map((zone) => {
        const zSlots = slots.filter((s) => s.zoneId === zone.id);
        const totalSlots = zSlots.length || zone.totalSlots;
        const available = zSlots.filter((s) => s.state === "available").length;
        const occupied = zSlots.filter((s) => s.state === "occupied").length;
        const reserved = zSlots.filter((s) => s.state === "reserved").length;
        const maintenance = zSlots.filter((s) => s.state === "maintenance").length;
        const overstay = zSlots.filter((s) => s.state === "occupied" && s.session && s.session.status === "Overstay").length;
        const bicycleOccupied = zSlots.filter((s) => s.state === "occupied" && s.session && s.session.vehicleType === "Bicycle").length;
        const motorcycleOccupied = zSlots.filter((s) => s.state === "occupied" && (!s.session || s.session.vehicleType !== "Bicycle")).length;
        return {
          ...zone,
          totalSlots,
          available,
          occupied,
          reserved,
          maintenance,
          overstay,
          bicycleOccupied,
          motorcycleOccupied
        };
      });
    },

    getOverallSlotStats() {
      const zones = this.getZoneStats();
      const total = zones.reduce((acc, z) => acc + z.totalSlots, 0);
      const available = zones.reduce((acc, z) => acc + z.available, 0);
      const occupied = zones.reduce((acc, z) => acc + z.occupied, 0);
      const reserved = zones.reduce((acc, z) => acc + z.reserved, 0);
      const maintenance = zones.reduce((acc, z) => acc + z.maintenance, 0);
      const overstay = zones.reduce((acc, z) => acc + z.overstay, 0);
      const bicycleOccupied = zones.reduce((acc, z) => acc + z.bicycleOccupied, 0);
      const motorcycleOccupied = zones.reduce((acc, z) => acc + z.motorcycleOccupied, 0);
      const pct = total ? ((occupied / total) * 100).toFixed(1) : "0.0";
      const availPct = total ? ((available / total) * 100).toFixed(1) : "0.0";
      return {
        total,
        available,
        occupied,
        reserved,
        maintenance,
        overstay,
        bicycleOccupied,
        motorcycleOccupied,
        pct,
        availPct
      };
    },

    updateSlotStatus(slotCode, nextStatus) {
      const slots = this.getSlots();
      const target = slots.find((s) => s.code === slotCode);
      if (!target) return { ok: false, error: "Slot not found." };
      if (target.state === "occupied" && nextStatus !== "occupied") {
        return { ok: false, error: "Check out the active vehicle session before changing slot state." };
      }
      target.state = nextStatus;
      if (nextStatus !== "occupied") target.session = null;
      this.saveSlots(slots);
      return { ok: true, slot: target };
    },

    findNextAvailableSlotCode(zoneCode) {
      const slots = this.getSlots();
      const match = slots.find((s) => s.zoneCode === zoneCode && s.state === "available");
      return match ? match.code : null;
    },

    checkInVehicleToSlot(vehicleId, preferredSlotCode = null, gate = "Gate 1 (Main)") {
      const vehicles = this.getVehicles();
      const v = vehicles.find((x) => x.id === vehicleId);
      if (!v) return { ok: false, error: "Vehicle not found." };
      if (v.parkedState === "Checked In" || v.parkedState === "Overstay") {
        return { ok: false, error: `Vehicle already parked at ${v.slot}.` };
      }

      const slots = this.getSlots();
      const existingOccupied = slots.find(
        (s) => s.state === "occupied" && s.session && (s.session.passId === v.passId || s.session.identifier === v.identifier)
      );
      if (existingOccupied) {
        return { ok: false, error: `Vehicle already occupies slot ${existingOccupied.code}.` };
      }
      let targetSlot = preferredSlotCode
        ? slots.find((s) => s.code === preferredSlotCode && s.state === "available")
        : null;
      if (!targetSlot) {
        targetSlot = slots.find((s) => s.zoneCode === v.zone && s.state === "available");
      }
      if (!targetSlot) {
        return { ok: false, error: `No available slots remaining in ${v.zone}.` };
      }

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const dateShort = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
      const checkInLabel = `${dateShort}, ${timeStr}`;
      const isoDate = now.toISOString().slice(0, 10);
      const logId = `LOG-${Math.floor(8850 + Math.random() * 1100)}`;

      const sessionObj = {
        id: logId,
        passId: v.passId,
        riderName: v.ownerName,
        riderId: v.ownerId,
        vehicle: `${v.brand} ${v.model}`,
        vehicleType: v.type,
        identifier: v.identifier,
        gate,
        zone: targetSlot.zoneCode,
        slot: targetSlot.code,
        checkIn: checkInLabel,
        isoDate,
        checkOut: "—",
        duration: "Just checked in",
        status: "Active"
      };

      targetSlot.state = "occupied";
      targetSlot.vehicleCategory = v.type;
      targetSlot.session = {
        logId,
        passId: v.passId,
        riderName: v.ownerName,
        riderId: v.ownerId,
        vehicle: `${v.brand} ${v.model}`,
        vehicleType: v.type,
        identifier: v.identifier,
        gate,
        checkIn: checkInLabel,
        duration: "Active",
        status: "Active"
      };

      v.parkedState = "Checked In";
      v.slot = targetSlot.code;
      v.checkInTime = timeStr;

      const logs = this.getParkingLogs();
      logs.unshift(sessionObj);

      this.saveSlots(slots);
      this.saveVehicles(vehicles);
      this.saveParkingLogs(logs);
      this.incrementGateCounter("checkIns");

      return { ok: true, slotCode: targetSlot.code, log: sessionObj, vehicle: v };
    },

    checkOutSlot(slotCode) {
      const slots = this.getSlots();
      const targetSlot = slots.find((s) => s.code === slotCode);
      if (!targetSlot || targetSlot.state !== "occupied") {
        return { ok: false, error: "Slot does not have an active parked session." };
      }

      const session = targetSlot.session;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const dateShort = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
      const checkOutLabel = `${dateShort}, ${timeStr}`;

      const logs = this.getParkingLogs();
      const logMatch = logs.find(
        (l) => (session && l.id === session.logId) || (l.slot === slotCode && (l.status === "Active" || l.status === "Overstay"))
      );
      if (logMatch) {
        logMatch.checkOut = checkOutLabel;
        logMatch.status = "Completed";
        if (logMatch.duration.includes("(Active)")) {
          logMatch.duration = logMatch.duration.replace("(Active)", "").trim();
        } else if (logMatch.duration === "Just checked in") {
          logMatch.duration = "1m";
        }
      }

      const vehicles = this.getVehicles();
      const vehMatch = vehicles.find(
        (v) => v.slot === slotCode || (session && v.passId === session.passId)
      );
      if (vehMatch) {
        vehMatch.parkedState = "Outside";
        vehMatch.slot = null;
        vehMatch.checkInTime = null;
      }

      targetSlot.state = "available";
      targetSlot.session = null;

      this.saveSlots(slots);
      this.saveParkingLogs(logs);
      this.saveVehicles(vehicles);
      this.incrementGateCounter("checkOuts");

      return { ok: true, slotCode, freedSession: session };
    },

    getGateCounters() {
      const saved = localStorage.getItem(GATE_COUNTERS_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed.checkIns === "number" && typeof parsed.checkOuts === "number") {
            return parsed;
          }
        } catch (_) {}
      }
      const seeded = { checkIns: 184, checkOuts: 62 };
      localStorage.setItem(GATE_COUNTERS_KEY, JSON.stringify(seeded));
      return seeded;
    },

    incrementGateCounter(field) {
      const counters = this.getGateCounters();
      if (field === "checkIns") counters.checkIns += 1;
      if (field === "checkOuts") counters.checkOuts += 1;
      localStorage.setItem(GATE_COUNTERS_KEY, JSON.stringify(counters));
      return counters;
    }
  };
})();

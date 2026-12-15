/* ==========================================================================
   BikeVault Synthetic Seed Dataset (Frontend Prototype)
   --------------------------------------------------------------------------
   SECURITY NOTE: All records below use fictional/anonymized sample identities
   and `.example` placeholder email domains. No real student PII is included.
   ========================================================================== */

window.BV_DATA = {
  roles: {
    admin: {
      key: "admin",
      label: "Garage Admin",
      shortLabel: "Admin",
      user: {
        name: "Alex Rahman",
        id: "ADM-DEMO-01",
        email: "admin.demo@bikevault.example",
        department: "Campus Transport & Security",
        initials: "AR"
      },
      home: "admin-dashboard.html"
    },
    student: {
      key: "student",
      label: "Student / Faculty",
      shortLabel: "Rider",
      user: {
        name: "Rafiul Karim",
        id: "STU-DEMO-01",
        email: "rider.demo@bikevault.example",
        department: "Software Engineering",
        initials: "RK"
      },
      home: "student-dashboard.html"
    },
    attendant: {
      key: "attendant",
      label: "Gate Attendant",
      shortLabel: "Attendant",
      user: {
        name: "Tariq Hasan",
        id: "GATE-DEMO-01",
        email: "gate1.demo@bikevault.example",
        department: "Main Gate Booth 1",
        initials: "TH"
      },
      home: "attendant-dashboard.html"
    }
  },

  zones: [
    {
      id: "zone-a",
      code: "Zone A",
      name: "Bicycle Parking",
      vehicleType: "Bicycle",
      location: "AB-4 Courtyard North",
      totalSlots: 50,
      prefix: "A"
    },
    {
      id: "zone-b",
      code: "Zone B",
      name: "Motorcycle Parking",
      vehicleType: "Motorcycle",
      location: "Main Gate Covered Shed",
      totalSlots: 70,
      prefix: "B"
    },
    {
      id: "zone-c",
      code: "Zone C",
      name: "Faculty & Staff Parking",
      vehicleType: "Motorcycle / Bicycle",
      location: "Admin Building West Wing",
      totalSlots: 30,
      prefix: "C"
    }
  ],

  vehicles: [
    {
      id: "VEH-101",
      passId: "BV-2026-0338",
      ownerName: "Rafiul Karim",
      ownerId: "STU-DEMO-01",
      ownerRole: "Student",
      ownerInitials: "RK",
      type: "Motorcycle",
      brand: "Suzuki",
      model: "Gixxer SF 155",
      color: "Metallic Triton Blue",
      identifierLabel: "License Plate",
      identifier: "DEMO-LA-39-4410",
      zone: "Zone B",
      slot: "B-042",
      parkedState: "Checked In",
      checkInTime: "08:42 AM",
      status: "Approved",
      submittedAt: "2026-11-10"
    },
    {
      id: "VEH-102",
      passId: "BV-2026-0339",
      ownerName: "Rafiul Karim",
      ownerId: "STU-DEMO-01",
      ownerRole: "Student",
      ownerInitials: "RK",
      type: "Bicycle",
      brand: "Phoenix",
      model: "Tornado 27.5 MTB",
      color: "Matte Charcoal",
      identifierLabel: "Frame Serial",
      identifier: "PHX-FRM-88412",
      zone: "Zone A",
      slot: null,
      parkedState: "Outside",
      checkInTime: null,
      status: "Approved",
      submittedAt: "2026-11-12"
    },
    {
      id: "VEH-103",
      passId: "BV-2026-0001",
      ownerName: "Sadia Islam",
      ownerId: "STU-DEMO-02",
      ownerRole: "Student",
      ownerInitials: "SI",
      type: "Bicycle",
      brand: "Duranta",
      model: "Alloy City Cruiser",
      color: "Pearl White",
      identifierLabel: "Frame Serial",
      identifier: "DUR-2025-5109",
      zone: "Zone A",
      slot: "A-018",
      parkedState: "Checked In",
      checkInTime: "09:05 AM",
      status: "Approved",
      submittedAt: "2026-11-08"
    },
    {
      id: "VEH-104",
      passId: "BV-2026-0350",
      ownerName: "Nadia Chowdhury",
      ownerId: "STU-DEMO-03",
      ownerRole: "Student",
      ownerInitials: "NC",
      type: "Motorcycle",
      brand: "Yamaha",
      model: "FZ-S V3",
      color: "Dark Knight",
      identifierLabel: "License Plate",
      identifier: "DEMO-LA-44-1920",
      zone: "Zone B",
      slot: null,
      parkedState: "Outside",
      checkInTime: null,
      status: "Approved",
      submittedAt: "2026-11-14"
    },
    {
      id: "VEH-105",
      passId: "BV-2026-0482",
      ownerName: "Farhan Ahmed",
      ownerId: "STU-DEMO-04",
      ownerRole: "Student",
      ownerInitials: "FA",
      type: "Motorcycle",
      brand: "Yamaha",
      model: "R15 V4",
      color: "Racing Blue",
      identifierLabel: "License Plate",
      identifier: "DEMO-LA-42-8819",
      zone: "Zone B",
      slot: "B-014",
      parkedState: "Overstay",
      checkInTime: "Yesterday 05:15 PM",
      status: "Approved",
      submittedAt: "2026-11-05"
    },
    {
      id: "VEH-106",
      passId: "BV-2026-0710",
      ownerName: "K. M. Hossain",
      ownerId: "FAC-DEMO-01",
      ownerRole: "Faculty",
      ownerInitials: "KH",
      type: "Motorcycle",
      brand: "Honda",
      model: "CB Hornet 160R",
      color: "Pearl Igneous Black",
      identifierLabel: "License Plate",
      identifier: "DEMO-HA-21-7704",
      zone: "Zone C",
      slot: "C-006",
      parkedState: "Checked In",
      checkInTime: "08:18 AM",
      status: "Approved",
      submittedAt: "2026-11-02"
    },
    {
      id: "VEH-107",
      passId: "PENDING-901",
      ownerName: "Imran Mahmud",
      ownerId: "STU-DEMO-05",
      ownerRole: "Student",
      ownerInitials: "IM",
      type: "Motorcycle",
      brand: "Bajaj",
      model: "Pulsar N160",
      color: "Brooklyn Black",
      identifierLabel: "License Plate",
      identifier: "DEMO-LA-51-3028",
      zone: "Zone B",
      slot: null,
      parkedState: "Outside",
      checkInTime: null,
      status: "Pending",
      submittedAt: "2026-11-29"
    },
    {
      id: "VEH-108",
      passId: "PENDING-902",
      ownerName: "Tasnim Akter",
      ownerId: "STU-DEMO-06",
      ownerRole: "Student",
      ownerInitials: "TA",
      type: "Bicycle",
      brand: "Veloce",
      model: "Outrage 605",
      color: "Silver & Navy",
      identifierLabel: "Frame Serial",
      identifier: "VLC-605-9943",
      zone: "Zone A",
      slot: null,
      parkedState: "Outside",
      checkInTime: null,
      status: "Pending",
      submittedAt: "2026-11-29"
    },
    {
      id: "VEH-109",
      passId: "PENDING-903",
      ownerName: "Dr. Z. Rahman",
      ownerId: "FAC-DEMO-02",
      ownerRole: "Faculty",
      ownerInitials: "ZR",
      type: "Motorcycle",
      brand: "TVS",
      model: "Apache RTR 160 4V",
      color: "Knight Black",
      identifierLabel: "License Plate",
      identifier: "DEMO-LA-37-6112",
      zone: "Zone C",
      slot: null,
      parkedState: "Outside",
      checkInTime: null,
      status: "Pending",
      submittedAt: "2026-11-28"
    }
  ],

  parkingLogs: [
    {
      id: "LOG-8841",
      passId: "BV-2026-0338",
      riderName: "Rafiul Karim",
      riderId: "STU-DEMO-01",
      vehicle: "Suzuki Gixxer SF 155",
      vehicleType: "Motorcycle",
      identifier: "DEMO-LA-39-4410",
      gate: "Gate 1 (Main)",
      zone: "Zone B",
      slot: "B-042",
      checkIn: "29 Nov, 08:42 AM",
      checkOut: "—",
      duration: "3h 18m (Active)",
      status: "Active"
    },
    {
      id: "LOG-8840",
      passId: "BV-2026-0001",
      riderName: "Sadia Islam",
      riderId: "STU-DEMO-02",
      vehicle: "Duranta Alloy Cruiser",
      vehicleType: "Bicycle",
      identifier: "DUR-2025-5109",
      gate: "Gate 2 (North)",
      zone: "Zone A",
      slot: "A-018",
      checkIn: "29 Nov, 09:05 AM",
      checkOut: "—",
      duration: "2h 55m (Active)",
      status: "Active"
    },
    {
      id: "LOG-8839",
      passId: "BV-2026-0710",
      riderName: "K. M. Hossain",
      riderId: "FAC-DEMO-01",
      vehicle: "Honda CB Hornet 160R",
      vehicleType: "Motorcycle",
      identifier: "DEMO-HA-21-7704",
      gate: "Gate 1 (Main)",
      zone: "Zone C",
      slot: "C-006",
      checkIn: "29 Nov, 08:18 AM",
      checkOut: "—",
      duration: "3h 42m (Active)",
      status: "Active"
    },
    {
      id: "LOG-8824",
      passId: "BV-2026-0482",
      riderName: "Farhan Ahmed",
      riderId: "STU-DEMO-04",
      vehicle: "Yamaha R15 V4",
      vehicleType: "Motorcycle",
      identifier: "DEMO-LA-42-8819",
      gate: "Gate 1 (Main)",
      zone: "Zone B",
      slot: "B-014",
      checkIn: "28 Nov, 05:15 PM",
      checkOut: "—",
      duration: "18h 45m",
      status: "Overstay"
    },
    {
      id: "LOG-8820",
      passId: "BV-2026-0350",
      riderName: "Nadia Chowdhury",
      riderId: "STU-DEMO-03",
      vehicle: "Yamaha FZ-S V3",
      vehicleType: "Motorcycle",
      identifier: "DEMO-LA-44-1920",
      gate: "Gate 1 (Main)",
      zone: "Zone B",
      slot: "B-079",
      checkIn: "28 Nov, 09:10 AM",
      checkOut: "28 Nov, 04:35 PM",
      duration: "7h 25m",
      status: "Completed"
    },
    {
      id: "LOG-8816",
      passId: "BV-2026-0338",
      riderName: "Rafiul Karim",
      riderId: "STU-DEMO-01",
      vehicle: "Suzuki Gixxer SF 155",
      vehicleType: "Motorcycle",
      identifier: "DEMO-LA-39-4410",
      gate: "Gate 1 (Main)",
      zone: "Zone B",
      slot: "B-038",
      checkIn: "27 Nov, 08:50 AM",
      checkOut: "27 Nov, 03:15 PM",
      duration: "6h 25m",
      status: "Completed"
    },
    {
      id: "LOG-8812",
      passId: "BV-2026-0339",
      riderName: "Rafiul Karim",
      riderId: "STU-DEMO-01",
      vehicle: "Phoenix Tornado 27.5",
      vehicleType: "Bicycle",
      identifier: "PHX-FRM-88412",
      gate: "Gate 2 (North)",
      zone: "Zone A",
      slot: "A-044",
      checkIn: "26 Nov, 10:12 AM",
      checkOut: "26 Nov, 01:40 PM",
      duration: "3h 28m",
      status: "Completed"
    }
  ],

  incidents: [
    {
      id: "INC-408",
      type: "Overnight Overstay",
      severity: "High",
      vehicle: "Yamaha R15 V4 (DEMO-LA-42-8819)",
      rider: "Farhan Ahmed (STU-DEMO-04)",
      zoneSlot: "Zone B • B-014",
      reportedAt: "29 Nov, 06:00 AM",
      reportedBy: "System Auto-Flag",
      notes: "Vehicle exceeded 12-hour campus curfew without overnight permit. Automated notice logged.",
      status: "Open"
    },
    {
      id: "INC-407",
      type: "Duplicate Check-In Blocked",
      severity: "Medium",
      vehicle: "Suzuki Gixxer SF 155 (DEMO-LA-39-4410)",
      rider: "Rafiul Karim (STU-DEMO-01)",
      zoneSlot: "Gate 1 • B-042",
      reportedAt: "29 Nov, 10:24 AM",
      reportedBy: "Gate 1 Console",
      notes: "QR pass scanned at Gate 2 while vehicle already checked in at Zone B-042.",
      status: "Investigating"
    },
    {
      id: "INC-406",
      type: "Unauthorized Walkway Parking",
      severity: "Medium",
      vehicle: "Unregistered Bicycle (Red/Black)",
      rider: "Unknown Visitor",
      zoneSlot: "AB-4 Walkway",
      reportedAt: "28 Nov, 11:45 AM",
      reportedBy: "Tariq Hasan (Gate 1)",
      notes: "Moved to Zone A temporary holding rack A-138; security notice tag attached.",
      status: "Resolved"
    },
    {
      id: "INC-405",
      type: "Lost Digital Pass / Device",
      severity: "Low",
      vehicle: "Duranta Alloy Cruiser (DUR-2025-5109)",
      rider: "Sadia Islam (STU-DEMO-02)",
      zoneSlot: "Gate 2 • A-018",
      reportedAt: "27 Nov, 02:15 PM",
      reportedBy: "Rider Self-Report",
      notes: "Rider phone battery died; identity verified via campus ID card at exit.",
      status: "Resolved"
    }
  ],

  users: [
    {
      id: "ADM-DEMO-01",
      name: "Alex Rahman",
      email: "admin.demo@bikevault.example",
      role: "Garage Admin",
      department: "Campus Transport & Security",
      vehiclesCount: 1,
      status: "Active",
      lastLogin: "Today, 08:30 AM"
    },
    {
      id: "STU-DEMO-01",
      name: "Rafiul Karim",
      email: "rider.demo@bikevault.example",
      role: "Student Rider",
      department: "Software Engineering",
      vehiclesCount: 2,
      status: "Active",
      lastLogin: "Today, 08:40 AM"
    },
    {
      id: "STU-DEMO-02",
      name: "Sadia Islam",
      email: "sadia.demo@bikevault.example",
      role: "Student Rider",
      department: "Software Engineering",
      vehiclesCount: 1,
      status: "Active",
      lastLogin: "Today, 09:01 AM"
    },
    {
      id: "STU-DEMO-03",
      name: "Nadia Chowdhury",
      email: "nadia.demo@bikevault.example",
      role: "Student Rider",
      department: "Software Engineering",
      vehiclesCount: 1,
      status: "Active",
      lastLogin: "Yesterday, 04:12 PM"
    },
    {
      id: "STU-DEMO-04",
      name: "Farhan Ahmed",
      email: "farhan.demo@bikevault.example",
      role: "Student Rider",
      department: "Software Engineering",
      vehiclesCount: 1,
      status: "Overstay Flag",
      lastLogin: "28 Nov, 05:10 PM"
    },
    {
      id: "FAC-DEMO-01",
      name: "K. M. Hossain",
      email: "faculty.demo@bikevault.example",
      role: "Faculty Rider",
      department: "Dept. of SWE",
      vehiclesCount: 1,
      status: "Active",
      lastLogin: "Today, 08:15 AM"
    },
    {
      id: "GATE-DEMO-01",
      name: "Tariq Hasan",
      email: "gate1.demo@bikevault.example",
      role: "Gate Attendant",
      department: "Main Gate Booth 1",
      vehiclesCount: 0,
      status: "Active",
      lastLogin: "Today, 07:00 AM"
    },
    {
      id: "GATE-DEMO-02",
      name: "Mahmud Hasan",
      email: "gate2.demo@bikevault.example",
      role: "Gate Attendant",
      department: "North Gate Booth 2",
      vehiclesCount: 0,
      status: "Active",
      lastLogin: "Today, 07:05 AM"
    }
  ],

  peakHours: [
    { hour: "08 AM", moto: 112, bike: 74 },
    { hour: "09 AM", moto: 154, bike: 108 },
    { hour: "10 AM", moto: 146, bike: 102 },
    { hour: "11 AM", moto: 138, bike: 95 },
    { hour: "12 PM", moto: 121, bike: 84 },
    { hour: "01 PM", moto: 118, bike: 78 },
    { hour: "02 PM", moto: 135, bike: 91 },
    { hour: "03 PM", moto: 124, bike: 80 },
    { hour: "04 PM", moto: 92, bike: 56 },
    { hour: "05 PM", moto: 54, bike: 31 }
  ],

  dailyEntries: [
    { day: "Sat", moto: 142, bike: 94 },
    { day: "Sun", moto: 198, bike: 114 },
    { day: "Mon", moto: 186, bike: 109 },
    { day: "Tue", moto: 192, bike: 118 },
    { day: "Wed", moto: 179, bike: 104 },
    { day: "Thu", moto: 164, bike: 96 },
    { day: "Fri", moto: 48, bike: 29 }
  ],

  notifications: [
    {
      id: "N-1",
      title: "Zone B Motorcycle Bay Busy",
      desc: "Motorcycle Parking (Zone B) has active morning rush traffic.",
      time: "4m ago",
      type: "warning",
      unread: true,
      href: "garage-zones.html"
    },
    {
      id: "N-2",
      title: "3 New Vehicle Registrations",
      desc: "Imran Mahmud & 2 others awaiting pass approval.",
      time: "18m ago",
      type: "navy",
      unread: true,
      href: "vehicles.html"
    },
    {
      id: "N-3",
      title: "Overnight Overstay Alert",
      desc: "Yamaha R15 V4 (B-014) parked > 18 hours.",
      time: "1h ago",
      type: "danger",
      unread: true,
      href: "incidents.html"
    },
    {
      id: "N-4",
      title: "Duplicate Check-In Blocked",
      desc: "Gate 2 blocked duplicate scan for BV-2026-0338.",
      time: "2h ago",
      type: "navy",
      unread: false,
      href: "parking-logs.html"
    }
  ]
};

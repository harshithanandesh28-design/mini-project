/**
 * Realistic sample dataset for the Airline Staff Coordination System prototype.
 * All records represent demonstration data stored locally in the browser.
 */
(function (global) {
  const ASCS = (global.ASCS = global.ASCS || {});

  ASCS.ROLES = [
    "Admin Coordinator",
    "Pilot",
    "Cabin Crew",
    "Ground Staff",
    "Maintenance Staff"
  ];

  ASCS.DEPARTMENTS_BY_ROLE = {
    "Admin Coordinator": "Operations Control",
    "Pilot": "Flight Operations",
    "Cabin Crew": "In-Flight Services",
    "Ground Staff": "Ground Handling",
    "Maintenance Staff": "Aircraft Maintenance"
  };

  ASCS.STAFF_STATUSES = ["Available", "On Duty", "Off Duty"];
  ASCS.FLIGHT_STATUSES = ["Scheduled", "Boarding", "Delayed", "Completed"];
  ASCS.ALERT_TYPES = [
    "Flight assignment pending",
    "Staff assignment confirmed",
    "Flight timing update",
    "Staff availability notice"
  ];

  ASCS.DEMO_DATA = {
    staff: [
      {
        id: "ASC-101",
        name: "Ankita Kulkarni",
        role: "Admin Coordinator",
        department: "Operations Control",
        status: "On Duty",
        email: "ankita.kulkarni@skyops.demo",
        phone: "+91 98450 11201"
      },
      {
        id: "ASC-102",
        name: "Abhay Surya",
        role: "Admin Coordinator",
        department: "Operations Control",
        status: "Available",
        email: "abhay.surya@skyops.demo",
        phone: "+91 98450 11202"
      },
      {
        id: "PLT-201",
        name: "Capt. Vikram Deshmukh",
        role: "Pilot",
        department: "Flight Operations",
        status: "On Duty",
        email: "vikram.deshmukh@skyops.demo",
        phone: "+91 98450 22301"
      },
      {
        id: "PLT-202",
        name: "Capt. Meera Krishnan",
        role: "Pilot",
        department: "Flight Operations",
        status: "Available",
        email: "meera.krishnan@skyops.demo",
        phone: "+91 98450 22302"
      },
      {
        id: "PLT-203",
        name: "FO Rohan Malhotra",
        role: "Pilot",
        department: "Flight Operations",
        status: "Off Duty",
        email: "rohan.malhotra@skyops.demo",
        phone: "+91 98450 22303"
      },
      {
        id: "CBN-301",
        name: "Ananya Sharma",
        role: "Cabin Crew",
        department: "In-Flight Services",
        status: "On Duty",
        email: "ananya.sharma@skyops.demo",
        phone: "+91 98450 33401"
      },
      {
        id: "CBN-302",
        name: "Nikhil Verma",
        role: "Cabin Crew",
        department: "In-Flight Services",
        status: "Available",
        email: "nikhil.verma@skyops.demo",
        phone: "+91 98450 33402"
      },
      {
        id: "CBN-303",
        name: "Priya Menon",
        role: "Cabin Crew",
        department: "In-Flight Services",
        status: "Available",
        email: "priya.menon@skyops.demo",
        phone: "+91 98450 33403"
      },
      {
        id: "GND-401",
        name: "Karthik Nair",
        role: "Ground Staff",
        department: "Ground Handling",
        status: "On Duty",
        email: "karthik.nair@skyops.demo",
        phone: "+91 98450 44501"
      },
      {
        id: "GND-402",
        name: "Sneha Iyer",
        role: "Ground Staff",
        department: "Ground Handling",
        status: "Available",
        email: "sneha.iyer@skyops.demo",
        phone: "+91 98450 44502"
      },
      {
        id: "MNT-501",
        name: "Rajesh Hegde",
        role: "Maintenance Staff",
        department: "Aircraft Maintenance",
        status: "On Duty",
        email: "rajesh.hegde@skyops.demo",
        phone: "+91 98450 55601"
      },
      {
        id: "MNT-502",
        name: "Harshitha Nandesh",
        role: "Maintenance Staff",
        department: "Aircraft Maintenance",
        status: "Available",
        email: "harshitha.n@skyops.demo",
        phone: "+91 98450 55602"
      }
    ],

    flights: [
      {
        id: "FLT-101",
        flightNumber: "SK-402",
        departureCode: "BLR",
        departureAirport: "Kempegowda Intl, Bengaluru",
        destinationCode: "DEL",
        destinationAirport: "Indira Gandhi Intl, New Delhi",
        departureDate: "2026-11-27",
        departureTime: "08:30",
        status: "Boarding",
        aircraft: "Airbus A320neo",
        gate: "G-12",
        assignedStaffIds: ["PLT-201", "CBN-301", "GND-401"]
      },
      {
        id: "FLT-102",
        flightNumber: "SK-118",
        departureCode: "BLR",
        departureAirport: "Kempegowda Intl, Bengaluru",
        destinationCode: "BOM",
        destinationAirport: "Chhatrapati Shivaji Maharaj Intl, Mumbai",
        departureDate: "2026-11-27",
        departureTime: "10:45",
        status: "Scheduled",
        aircraft: "Boeing 737-800",
        gate: "G-04",
        assignedStaffIds: ["PLT-202"]
      },
      {
        id: "FLT-103",
        flightNumber: "SK-709",
        departureCode: "DEL",
        departureAirport: "Indira Gandhi Intl, New Delhi",
        destinationCode: "DXB",
        destinationAirport: "Dubai Intl, Dubai",
        departureDate: "2026-11-27",
        departureTime: "13:15",
        status: "Delayed",
        aircraft: "Airbus A321XLR",
        gate: "T3-B2",
        assignedStaffIds: ["CBN-302", "MNT-501"]
      },
      {
        id: "FLT-104",
        flightNumber: "SK-256",
        departureCode: "HYD",
        departureAirport: "Rajiv Gandhi Intl, Hyderabad",
        destinationCode: "BLR",
        destinationAirport: "Kempegowda Intl, Bengaluru",
        departureDate: "2026-11-27",
        departureTime: "15:20",
        status: "Scheduled",
        aircraft: "ATR 72-600",
        gate: "G-19",
        assignedStaffIds: []
      },
      {
        id: "FLT-105",
        flightNumber: "SK-512",
        departureCode: "MAA",
        departureAirport: "Chennai Intl, Chennai",
        destinationCode: "SIN",
        destinationAirport: "Changi Airport, Singapore",
        departureDate: "2026-11-27",
        departureTime: "18:10",
        status: "Scheduled",
        aircraft: "Airbus A320neo",
        gate: "T2-A5",
        assignedStaffIds: ["PLT-202", "CBN-303"]
      },
      {
        id: "FLT-106",
        flightNumber: "SK-094",
        departureCode: "BOM",
        departureAirport: "Chhatrapati Shivaji Maharaj Intl, Mumbai",
        destinationCode: "BLR",
        destinationAirport: "Kempegowda Intl, Bengaluru",
        departureDate: "2026-11-27",
        departureTime: "06:15",
        status: "Completed",
        aircraft: "Boeing 737-800",
        gate: "G-08",
        assignedStaffIds: ["PLT-201", "CBN-301", "GND-401"]
      }
    ],

    shifts: [
      {
        id: "SHF-01",
        staffId: "PLT-201",
        staffName: "Capt. Vikram Deshmukh",
        role: "Pilot",
        shiftWindow: "06:00 – 14:00",
        assignmentRef: "Flight SK-402 (BLR → DEL)",
        status: "Active"
      },
      {
        id: "SHF-02",
        staffId: "CBN-301",
        staffName: "Ananya Sharma",
        role: "Cabin Crew",
        shiftWindow: "06:30 – 14:30",
        assignmentRef: "Flight SK-402 (BLR → DEL)",
        status: "Active"
      },
      {
        id: "SHF-03",
        staffId: "GND-401",
        staffName: "Karthik Nair",
        role: "Ground Staff",
        shiftWindow: "07:00 – 15:00",
        assignmentRef: "Terminal 1 Gate G-12",
        status: "Active"
      },
      {
        id: "SHF-04",
        staffId: "PLT-202",
        staffName: "Capt. Meera Krishnan",
        role: "Pilot",
        shiftWindow: "09:30 – 17:30",
        assignmentRef: "Flight SK-118 (BLR → BOM)",
        status: "Upcoming"
      },
      {
        id: "SHF-05",
        staffId: "MNT-502",
        staffName: "Harshitha Nandesh",
        role: "Maintenance Staff",
        shiftWindow: "12:00 – 20:00",
        assignmentRef: "Hangar Bay 3 Inspection",
        status: "Upcoming"
      }
    ],

    alerts: [
      {
        id: "ALT-901",
        type: "Flight assignment pending",
        message: "Flight SK-256 (HYD → BLR, 15:20) currently has no crew assigned.",
        timestamp: "2026-11-27 08:05",
        read: false
      },
      {
        id: "ALT-902",
        type: "Flight timing update",
        message: "Flight SK-709 (DEL → DXB) departure delayed by 35 mins due to air traffic slot.",
        timestamp: "2026-11-27 07:50",
        read: false
      },
      {
        id: "ALT-903",
        type: "Staff availability notice",
        message: "FO Rohan Malhotra (PLT-203) marked Off Duty for mandatory rest window.",
        timestamp: "2026-11-27 07:20",
        read: false
      },
      {
        id: "ALT-904",
        type: "Flight assignment pending",
        message: "Flight SK-118 (BLR → BOM, 10:45) requires Cabin Crew and Ground Staff assignment.",
        timestamp: "2026-11-27 06:55",
        read: true
      },
      {
        id: "ALT-905",
        type: "Staff assignment confirmed",
        message: "Capt. Vikram Deshmukh and Ananya Sharma confirmed for Flight SK-402.",
        timestamp: "2026-11-27 06:15",
        read: true
      }
    ]
  };
})(window);

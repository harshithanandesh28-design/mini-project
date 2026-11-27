# SkyOps — Airline Staff Coordination System

A clean, modular frontend prototype for centralized airline staff and flight coordination, built with HTML, CSS, and vanilla JavaScript using browser `localStorage` for demonstration persistence.

## Project Structure

```text
airline-staff-coordination/
├── index.html                    # Main application shell
├── package.json                  # Project metadata and npm start script
├── start-server.ps1              # Zero-dependency Windows PowerShell local server
├── .vscode/
│   ├── extensions.json           # Recommends Live Server extension
│   └── tasks.json                # Ctrl+Shift+B task to launch the local server
├── css/
│   ├── variables.css             # Navy, white, grey, and status color tokens
│   ├── layout.css                # Sidebar, topbar, and responsive shell layout
│   └── components.css            # Cards, tables, badges, modals, and forms
└── js/
    ├── data/demoData.js          # Realistic demo staff, flights, shifts, and alerts
    ├── services/storageService.js# Isolated localStorage CRUD and helper layer
    ├── components/modal.js       # Reusable modal dialog controller
    ├── components/toast.js       # Toast notification feedback
    ├── pages/dashboard.js        # Operations Dashboard
    ├── pages/staff.js            # Staff Management (search, filter, add, edit)
    ├── pages/flights.js          # Flight Overview (search, filter, details modal)
    ├── pages/assignments.js      # Basic Staff-to-Flight Assignment workflow
    ├── pages/alerts.js           # Coordination Alerts (filter, mark as read)
    └── app.js                    # Navigation router, clock, and demo reset
```

## Running in VS Code

1. Open the project folder in **Visual Studio Code**.
2. Choose any one of these options:
   - **Option A (No extensions or Node.js required)**: Press `Ctrl+Shift+B` (or click **Terminal → Run Build Task...**) to run `Run SkyOps Local Server`, which starts `http://localhost:5500/index.html` and opens your browser automatically.
   - **Option B (Live Server extension)**: Right-click `index.html` and choose **Open with Live Server** (or click **Go Live** in the bottom-right status bar).
   - **Option C (Node.js installed)**: Run `npm start` in the VS Code terminal.
   - **Option D (Direct file)**: Double-click `index.html` to open it directly in Chrome or Edge.

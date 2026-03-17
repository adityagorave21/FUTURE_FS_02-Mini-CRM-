# FUTURE_FS_02 — Client Lead Management System (Mini CRM)

**Future Interns | Full Stack Web Development Internship**  
**CIN:** FIT/JAN26/FS10552  
**Intern:** Aditya Sachin Gorave  
**Task:** 02 — Mini CRM

---

## About

A fully functional client lead management system (CRM) built to manage leads generated from website contact forms. Includes admin login, CRUD operations, status management, notes, and search/filter.

## Features

- **Secure Admin Login** (username: `admin`, password: `admin123`)
- **Dashboard** with live stats (total, new, contacted, converted)
- **Lead Listing** with search and status filter
- **Add / Edit / Delete** leads (full CRUD)
- **Status Updates** — New / Contacted / Converted (inline dropdown)
- **Notes System** — add follow-up notes per lead
- **Persistent Storage** — data saved in localStorage
- **Responsive Sidebar** layout

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Storage:** Browser localStorage (can be connected to MongoDB/MySQL backend)
- **Fonts:** Google Fonts (Fraunces + DM Mono)

## How to Run

1. Clone the repo:
   ```bash
   git clone https://github.com/adityagorave21/FUTURE_FS_02.git
   cd FUTURE_FS_02
   ```
2. Open `index.html` in your browser — no build step needed.
3. Login with: **admin / admin123**

## Folder Structure

```
FUTURE_FS_02/
├── index.html      # Main HTML (app layout + login)
├── style.css       # Full styling
├── script.js       # All app logic (CRUD, auth, notes)
└── README.md       # This file
```

## Skills Demonstrated

- CRUD operations with localStorage
- DOM manipulation and event handling
- Business workflows (lead funnel)
- Search, filter, and modal interactions
- Responsive layout design

---

*Built as Task 2 of the Future Interns Full Stack Web Development Internship.*

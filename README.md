# 🌿 Carbon Emission Calculator System


A full-stack multi-role web platform for **calculating, monitoring, analyzing and reporting carbon emissions** for individuals, organizations, environmental analysts and government authorities.

---

## 📌 Problem Statement

Traditional carbon tracking methods are fragmented, manual, and do not support centralized monitoring, role-based analytics, reduction goals, or environmental compliance reporting.

The **Carbon Emission Calculator System** solves this by providing:

- Accurate carbon footprint calculation  
- Emission monitoring dashboards  
- Multi-role access control  
- Carbon reduction goal tracking  
- Automated report generation  
- Sustainability recommendations  
- Environmental compliance analytics  

---

# 🚀 Key Features

## User Features
- Carbon footprint calculator
- Emission activity tracking
- Personal dashboards with charts
- Reduction goal monitoring
- Automated reports
- Personalized eco recommendations

## Organization Features
- Department-wise emission tracking
- Organizational sustainability monitoring
- Compliance reports

## Analyst / Authority Features
- Trend analysis
- Record verification
- Policy analytics dashboards
- Sector-wise emission insights

## Admin Features
- User management
- Emission factor management
- Audit logs
- System monitoring

---

# 🛠 Tech Stack

| Layer | Technologies |
|------|--------------|
Frontend | React 18, Vite, React Router |
Backend | Python Flask |
Database | SQLite |
Authentication | JWT |
Charts | Recharts |
Icons | Lucide React |

---

# 👥 System Actors

1. General User  
2. Organization  
3. Environmental Analyst  
4. Government Authority  
5. Admin  

##  Tech Stack

| Layer     | Technology                                 |
|-----------|--------------------------------------------|
| Frontend  | React 18 + Vite, React Router, Recharts    |
| Backend   | Python Flask, SQLite                       |
| Auth      | JWT (PyJWT)                                |
| Charts    | Recharts                                   |
| Icons     | Lucide React                               |
| Fonts     | Syne + DM Sans (Google Fonts)             |

---

## Quick Start

### 1. Start everything (one command):
```bash
bash start.sh
```

Then open: **http://localhost:5173**

### 2. Or start separately:

**Backend:**
```bash
cd backend
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

##  Demo Accounts

| Role                    | Email                   | Password    |
|-------------------------|-------------------------|-------------|
| **Admin**               | admin@carbon.gov        | admin123    |
| **General User**        | rahul@gmail.com         | user123     |
| **General User**        | priya@gmail.com         | user123     |
| **Organization**        | eco@tatamotors.com      | org123      |
| **Organization**        | csr@infosys.com         | org123      |
| **Environmental Analyst**| analyst@enviro.in      | analyst123  |
| **Govt Authority**      | authority@cpcb.gov.in   | auth123     |

---

##  Project Structure

```
carbon-emission-calculator/
├── start.sh                    # One-command startup
│
├── backend/
│   ├── app.py                  # Flask app, CORS, blueprints
│   ├── database.py             # SQLite init + seed data
│   ├── requirements.txt
│   └── routes/
│       ├── auth.py             # Login, register, JWT
│       ├── emissions.py        # Records, calculator, goals
│       ├── dashboard.py        # Summary stats for all roles
│       ├── reports.py          # Report generation & history
│       ├── admin.py            # User management, factor editing
│       └── recommendations.py # Eco tips based on user data
│
└── frontend/
    ├── vite.config.js          # Proxy /api → localhost:5000
    └── src/
        ├── main.jsx
        ├── App.jsx             # Routes + role-based protection
        ├── AuthContext.jsx     # JWT auth state
        ├── api.js              # Axios + auth interceptors
        ├── index.css           # Full design system (dark eco theme)
        ├── components/
        │   └── Layout.jsx      # Sidebar navigation
        └── pages/
            ├── Login.jsx       # Auth with demo account buttons
            ├── Register.jsx
            ├── Dashboard.jsx   # Role-aware KPI dashboard + charts
            ├── Calculator.jsx  # Activity selector + live calculation
            ├── Records.jsx     # Table with filter + verify/delete
            ├── Reports.jsx     # Generate + download CSV reports
            ├── Recommendations.jsx  # Eco tips filtered by impact
            ├── Goals.jsx       # Set & track reduction goals
            ├── AdminPanel.jsx  # Users, emission factors management
            └── AnalystView.jsx # Analytics, trends, compliance
```

---

##  Emission Categories & Factors

| Category       | Examples                                     |
|----------------|----------------------------------------------|
| Transportation | Petrol car (0.21 kg/km), EV (0.05 kg/km), Bus, Flight |
| Energy         | India grid electricity (0.82 kg/kWh), Solar, LPG, Diesel |
| Industry       | Steel, Cement, Aluminum production           |
| Food & Diet    | Beef (27 kg/kg), Chicken, Dairy, Vegetables  |
| Waste          | Landfill, Recycling, Wastewater treatment    |
| Agriculture    | Cattle livestock, Rice cultivation           |

---

##  Role Permissions

| Feature                   | General | Org  | Analyst | Authority | Admin |
|---------------------------|---------|------|---------|-----------|-------|
| Personal Dashboard        | ✅      | ✅   | ✅      | ✅        | ✅    |
| Carbon Calculator         | ✅      | ✅   | ✅      | ✅        | ✅    |
| View Own Records          | ✅      | ✅   | ✅      | ✅        | ✅    |
| View All Records          | ❌      | ❌   | ✅      | ✅        | ✅    |
| Generate Reports          | ✅      | ✅   | ✅      | ✅        | ✅    |
| View All Reports          | ❌      | ❌   | ✅      | ✅        | ✅    |
| Verify Records            | ❌      | ❌   | ✅      | ❌        | ✅    |
| Analytics Dashboard       | ❌      | ❌   | ✅      | ✅        | ✅    |
| Manage Users              | ❌      | ❌   | ❌      | ❌        | ✅    |
| Edit Emission Factors     | ❌      | ❌   | ❌      | ❌        | ✅    |
| Reduction Goals           | ✅      | ✅   | ✅      | ✅        | ✅    |
| Eco Recommendations       | ✅      | ✅   | ✅      | ✅        | ✅    |

---

##  Database Schema

- **users** — id, name, email, password (SHA256), role, organization, department
- **emission_factors** — category, subcategory, activity, factor, unit
- **emission_records** — user_id, category, activity, quantity, emission_kg, date, verified
- **reduction_goals** — user_id, target_kg, start_date, end_date, status
- **reports** — user_id, report_type, period, total_emissions, data (JSON)
- **recommendations** — category, title, description, impact_level, estimated_reduction
- **audit_logs** — user_id, action, details, timestamp

---

## API Endpoints

```
POST  /api/auth/login             → JWT login
POST  /api/auth/register          → Create account
GET   /api/auth/me                → Current user

GET   /api/emissions/factors      → All emission factors
POST  /api/emissions/calculate    → Calculate without saving
POST  /api/emissions/record       → Save emission record
GET   /api/emissions/records      → Get records (role-filtered)
DELETE /api/emissions/records/:id → Delete record
GET   /api/emissions/goals        → Get goals
POST  /api/emissions/goals        → Create goal
PATCH /api/emissions/verify/:id   → Verify record (analyst/admin)

GET   /api/dashboard/summary      → Role-aware dashboard data
GET   /api/dashboard/department   → Org department breakdown

POST  /api/reports/generate       → Generate report
GET   /api/reports/               → List reports
GET   /api/reports/:id            → Get single report

GET   /api/recommendations/       → Personalized eco tips

GET   /api/admin/stats            → System statistics
GET   /api/admin/users            → All users
PATCH /api/admin/users/:id/toggle → Activate/deactivate user
GET   /api/admin/emission-factors → All factors
PUT   /api/admin/emission-factors/:id → Update factor
```

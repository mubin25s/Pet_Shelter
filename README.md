# 🐶 Pet Shelter & Adoption System  

A **full-featured web application** for managing adoptable pets, adoption requests, and shelter data.  
Built with **PHP, Supabase, HTML, CSS, and JavaScript**, this project combines **frontend design, backend logic, and cloud database integration** to create a realistic pet adoption platform.  
=======
# 🐾 Pet Shelter  

**Pet Shelter** is a web-based shelter and adoption management platform designed to showcase pets, manage shelter data, and demonstrate a complete frontend–backend integrated project. The system focuses on clarity, structure, and real-world applicability for academic and portfolio use.

🔗 **Live Demo:**  
👉 https://mfathumsachcha-netizen.github.io/petshelter-Demo/

---

## 📖 Project Description

The Pet Shelter project simulates a real shelter environment where pets can be displayed with details and images. It combines frontend user interfaces with backend logic and database design, making it suitable for learning full-stack development concepts and showcasing practical implementation skills.

This project emphasizes:
- Clean UI presentation
- Structured data handling
- Image upload management
- Database-driven architecture
>>>>>>> 862e6c01aabcc2f69d49697481f1c4f9567bf3d4

---

## ✨ Key Features

- 🐾 **Interactive Pet Catalog** — Browse available pets with descriptive profiles, vaccination details, and health status indicators.
- 🔍 **Pet Detail Modals** — Enhanced overlay windows displaying full pet details, with interactive deep-links to ask about specific pets.
- 📋 **Multi-Step Adoption Wizard** — A smooth, animated 3-step application form (Intro, Questionnaire, Financial and Agreement details).
- 👤 **Role-Based Routing** — Strict client-side route guards for Guest, User, Volunteer, and Admin portals.
- 💬 **Live Chat Widget** — Real-time floating contact and chat client with avatar badges and message polling.
- 💖 **Donation Hub** — Seamless multi-method payment modal supporting mock interfaces for PayPal, Card payments, and digital wallets.
- 🚑 **Rescue Reports & Submissions** — Quick reporting form for stray/injured animals with photo upload support.
- 🏡 **Give a Pet** — Structured forms allowing pet owners to submit detailed pet profiles for rehoming.
- 📊 **Staff & Admin Dashboards** — Role-aware views for managing pet data, pending adoption approvals, financial audit lists, and activity logs.

---

## 🛠️ Technology Stack

- **Framework:** React 18 (with Fast HMR via Vite)
- **Routing:** React Router v6 (client-side transitions & route guarding)
- **State Management:** React Context API (`AuthContext` for active sessions and roles)
- **HTTP Client:** Axios (wrapping API calls with dynamic backend URL discovery)
- **Styling:** Custom Vanilla CSS utilizing CSS Custom Properties (CSS variables) for robust theming, Flexbox, and CSS Grid layouts
- **Typography:** Google Fonts (Outfit) for clean, premium readability

---

## 🗂️ Project Repository Structure

This repository is dedicated entirely to the React application client.

```
Pet_Shelter/
├── react-frontend/          ← Core React + Vite SPA Directory
│   ├── public/
│   │   └── images/          ← Static assets & pet placeholder images
│   └── src/
│       ├── api/
│       │   └── api.js       ← Axios wrapper (with automatic external API detection)
│       ├── context/
│       │   └── AuthContext.jsx  ← Global authentication and role state provider
│       ├── components/      ← Reusable presentation & layout elements
│       │   ├── Navbar.jsx
│       │   ├── ConfirmModal.jsx
│       │   ├── WarmModal.jsx
│       │   ├── PetCard.jsx
│       │   ├── StatusBadge.jsx
│       │   ├── PetDetailsModal.jsx (In progress)
│       │   ├── AdoptionWizard.jsx  (In progress)
│       │   └── ChatWidget.jsx      (In progress)
│       ├── styles/          ← Design system variables and modular sheets
│       │   ├── index.css    ← Reset, typography, primary buttons & design system
│       │   ├── navbar.css
│       │   ├── cards.css
│       │   ├── modals.css
│       │   └── chat.css
│       ├── App.jsx          ← Main Router, Layout, and protected routes configuration
│       └── main.jsx         ← App entry point and DOM mounting
├── Documentation.md         ← Technical documentation detailing pages & system design
└── README.md                ← This guide
```

*Note: The backend API system and PostgreSQL/Supabase database schemas reside in an external repository/hosting environment.*

---

## 🚀 Running the App Locally

To start up the React application development server on your machine, perform the following steps:

1. **Navigate to the React project directory:**
   ```bash
   cd react-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Launch the Vite development server:**
   ```bash
   npm run dev
   ```

4. Open your browser to the URL displayed in your terminal (typically `http://localhost:5173`).

---

## 🔗 External API Configuration

The API communication is handled inside [react-frontend/src/api/api.js](file:///d:/Coding/Projects/Pet_Shelter/react-frontend/src/api/api.js). On load, the client dynamically checks the following candidate base URLs for a running API endpoint:

- `/backend/api/` (Current hostname directory)
- `/Pet_Shelter/backend/api/` (Subdirectory hostname)
- `http://localhost/Pet_Shelter/backend/api/` (Default local XAMPP host)
- `http://localhost:8000/backend/api/` (Alternate port host)

Ensure your external PHP/database backend is active on one of these candidates to enable dynamic server calls (e.g. for registration, login, pet updates, and chats).

---

## 👥 User Roles & Access Control

| Role | Client-Side Permissions |
|---|---|
| **Guest** | Browse pets, view descriptions, access the "About Us" information. |
| **Registered User** | Apply for pet adoptions via the 3-step form, submit donation transactions, report stray rescues, list pets for adoption, and message admins. |
| **Volunteer** | Submit shelter fund requests, monitor reported rescues, register new pets, and view helper analytics. |
| **Administrator** | Access the full administrative dashboard: perform approvals/rejections, audit transaction histories, register team volunteers, and edit site-wide details. |

---

## 👤 Author

- **GitHub:** [@mubin25s](https://github.com/mubin25s)

---

## 📜 License

Unlicensed — open for academic, educational, and portfolio purposes.

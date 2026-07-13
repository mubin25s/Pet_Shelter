# 🐾 Pet Shelter & Adoption System — Project Documentation

## Project Mission & Vision

The **Paws Shelter & Adoption System** bridges the gap between homeless pets and loving families. This platform provides a digital sanctuary where every pet's story can be told and every potential adopter can find their perfect companion.

The system automates and streamlines the process of pet rescue, shelter management, and adoption — empowering administrators and volunteers to focus on what matters most: animal care.

---

## Core Objectives

- **Centralized Client Interface** — A unified Single Page Application (SPA) providing clear UI for pet management, adoption tracking, donations, and rescue reporting.
- **Transparency** — Clear front-end representation of transactions, donations, and expense logs.
- **Accessibility** — A user-friendly React SPA that dynamically adapts to mobile, tablet, and desktop viewports.
- **Maintainability** — Modular, component-driven React architecture separated cleanly from any database/backend layer.

---

## Technical Stack

### Frontend (React SPA)
- **React 18 + Vite** — Scalable frontend client with modern state updates and fast Hot Module Replacement (HMR).
- **React Router v6** — Advanced client-side routing, route transition handling, and client-side guards.
- **Axios** — Promised-based API client wrapping requests to external endpoints, with built-in auto-detection for the backend URL.
- **Context API (AuthContext)** — Global session, token, and role tracking (Guest, User, Volunteer, Admin).
- **Vanilla CSS** — Custom-designed CSS variables for theme consistency across layouts (avoiding dependency bloat).
  - Glassmorphism overlays and containers using CSS `backdrop-filter`.
  - Spring transitions and micro-interactions for links, buttons, and inputs.
  - Responsive layouts utilizing Flexbox and Grid.
- **Outfit (Google Fonts)** — Clean, high-readability sans-serif font family.

### Externalized Layers (Assumed External API)
- **RESTful API** — Independent PHP API handling logins, logs, and database queries.
- **Supabase (PostgreSQL)** — Remote database hosting storing users, pets, adoptions, messages, settings, and logs.

---

## Project Architecture

This repository holds the React frontend workspace.

```
Pet_Shelter/
├── react-frontend/          ← React + Vite SPA Client
│   ├── public/
│   │   └── images/          ← Branded logos and default pet photos
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js       ← Axios client with candidate URL scanning
│   │   ├── context/
│   │   │   └── AuthContext.jsx  ← Authentication status and user detail provider
│   │   ├── components/      ← Shared reusable React elements
│   │   │   ├── Navbar.jsx   ← Sticky header with dropdowns & responsive menu
│   │   │   ├── ConfirmModal.jsx ← Standardized confirm dialog
│   │   │   ├── WarmModal.jsx    ← Success and warning status modal
│   │   │   ├── PetCard.jsx      ← Branded pet card with zoom & health badge
│   │   │   └── StatusBadge.jsx  ← Health level representation
│   │   ├── styles/          ← Style design system sheets
│   │   │   ├── index.css    ← Base reset, utility classes, and custom tokens
│   │   │   ├── navbar.css   ← Sticky navbar transitions
│   │   │   ├── cards.css    ← Hover effects, grids, and progress indicators
│   │   │   ├── modals.css   ← Glass backdrop filters
│   │   │   └── chat.css     ← Floating bubble and list styling
│   │   ├── App.jsx          ← Route setup, global guards, and primary layouts
│   │   └── main.jsx         ← Mount point
│   ├── package.json
│   └── vite.config.js
├── Documentation.md         ← This documentation file
└── README.md                ← Setup and start instructions
```

---

## Routing Map

The application client supports client-side paths mapped as follows:

| Route | Component | Access Permission | Details |
|---|---|---|---|
| `/` | `HomePage` | Public | Home landing with featured cards |
| `/adopt` | `AdoptPage` | Public / Role Aware | Interactive pet search, details modal, and wizard link |
| `/about` | `AboutPage` | Public | Contact details, public volunteers, founder details |
| `/login` | `LoginPage` | Public | Multi-role access tabs (User / Admin / Volunteer) |
| `/register` | `RegisterPage` | Public | Normal user registration page |
| `/donate` | `DonatePage` | User / Admin / Volunteer | Donation selection & dynamic checkout wizard |
| `/give-pet` | `GivePetPage` | User / Admin / Volunteer | Form submission to list pets for adoption |
| `/rescue` | `RescuePage` | User / Admin / Volunteer | Stray/emergency rescue logging |
| `/dashboard` | `UserDashboard` | User Only | Personal dashboard listing submitted adoptions |
| `/volunteer` | `VolunteerDashboard` | Volunteer Only | Submits expense requests & monitors rescues |
| `/admin` | `AdminDashboard` | Admin Only | Administrative control panel displaying stats |
| `/admin/pets` | `AdminPetsPage` | Admin Only | Full CRUD control of pet catalog |
| `/admin/adoptions`| `AdminAdoptionsPage`| Admin Only | Approving/rejecting pending adoptions |
| `/admin/funds` | `AdminFundsPage` | Admin Only | Financial statement audit and expense resolution |
| `/admin/volunteers`| `AdminVolunteersPage`| Admin Only | Adding or disabling staff accounts |
| `/admin/rescues` | `AdminRescuesPage` | Admin Only | Resolving reported rescue items |
| `/admin/settings` | `AdminSettingsPage` | Admin Only | Updating email/phone and founder texts dynamically |
| `/admin/activity` | `AdminActivityPage` | Admin Only | Read-only audit logs tracking changes |

---

## Client Features

### 1. Route Safeguarding
Active authentication state is managed in `AuthContext.jsx`. The router in `App.jsx` dynamically monitors session variables and denies navigation to sensitive views, redirecting unauthorized users to `/login`.

### 2. Tabbed Login Credentials
Staff roles (Volunteers & Admins) are restricted behind an admin verification overlay that prompts for a 5-digit security access key before unlocking volunteer/admin login attempts.

### 3. Progressive Adoption Wizard
A 3-step animated flow embedded in `AdoptPage`:
1. **Introductory Details** — Displays basic applicant context.
2. **History Survey** — Evaluates pet-handling experience and current pets.
3. **Financial Statement** — Affirms ability to care for the pet and registers adoption terms.

### 4. Interactive Chat Widget
A fixed component positioned at the lower right. It offers:
- A sliding drawer displaying a list of active staff accounts.
- Thread message templates showing chat bubble shapes depending on sender ID.
- Dynamic 3-second request polling to fetch updates when a conversation is open.

### 5. Multi-Payment Donation Form
Provides forms to submit mock donations. Users choose payment types (PayPal, Credit Cards, or Digital Wallets), with prompt questions allowing the client to request credentials and save payment accounts.

---

## Design System

The application layout is built using clean custom tokens in `index.css`:

```css
:root {
  --primary: #e67e22;            /* Branded Warm Orange */
  --primary-dark: #cf6d17;
  --secondary: #f39c12;          /* Branded Warm Gold */
  
  --bg: #FFFBF0;                 /* Soft Warm Cream background */
  --bg-card: rgba(255, 255, 255, 0.85);
  
  --glass: rgba(255, 255, 255, 0.75);
  --glass-border: rgba(255, 255, 255, 0.6);
  
  --radius: 20px;
  --radius-lg: 30px;
  --radius-xl: 50px;
}
```

Key features of this visual system:
- **Card Tilts & Scale:** Interactive states zoom the background images and elevate cards on hover.
- **Glassmorphic Backdrops:** Heavy CSS blur filters applied to navigation panels and modals for a premium finish.
- **Animated Background Blobs:** Floating abstract color shapes animated behind the hero container to add visual depth.
- **Shimmering Button Fill:** Primary buttons feature a diagonal color sheen on hover.

---

## Future Growth

- **GraphQL Integration** — Transition HTTP requests to a GraphQL endpoint for structured data retrieval.
- **Persistent State Cache** — Store cached active chats and state in localStorage to prevent loss on page reloads.
- **Native Notification Triggers** — Embed Service Worker notifications for real-time messages.
- **Map Visualization** — Embed mapping APIs to locate rescue events.

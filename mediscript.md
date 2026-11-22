# MediScript

MediScript ek doctor appointment aur healthcare discovery web application hai. Is project ka frontend React aur Vite par bana hai aur users doctors ki speciality ke according search, doctor details dekhne aur appointments ke pages explore kar sakte hain.

## Overview

Abhi repository mein primarily ek frontend application implemented hai. Doctor aur speciality ka data local asset file mein rakha gaya hai. Is stage par backend, database aur real authentication implement nahi hain; isliye login, profile aur appointment functionality UI/routes ke level par prototype hai.

## Core Features

- Home page with healthcare banner
- Doctor speciality browsing
- Speciality ke according doctor filtering
- Doctor cards with availability, experience, degree aur consultation fees
- Top doctors section
- Doctors, About, Contact aur Login pages
- My Profile aur My Appointments routes
- Individual appointment route
- Responsive navbar and footer
- React Context ke through local doctor data sharing

## Supported Doctor Specialities

- General physician
- Gynecologist
- Dermatologist
- Pediatricians
- Neurologist
- Gastroenterologist

## Tech Stack

### Frontend

- React 19
- Vite 7
- React Router DOM 7
- Tailwind CSS 4 integration
- Axios
- React Toastify
- React-to-Print

### Application State

- React Context API
- Local doctor and speciality data from `frontend/src/assets/assets.js`
- Component-level React state

> Note: Current project code mein API, MongoDB, Express ya Node.js backend folders available nahi hain. README mein "MERN" mention hone ke bawajood, filhaal sirf frontend implemented hai.

## Project Structure

```text
MediScript/
├── README.md
├── mediscript.md
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── public/
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── assets/
        ├── components/
        ├── context/
        └── pages/
```

## Main Routes

| Route | Page |
|---|---|
| `/` | Home |
| `/doctors` | Sab doctors ki list |
| `/doctors/:speciality` | Selected speciality ke doctors |
| `/login` | Login / account page |
| `/About` | About page |
| `/contact` | Contact page |
| `/my-profile` | User profile |
| `/my-appointments` | User appointments |
| `/appointment/:docId` | Doctor appointment page |

## Setup and Installation

Prerequisites:

- Node.js 18+ recommended
- npm

Commands:

```bash
cd frontend
npm install
npm run dev
```

Production build:

```bash
cd frontend
npm run build
```

Lint check:

```bash
cd frontend
npm run lint
```

## Key Source Files

- `frontend/src/main.jsx` - React entry point, router aur context provider setup
- `frontend/src/App.jsx` - Application routes aur shared layout
- `frontend/src/context/AppContext.jsx` - Doctors data ko application-wide context mein expose karta hai
- `frontend/src/assets/assets.js` - Doctor records, speciality data aur static image assets
- `frontend/src/pages/Doctors.jsx` - Doctor speciality filtering aur doctor cards
- `frontend/src/pages/Appointment.jsx` - Individual appointment route
- `frontend/src/components/SpecialityMenu.jsx` - Speciality selection UI
- `frontend/src/components/TopDoctor.jsx` - Top doctor listing UI
- `frontend/src/components/Navbar.jsx` - Navigation aur account dropdown

## Current Implementation Status

Implemented:

- Responsive React frontend
- Static doctor and speciality data
- Speciality-based filtering
- Doctor listing and navigation
- Basic page routing

Pending:

- Express/Node.js backend
- MongoDB database models
- Real login and user authentication
- Doctor and patient APIs
- Appointment booking and cancellation
- Payment integration
- Admin and doctor dashboards
- Persistent profile and appointment data

## Future Scope

MediScript ko complete healthcare platform banane ke liye backend aur database integration ke saath:

- Secure user authentication add kiya ja sakta hai
- Doctor availability aur slots manage kiye ja sakte hain
- Patient appointments create, view aur cancel ki ja sakti hain
- Stripe ya Razorpay payment flow integrate kiya ja sakta hai
- Admin panel aur doctor dashboard banaya ja sakta hai
- Search, ratings, notifications aur appointment reminders add kiye ja sakte hain

---

# MediScript 2.0: AI-enabled Healthcare Platform

## Product Vision

MediScript 2.0 ko ek polished, full-stack healthcare appointment platform banaya jayega. Patients doctors ko discover kar sakenge, appointments manage kar sakenge, aur ek AI health-information assistant se general health education le sakenge. Doctors apni availability aur appointments manage karenge, aur admin platform ke users aur catalog ko manage karega.

Project ka focus hoga production-style engineering dikhana: clear roles, secure APIs, validation, useful tests, responsive UI, deployment instructions, aur AI ko responsible tareeke se integrate karna. AI diagnosis, prescription ya emergency service ka replacement nahi hoga.

## Free-of-Cost Development Strategy

Development aur demo ko bina paid API ke chalane ke liye:

- **Backend:** Node.js + Express.js
- **Database:** MongoDB Community locally, ya MongoDB Atlas M0 free tier agar current eligibility aur limits fit hon
- **AI:** Ollama ke through local open-weight language model; model local machine par chalega aur kisi paid AI API key ki zaroorat nahi hogi
- **Frontend:** Existing React + Vite app
- **Containers:** Docker aur Docker Compose se frontend, backend, MongoDB aur optional Ollama ko local development mein run karna
- **Testing:** Jest (backend/API aur frontend tests), Supertest (API requests) aur React Testing Library
- **Version control:** Git aur GitHub ka free plan

Local AI ke liye compatible computer aur disk/RAM ki zaroorat hogi. Agar machine local model nahi chala sakti, AI feature ko clearly unavailable dikhaya jayega; backend canned response ko AI batakar present nahi karega.

**Cost limitation:** Local development free ho sakti hai. Hosting providers, MongoDB free-tier availability/quotas, model requirements aur policies badal sakte hain; isliye permanent, unrestricted, public production hosting ko zero-cost guarantee nahi kiya ja sakta. Public demo ke liye current free-tier terms verify karne honge, aur paid service par accidental usage se bachne ke liye quotas/secrets configure karne honge.

### Docker Development Setup

- Docker Compose se `web`, `api` aur `mongo` services ek saath start hongi.
- Ollama optional service/profile hoga, taaki core app ko AI model download kiye bina bhi run kiya ja sake.
- MongoDB data named volume mein persist hoga; app secrets `.env` se padhega, aur `.env` Git mein commit nahi hogi.
- Project docs mein container build/run, logs dekhne aur services band karne ke commands honge.

## Planned User Roles

- **Patient:** account, doctor search, appointment booking/cancellation, profile aur AI health-information chat
- **Doctor:** profile, speciality, availability aur appointment status manage karna
- **Admin:** doctors, users aur platform records manage karna

Role-based screens aur authorization backend par enforce honge—sirf frontend mein buttons chhupana access control nahi maana jayega.

## Planned Features

MVP ko focused rakhenge: pehle end-to-end appointment workflow complete hoga, uske baad AI aur optional enhancements. Neeche ke features planned hain; implemented tabhi maane jayenge jab code aur tests mein available hon.

### MVP — Doctor discovery and appointments

- Patient signup/login, secure password storage aur protected profile
- Doctor search by name/speciality; location, fee aur availability filters ko available data ke hisaab se add karna
- Doctor profile with speciality, experience, fee, address aur available slots
- Slot choose karke appointment book karna, upcoming/past appointments dekhna aur permitted cancellation
- Booking ke waqt server-side slot conflict check, taaki ek slot double-book na ho
- Patient, doctor aur admin ke role-based views; backend har restricted action par role verify karega
- Doctor apni availability aur appointment status manage kar sake
- Admin doctor catalog aur user records manage kar sake
- Synthetic seed data aur clearly labelled demo accounts, taaki app bina real patient information ke test ho

### AI Health Guide — MVP ke baad

- Local Ollama model ke saath general health education Q&A; diagnosis, prescription ya treatment plan nahi
- Curated public health references ki source links dene ka goal; AI ke claims ko guaranteed ya clinically verified nahi bataya jayega
- Emergency warning signs par urgent local care/emergency services se contact karne ka message
- Clear AI disclaimer, input/output limits, rate limiting aur model-unavailable state
- Chat history default se save nahi hogi; future persistence opt-in aur clear/delete controls ke saath hi
- AI ko local inference par chalana; user health prompts ko external AI provider ko bhejne se bachna

### Quality and security baseline

- Docker Compose se frontend, API aur MongoDB; Ollama optional
- Server-side request validation, consistent errors, security headers, CORS allowlist, rate limits aur health endpoint
- Jest-based API, UI aur core user-flow tests; GitHub Actions par lint/test/build checks
- Accessible, responsive UI with loading, empty, validation and error states
- Logs mein secrets, tokens ya sensitive health/chat content nahi

### Later / optional enhancements

- Email appointment reminders (free SMTP/provider limits verify karne ke baad)
- Appointment-verified doctor reviews/ratings aur admin moderation
- Admin analytics, CSV export aur sensitive changes ke liye audit history
- Telemedicine/video calls ya online payments sirf tab, jab project scope aur cost clear ho; inhe free MVP ka hissa nahi maana jayega

AI feature ko decision-support/education tak limit rakha jayega. Yeh diagnosis, treatment plan, prescription ya doctor ki salah nahi dega. Real patients ke sensitive data ke saath use karne se pehle privacy, security aur applicable healthcare regulations ka professional review zaroori hoga.

## Proposed Architecture

```text
React + Vite frontend
        |
        | HTTPS / JSON API
        v
Node.js + Express API
   |         |          |
   |         |          +--> Local Ollama model (AI health guide)
   |         +-------------> Input validation, auth and role checks
   +-----------------------> MongoDB

Local development: Docker Compose (web + api + MongoDB + optional Ollama)
```

### Backend areas

- `auth`: signup/login, password hashing, token lifecycle
- `users`: patient profile and account settings
- `doctors`: doctor profile and speciality catalog
- `availability`: doctor slots and booking conflicts
- `appointments`: booking, status transitions and cancellation
- `ai`: validated requests to the local model, safety instructions and limits
- `admin`: protected management operations

Illustrative API routes:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/doctors`
- `GET /api/doctors/:doctorId`
- `GET /api/doctors/:doctorId/slots`
- `POST /api/appointments`
- `GET /api/appointments/me`
- `PATCH /api/appointments/:appointmentId/cancel`
- `POST /api/ai/chat`

Routes final nahi hain; implementation se pehle consistent naming, validation aur response format define kiya jayega.

## Data and Security Principles

- Passwords ko Argon2 ya bcrypt se hash karna; plaintext passwords kabhi store nahi honge.
- Secret keys `.env` mein rahengi; `.env.example` mein sirf dummy placeholders honge.
- Har protected request par identity aur role server-side verify honge.
- Request bodies, query parameters aur MongoDB identifiers validate honge.
- Appointment booking mein slot conflicts ko server-side handle kiya jayega.
- CORS, security headers, request size limits aur rate limits configure honge.
- Production logs mein passwords, tokens ya sensitive health/chat content nahi likha jayega.
- Demo ke liye synthetic doctor/user data use hoga; real patient information nahi.
- Data deletion/export aur retention behavior ko implementation se pehle document kiya jayega.

## Build Roadmap

### Phase 1 — Product and UI foundation

- Existing pages ko consistent visual system aur responsive states dena
- Patient-to-appointment, doctor aur admin flows ke acceptance criteria tayyar karna
- Static mock data ko seed/demo-only label karna

### Phase 2 — Backend and database

- Express server, environment configuration aur MongoDB connection
- User, doctor, availability aur appointment schemas
- Validation, error handling aur API tests
- Frontend, API aur MongoDB ke Dockerfiles/Docker Compose setup; persistent volume aur health checks

### Phase 3 — Authentication and appointments

- Registration/login, password hashing aur protected routes
- Role-based authorization
- Patient, doctor aur admin permissions ke tests

### Phase 4 — MVP booking workflows

- Search/filter, doctor profile, availability aur conflict-safe booking/cancellation
- Patient appointments, doctor availability/status aur admin catalog management
- Frontend ko real API se integrate karna

### Phase 5 — AI health guide

- Local Ollama integration, safe educational behavior, emergency messaging aur rate limits
- AI routes ke tests: invalid input, model unavailable, unsafe prompt aur normal request
- Clear disclaimer aur source/limitations presentation

### Phase 6 — Quality and portfolio polish

- Unit, integration aur core user-flow tests; GitHub Actions CI
- Accessibility, loading/error/empty states, responsive checks aur health endpoint
- README mein setup, architecture, screenshots, demo accounts (synthetic only) aur known limitations
- Free-tier deployment ko optional rakhna; local run instructions hamesha available

### Phase 7 — Optional enhancements

- Email reminders, appointment-verified reviews, admin analytics/audit history
- Payments/video visits sirf cost, privacy aur scope review ke baad

Har phase ko chhote, reviewable increments mein implement aur verify kiya jayega. Pehla target Docker par locally chalne wala, tested appointment MVP hai; AI uske baad aayega. Abhi yeh proposed plan hai; listed features tabhi complete maane jayenge jab code aur tests mein maujood hon.

## Portfolio and Resume Positioning

Is project ko resume par tabhi likhna chahiye jab relevant features sach mein implement aur verify ho chuke hon. Sample wording (completion ke baad hi use karein):

> **MediScript — AI-enabled doctor appointment platform**  
> Built a full-stack healthcare appointment app using React, Node.js, Express and MongoDB, with role-based access and appointment scheduling. Integrated a locally hosted Ollama model for general health education with safety messaging and no paid AI API dependency. Added automated API/UI tests and documented setup and deployment.

Resume aur interview mein apna actual contribution, test coverage/results, design decisions, AI limitations aur deployment constraints batana important hai. Achha project Google, Microsoft ya Amazon mein selection guarantee nahi karta; hiring outcome role requirements, interview performance, experience aur doosre factors par depend karta hai. Project ko strong portfolio evidence banane ke liye working demo, readable code, tests, documentation aur clear technical trade-offs dikhane ka goal hai.

## Definition of Done

- App documented local setup se frontend, API, MongoDB aur optional local AI ke saath run ho.
- Patient ke core doctor-search-to-booking flow kaam kare aur invalid/conflicting bookings reject hon.
- Protected patient/doctor/admin operations role checks se covered hon.
- AI unavailable hone par UI/API explicit error de; false AI response na dikhaye.
- AI interface par medical limitations aur emergency guidance visible ho.
- Automated tests core API behavior aur critical frontend flows verify karein.
- README/docs actual implemented behavior, setup, environment variables aur limitations se match karein.

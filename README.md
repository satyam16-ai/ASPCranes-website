<div align="center">

<img src="public/logo.png" alt="ASP Cranes" height="80" />

# ASP Cranes: Website & Admin CMS

Website and content management system for **ASP Cranes (Aadishakti Projects), Raipur, Chhattisgarh**, a crane rental, heavy lifting and wind-turbine logistics company.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)

</div>

---

## Overview

A single Next.js app with three parts:

| Part | Route | Purpose |
|------|-------|---------|
| Public website | `/` | Shows cranes, services, projects, blogs and careers, and collects enquiries |
| Admin panel | `/admin` | Lets staff manage all website content without code |
| REST API | `/api/*` | Next.js route handlers backed by MongoDB |

All website content (hero slides, about text, cranes, services, FAQs, footer, SEO) comes from the database and is edited from the admin panel.

## Features

**Website**
- Homepage with hero slider, About, Services, Projects, Advantages, Clients, Blog, FAQ and CTA sections
- Crane fleet with categories, specs and gallery
- Services, projects portfolio, blog with SEO meta
- Careers page with online applications and confirmation email
- Contact form with admin notifications

**Admin panel**
- Dashboard with calendar and notifications
- Manage Homepage, About, Cranes, Services, Projects, Blogs, Careers, Categories, Clients, FAQs and Settings
- Media upload for images, videos and documents
- Contacts inbox with reply and bulk email over SMTP
- Career applications inbox
- Roles: `superadmin` has full access and manages admins; `admin` sees only the pages they are allowed

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router), React 19 |
| Styling & UI | Tailwind CSS, Framer Motion, Swiper, Lucide / React Icons, React Hot Toast |
| State & HTTP | Zustand, Axios |
| Database | MongoDB with Mongoose |
| Auth | JWT (access + refresh tokens), bcryptjs |
| Email | Nodemailer (SMTP) |
| Deployment | Hostinger Node.js with PM2 (Vercel config also included) |

## Architecture

```mermaid
flowchart LR
    V[Visitor] --> FE[Public Website]
    A[Admin] --> AD[Admin Panel]
    FE --> API[Next.js API Routes]
    AD -->|JWT| API
    API --> DB[(MongoDB)]
    API --> SMTP[Email / SMTP]
    API --> UP[public/uploads]
```

## Business Flow

```mermaid
flowchart LR
    C[Customer visits website] --> B[Browses cranes & services]
    B --> F[Submits enquiry / job application]
    F --> S[Saved in MongoDB]
    S --> N[Admin gets notification]
    N --> R[Admin replies by email]
```

**Content publishing:** admin edits content → uploads media → saves → content goes live on the website.

**Admin login:** email + password → 5 failed attempts lock the account for 15 minutes → on success the user gets tokens and sees only allowed pages.

## Project Structure

```
app/
  (frontend)/      Public website pages
  (admin)/admin/   Admin panel pages
  api/             REST API routes
components/        Shared and admin components
homepage/          Homepage sections
layout/            Navbar and Footer
lib/               DB connection, models, auth helpers, mailer
store/             Zustand auth store
public/            Static assets and uploads
server.js          Production entry
```

## Getting Started

Requires Node.js 20+ and a MongoDB database.

```bash
git clone https://github.com/DIGICRAFT-INFO/ASPCranes-website.git
cd ASPCranes-website
npm install
npm run dev
```

- Website: http://localhost:3100
- Admin: http://localhost:3100/admin/login

### Environment variables

Create a `.env` file (never commit real values):

```env
MONGODB_URI=
JWT_SECRET=
JWT_REFRESH_SECRET=
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
CONTACT_RECEIVER=
MAX_FILE_SIZE=10485760
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_APP_URL=
```

## MongoDB Setup

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (or install MongoDB locally).
2. In Atlas, go to **Database Access** and create a database user with a password.
3. Go to **Network Access** and add your server IP (or `0.0.0.0/0` for testing only).
4. Click **Connect → Drivers** and copy the connection string. Add a database name before the `?`:

   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/aspcranes?retryWrites=true&w=majority
   ```

   For a local database: `MONGODB_URI=mongodb://127.0.0.1:27017/aspcranes`

5. Start the app. Collections (`users`, `cranes`, `services`, `blogs`, `contacts`, etc.) are created automatically when data is first saved.

### Create the first superadmin

There is no sign-up page, so create the first superadmin once from the project folder (Node 20.6+):

```bash
node --env-file=.env -e "const m=require('mongoose'),b=require('bcryptjs');m.connect(process.env.MONGODB_URI).then(async()=>{await m.connection.collection('users').insertOne({name:'Super Admin',email:'admin@example.com',password:await b.hash('ChangeMe@123',12),role:'superadmin',isActive:true,allowedPages:[],loginAttempts:0,lockUntil:null,createdAt:new Date(),updatedAt:new Date()});console.log('Superadmin created');process.exit(0)})"
```

Log in at `/admin/login`, change the password from **Profile**, then add other admins from **Admins**.

## Deployment (Hostinger)

```bash
npm run build
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static
npm start            # or: pm2 start ecosystem.config.js
```

The build uses Webpack (`next build --webpack`) because Turbopack crashes on the Hostinger server.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server on port 3100 |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

---

<div align="center">

**ASP Cranes, Aadishakti Projects** · Raipur, Chhattisgarh · Developed by **DIGICRAFT SOCIAL Technology**

</div>

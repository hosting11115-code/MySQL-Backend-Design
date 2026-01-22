# EduManager - Student Management System

## Overview

EduManager is a full-stack Student Management System built with a polyrepo-style architecture. The application manages students, attendance, assessments, payments, and master data (programs, batches, cities) for educational institutions. The frontend and backend are structured as separate modules within the repository, communicating via REST APIs.

**Core Features:**
- Dashboard with analytics and statistics
- Student registration and management
- Attendance tracking by batch and date
- Assessment and grade management
- Payment tracking and fee management
- Master data management (programs, batches, cities)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Routing:** Wouter (lightweight React router)
- **State Management:** TanStack Query (React Query) for server state
- **Styling:** Tailwind CSS with shadcn/ui component library
- **Charts:** Recharts for dashboard visualizations
- **Form Handling:** React Hook Form with Zod validation

The frontend is located in the `frontend/` directory with a standard React structure:
- `src/pages/` - Page components (Dashboard, Students, Attendance, Masters)
- `src/components/` - Reusable components including shadcn/ui components
- `src/hooks/` - Custom hooks for API interactions
- `src/lib/` - Utility functions and query client configuration

### Backend Architecture
- **Runtime:** Node.js with Express
- **Language:** TypeScript (executed via tsx)
- **Database ORM:** Drizzle ORM
- **Validation:** Zod schemas for request/response validation
- **API Style:** RESTful endpoints with typed contracts

The backend is located in the `backend/` directory:
- `src/server.ts` - Express server setup with CORS and middleware
- `src/routes/` - API route handlers
- `src/storage/` - Data access layer with storage interface
- `src/db/` - Database connection and schema definitions
- `src/api-contract.ts` - Typed API contracts with Zod schemas

### Database Design
- **Target Database:** MySQL (configured for Hostinger-hosted MySQL)
- **Schema Location:** `backend/src/db/schema.ts`
- **Tables:**
  - `cities` - Location master data
  - `programs` - Educational program definitions
  - `batches` - Program batch instances
  - `students` - Student records with program/batch associations
  - `attendance` - Daily attendance records
  - `assessments` - Assessment definitions
  - `studentAssessments` - Student assessment scores
  - `payments` - Fee payment records

### Shared Code
- **Location:** `shared/` directory
- **Purpose:** Shared types, schemas, and API route definitions
- The root `drizzle.config.ts` references PostgreSQL but the backend uses MySQL - this may need reconciliation

### Build System
- **Development:** `npm run dev` runs the backend with tsx
- **Production Build:** Custom build script using esbuild for backend and Vite for frontend
- **Database Migrations:** Drizzle Kit with `npm run db:push`

## External Dependencies

### Database
- **MySQL:** Primary database (configured via DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT environment variables)
- **Drizzle ORM:** Database access and migrations
- **Note:** The root drizzle.config.ts expects PostgreSQL via DATABASE_URL, but backend uses MySQL - configuration may need updating

### Frontend Libraries
- **@tanstack/react-query:** Async state management
- **recharts:** Dashboard charts and analytics
- **date-fns:** Date formatting and manipulation
- **framer-motion:** UI animations
- **lucide-react:** Icon library
- **shadcn/ui:** Component library (Radix UI primitives)
- **wouter:** Client-side routing

### Backend Libraries
- **express:** HTTP server framework
- **cors:** Cross-origin request handling
- **zod:** Schema validation
- **mysql2:** MySQL database driver
- **drizzle-orm:** Database ORM

### Development Tools
- **TypeScript:** Type checking across the codebase
- **Vite:** Frontend build tool with HMR
- **tsx:** TypeScript execution for Node.js
- **Tailwind CSS:** Utility-first CSS framework
# Overview

This is a comprehensive health tracking application built with a full-stack TypeScript architecture. The application allows users to log symptoms, track medications, upload medical reports, and visualize health data through charts. It's designed for personal health information management and includes features for symptom severity tracking, medicine intake monitoring, and file-based report storage.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with React 18 and TypeScript, using a modern component-based architecture:

- **Framework**: React with Vite for fast development and building
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management
- **Forms**: React Hook Form with Zod validation
- **Theme Support**: Dark/light mode toggle with CSS variables

The frontend follows a feature-based component structure with reusable UI components, custom hooks for authentication and data fetching, and separate pages for different application views.

## Backend Architecture

The backend uses Express.js with TypeScript in an ESM environment:

- **Framework**: Express.js for REST API endpoints
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit OAuth integration with session management
- **Session Storage**: PostgreSQL-based session store using connect-pg-simple
- **API Design**: RESTful endpoints with proper error handling and request logging

The server implements a clean separation between routing, data access, and business logic through dedicated modules for routes, storage operations, and database configuration.

## Data Storage

The application uses PostgreSQL as the primary database with Drizzle ORM:

- **Database**: PostgreSQL (configured for Neon serverless)
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Tables**: Users, symptoms, medicines, medicine intakes, reports, user settings, and sessions
- **Relationships**: Foreign key constraints between users and their health data
- **Data Types**: Support for arrays, timestamps, and JSON data where appropriate

The schema supports complex health tracking features including symptom severity scales, medicine dosage tracking, and file metadata storage for reports.

## Authentication & Authorization

Authentication is handled through Replit's OAuth system:

- **Provider**: Replit OpenID Connect
- **Session Management**: Server-side sessions stored in PostgreSQL
- **Authorization**: Route-level protection with middleware
- **User Management**: Automatic user creation and profile management

All protected routes require authentication, and user data is properly scoped to prevent cross-user data access.

# External Dependencies

## Core Technologies

- **Neon Database**: Serverless PostgreSQL database hosting
- **Replit Auth**: OAuth authentication provider and session management
- **Chart.js**: Client-side data visualization for health metrics
- **Radix UI**: Headless UI primitives for accessible components

## UI & Styling

- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library based on Radix UI
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Inter font family for typography

## Development Tools

- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across the entire application
- **ESBuild**: Server-side bundling for production
- **Drizzle Kit**: Database schema management and migrations

## Third-Party Services

- **Google Drive API**: Planned integration for file storage (currently simulated)
- **WebSocket**: For real-time features (via Neon serverless WebSocket constructor)

The application is designed to be deployed on Replit with automatic database provisioning and includes proper environment variable configuration for external service connections.
# FinanceTracker Pro

## Overview

FinanceTracker Pro is a comprehensive expense management application built with React, Express.js, and PostgreSQL. The system enables organizations to track expenses, manage employee reimbursements, handle fund additions from investors, and generate detailed financial reports. The application features a clean, modern interface built with shadcn/ui components and provides robust data export capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query for server state and React Hook Form for form handling
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite with hot module replacement and development optimizations

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with consistent error handling and logging middleware
- **File Upload**: Multer for handling expense receipts (images and PDFs)
- **Data Validation**: Drizzle-zod for runtime schema validation

### Database Layer
- **Database**: PostgreSQL with connection pooling
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema updates
- **Connection**: NeonDB serverless PostgreSQL connector
- **Data Models**: Employees, Categories, Expenses, Fund Additions, and Company Settings

### Key Features
- **Expense Management**: Create, track, and categorize expenses with receipt uploads
- **Employee Reimbursements**: Track pending, approved, and paid reimbursements
- **Fund Management**: Record investor contributions to company cash balance
- **Category System**: Organize expenses with customizable categories and icons
- **Reporting**: Generate expense reports by category, time period, and employee
- **Data Export**: Excel export functionality with filtering options

### Authentication & Authorization
- Currently implements a simple admin-only system
- Session-based authentication ready for expansion
- No complex user roles implemented yet

## External Dependencies

### Database Services
- **NeonDB**: Serverless PostgreSQL hosting and connection management
- **Drizzle ORM**: Type-safe database operations and schema management

### UI Components & Styling
- **Radix UI**: Headless component primitives for accessibility
- **shadcn/ui**: Pre-built component library with consistent design
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography

### File Handling & Export
- **Multer**: Multipart file upload handling for expense receipts
- **ExcelJS**: Excel file generation for data export functionality

### Development Tools
- **Vite**: Fast development server and build tool
- **TypeScript**: Type safety across frontend and backend
- **TanStack Query**: Server state synchronization and caching
- **React Hook Form**: Form validation and state management

### Replit Integration
- **Vite Plugin Runtime Error Modal**: Development error handling
- **Cartographer Plugin**: Replit-specific development enhancements
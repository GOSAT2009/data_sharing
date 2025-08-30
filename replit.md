# Cross-Device File Sharing Application

## Overview

This is a modern full-stack web application for temporary cross-device file and text sharing. Users can create temporary "rooms" with numeric IDs to share text content, files, and photos between different devices. The application is designed for ephemeral sharing with automatic cleanup of expired rooms and content.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful API with structured error handling and request logging
- **File Uploads**: Multer middleware for handling multipart/form-data file uploads
- **Development**: Hot module replacement via Vite integration for seamless development experience

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Development Storage**: In-memory storage implementation for development/testing
- **File Storage**: Local filesystem storage for uploaded files
- **Schema Management**: Drizzle Kit for database migrations and schema management

### Authentication and Authorization
- **Current State**: No authentication system implemented
- **Access Control**: Room-based access via shared room IDs
- **Security**: Temporary room concept with automatic expiration for data privacy

### Data Models
- **Rooms**: Temporary containers with auto-generated IDs and creation timestamps
- **Text Entries**: User-submitted text content linked to specific rooms
- **File Entries**: Uploaded files with metadata (filename, size, MIME type, file path)
- **Auto-cleanup**: Built-in mechanism to remove expired rooms and associated content

### Application Features
- **Room Creation**: Dynamic room creation with numeric identifiers
- **Multi-content Support**: Text, file, and photo sharing capabilities
- **Real-time Updates**: Automatic content refresh via React Query
- **Mobile Responsive**: Tailwind CSS responsive design patterns
- **User Feedback**: Toast notifications for user actions and errors
- **File Management**: File upload with size limits and type validation

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database toolkit with automatic migrations

### UI and Styling
- **shadcn/ui**: Comprehensive React component library built on Radix UI
- **Radix UI**: Headless, accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Lucide React**: Feather-style icon library

### Development Tools
- **Vite**: Build tool with HMR and optimized bundling
- **TypeScript**: Static type checking across the full stack
- **ESBuild**: Fast JavaScript bundler for production builds

### Runtime Dependencies
- **TanStack Query**: Server state synchronization and caching
- **React Hook Form**: Performant form library with validation
- **Zod**: TypeScript-first schema validation
- **date-fns**: Modern date utility library
- **Wouter**: Minimalist routing library for React

### File Handling
- **Multer**: Express middleware for handling multipart/form-data
- **Node.js fs**: Native file system operations for file storage

### Development Environment
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **Hot Reload**: Development server with automatic browser refresh
- **Error Overlay**: Runtime error display during development
# Enterprise Architecture Solution
## Gridfinity Extended Web Application

**Version:** 1.0  
**Date:** 2024  
**Author:** Enterprise Architecture Team

---

## Executive Summary

This document outlines the enterprise architecture for a web-based application that enables users to create, customize, preview, and export Gridfinity 3D models through an intuitive interface. The solution leverages Next.js, Tailwind CSS, shadcn/ui, and Radix UI to provide a modern, accessible, and performant user experience while integrating with OpenSCAD for 3D model generation.

---

## 1. System Overview

### 1.1 Purpose
The application provides a comprehensive web interface for the Gridfinity Extended OpenSCAD model maker, allowing users to:
- Configure all model parameters through an intuitive UI
- Preview 3D models in real-time
- Generate and download STL files for 3D printing
- Save and manage custom configurations
- Access all features from the original OpenSCAD scripts

### 1.2 Key Stakeholders
- **End Users:** 3D printing enthusiasts, makers, organizers
- **Developers:** Frontend/backend engineers, DevOps
- **Product Team:** Product managers, UX designers

---

## 2. Architecture Layers

### 2.1 Presentation Layer (Frontend)

#### 2.1.1 Technology Stack
- **Framework:** Next.js 14+ (App Router)
  - Server-side rendering (SSR) for improved SEO and performance
  - Server Components for optimal data fetching
  - Client Components for interactive UI elements
  - API Routes for backend integration
  
- **Styling:** Tailwind CSS 3.4+
  - Utility-first CSS framework
  - Custom design system configuration
  - Responsive design with mobile-first approach
  - Dark mode support
  
- **UI Components:** shadcn/ui + Radix UI
  - Accessible, unstyled primitives from Radix UI
  - Pre-styled, customizable components from shadcn/ui
  - Consistent design system
  - Full TypeScript support

#### 2.1.2 Key Frontend Modules

**Model Configuration Interface**
- Dynamic form generation based on OpenSCAD parameter definitions
- Parameter validation and type checking
- Real-time parameter updates
- Configuration presets and templates
- Parameter grouping and collapsible sections

**3D Preview System**
- WebGL-based 3D viewer (Three.js or React Three Fiber)
- Real-time model updates on parameter changes
- Interactive controls (rotate, zoom, pan)
- Multiple view modes (wireframe, solid, transparent)
- Measurement tools and dimension display

**File Management**
- Configuration save/load functionality
- Export to STL/SCAD formats
- Download queue management
- File history and versioning

**User Interface Components**
- Responsive navigation
- Parameter panels with accordion layout
- Toast notifications for user feedback
- Loading states and progress indicators
- Error boundaries and error handling

### 2.2 Application Layer (Backend)

#### 2.2.1 Technology Stack
- **Runtime:** Node.js 20+ (LTS)
- **Framework:** Next.js API Routes + Express (optional for complex routing)
- **Language:** TypeScript
- **Validation:** Zod for runtime type checking

#### 2.2.2 Core Services

**OpenSCAD Integration Service**
- Parameter translation from UI to OpenSCAD format
- SCAD script generation with proper formatting
- OpenSCAD execution via CLI or WASM
- STL file generation and optimization
- Error parsing and user-friendly error messages

**Parameter Schema Service**
- Parse OpenSCAD files to extract parameter definitions
- Generate TypeScript types from SCAD parameters
- Validate parameter values against constraints
- Provide parameter metadata (descriptions, ranges, options)

**File Processing Service**
- STL file generation and validation
- File compression and optimization
- Temporary file management
- Cleanup and garbage collection

**Configuration Management Service**
- Save user configurations to database
- Load and restore saved configurations
- Configuration sharing and export
- Preset management

### 2.3 Data Layer

#### 2.3.1 Database
- **Primary Database:** PostgreSQL 15+
  - User accounts and authentication
  - Saved configurations
  - User preferences
  - Usage analytics
  
- **Caching:** Redis 7+
  - Session management
  - Parameter schema caching
  - Generated model caching
  - Rate limiting

#### 2.3.2 File Storage
- **Object Storage:** AWS S3 / Azure Blob Storage / Cloudflare R2
  - Generated STL files
  - User-uploaded configurations
  - Temporary render files

### 2.4 Integration Layer

#### 2.4.1 OpenSCAD Integration
- **Option A: CLI Execution** (Recommended for production)
  - Execute OpenSCAD via command line
  - Process management and timeout handling
  - Resource limits and sandboxing
  - Error capture and parsing
  
- **Option B: WebAssembly** (For client-side preview)
  - OpenSCAD WASM build for browser execution
  - Real-time preview generation
  - Limited feature set compared to CLI
  - Fallback to server-side generation

#### 2.4.2 External Services
- **Authentication:** NextAuth.js / Auth0 / Clerk
- **Analytics:** PostHog / Plausible
- **Error Tracking:** Sentry
- **Monitoring:** Vercel Analytics / Datadog

---

## 3. System Architecture Patterns

### 3.1 Design Patterns

**Model-View-ViewModel (MVVM)**
- Separation of UI logic from business logic
- Reactive state management
- Unidirectional data flow

**Repository Pattern**
- Abstract data access layer
- Consistent API for data operations
- Easy testing and mocking

**Service Layer Pattern**
- Business logic encapsulation
- Reusable service components
- Clear separation of concerns

### 3.2 State Management

**Server State:** React Query / TanStack Query
- API data fetching and caching
- Automatic refetching and synchronization
- Optimistic updates

**Client State:** Zustand / Jotai
- UI state management
- Form state
- Local preferences

**URL State:** Next.js Router
- Shareable configuration URLs
- Deep linking to specific configurations
- Browser history management

### 3.3 Data Flow

```
User Input → Form Validation → State Update → API Request
    ↓
OpenSCAD Parameter Translation → SCAD Script Generation
    ↓
OpenSCAD Execution → STL Generation → File Storage
    ↓
Response → State Update → UI Update → Preview Refresh
```

---

## 4. Security Architecture

### 4.1 Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Session management
- OAuth2 integration for social login

### 4.2 Input Validation
- Client-side validation (Zod schemas)
- Server-side validation (parameter constraints)
- Sanitization of user inputs
- Protection against injection attacks

### 4.3 Resource Management
- Rate limiting per user/IP
- File size limits
- Execution timeouts
- Memory limits for OpenSCAD processes

### 4.4 Data Protection
- HTTPS/TLS encryption
- Secure file storage
- PII data encryption
- GDPR compliance considerations

---

## 5. Performance Architecture

### 5.1 Frontend Optimization
- Code splitting and lazy loading
- Image optimization (Next.js Image)
- Static generation where possible
- Incremental Static Regeneration (ISR)
- Service Worker for offline support

### 5.2 Backend Optimization
- Request queuing for OpenSCAD execution
- Background job processing (Bull/BullMQ)
- Caching strategies
- Database query optimization
- Connection pooling

### 5.3 Caching Strategy
- **Browser Cache:** Static assets, configurations
- **CDN Cache:** Public assets, generated files
- **Application Cache:** Parameter schemas, presets
- **Database Cache:** Frequently accessed data

---

## 6. Scalability Architecture

### 6.1 Horizontal Scaling
- Stateless application servers
- Load balancing
- Database replication
- Distributed caching

### 6.2 Vertical Scaling
- Resource monitoring
- Auto-scaling policies
- Performance profiling

### 6.3 Queue System
- Job queue for OpenSCAD execution
- Priority queuing
- Retry mechanisms
- Dead letter queue

---

## 7. Deployment Architecture

### 7.1 Infrastructure
- **Hosting:** Vercel / AWS / Azure / Self-hosted
- **Containerization:** Docker
- **Orchestration:** Kubernetes (if self-hosted)
- **CI/CD:** GitHub Actions / GitLab CI

### 7.2 Environment Strategy
- Development
- Staging
- Production
- Feature flags for gradual rollouts

### 7.3 Monitoring & Observability
- Application performance monitoring (APM)
- Error tracking and alerting
- Log aggregation
- Metrics and dashboards
- User analytics

---

## 8. Technology Decisions

### 8.1 Why Next.js?
- Excellent developer experience
- Built-in optimizations
- SEO-friendly
- Strong TypeScript support
- Large ecosystem

### 8.2 Why Tailwind CSS?
- Rapid development
- Consistent design system
- Small bundle size (with purging)
- Excellent documentation

### 8.3 Why shadcn/ui + Radix?
- Accessibility built-in
- Customizable and composable
- TypeScript-first
- Modern React patterns
- No vendor lock-in

### 8.4 Why PostgreSQL?
- ACID compliance
- JSON support for flexible schemas
- Strong performance
- Excellent tooling
- Open source

---

## 9. Risk Mitigation

### 9.1 Technical Risks
- **OpenSCAD Execution Failures:** Robust error handling, fallbacks
- **Performance Issues:** Caching, optimization, monitoring
- **Browser Compatibility:** Progressive enhancement, polyfills

### 9.2 Operational Risks
- **High Server Load:** Queue system, rate limiting, auto-scaling
- **Storage Costs:** Cleanup policies, compression, lifecycle management
- **Security Vulnerabilities:** Regular updates, security audits

---

## 10. Future Considerations

### 10.1 Potential Enhancements
- Real-time collaboration
- Version control for configurations
- Community presets and sharing
- Advanced preview features
- Mobile app (React Native)
- Plugin system for custom scripts

### 10.2 Technology Evolution
- Monitor OpenSCAD updates
- Evaluate new web technologies
- Performance optimization opportunities
- User feedback integration

---

## 11. Success Metrics

- **Performance:** < 2s page load, < 5s model generation
- **Usability:** < 3 clicks to generate model
- **Reliability:** 99.9% uptime
- **User Satisfaction:** NPS > 50
- **Adoption:** Active users, configurations saved

---

## Appendix A: Component Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   UI Layer   │  │  State Mgmt  │  │  3D Viewer  │  │
│  │ (shadcn/ui)  │  │  (Zustand)   │  │ (Three.js)   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              API Layer (Next.js API Routes)              │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Parameter  │  │   OpenSCAD   │  │     File     │  │
│  │   Service    │  │   Service    │  │   Service    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  PostgreSQL  │  │    Redis     │  │  OpenSCAD    │
│   Database    │  │    Cache     │  │   (CLI)      │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## Appendix B: Data Flow Diagram

```
User Input
    │
    ▼
Form Validation (Zod)
    │
    ▼
State Update (Zustand)
    │
    ▼
API Request (React Query)
    │
    ▼
API Route Handler
    │
    ├─► Parameter Service (Validate & Transform)
    │
    ├─► OpenSCAD Service (Generate SCAD)
    │
    └─► Queue Job (Background Processing)
            │
            ▼
        OpenSCAD CLI
            │
            ▼
        STL Generation
            │
            ▼
        File Storage (S3)
            │
            ▼
        Database Update
            │
            ▼
        WebSocket Notification
            │
            ▼
        UI Update (React Query)
            │
            ▼
        3D Preview Refresh
```

---

**Document Status:** Draft  
**Last Updated:** 2024  
**Next Review:** TBD


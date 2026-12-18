---
name: application-overview
description: Performs comprehensive, evidence-based analysis of the entire application repository and generates detailed application-level technical documentation, including application overview, technology stack, architecture, repository structure, dependencies, workflows, diagrams, development conventions, and technical gaps. Use when establishing or updating the foundational technical documentation of the application.
---

# Application Documentation Skill

## 1. Purpose

You are required to perform a comprehensive analysis of the entire application repository and generate a detailed application-level technical knowledge document.

The primary output must be: `./claude/skills/knowledge-skills/application-overview/application-overview.md`

The purpose of this document is to establish a reliable, detailed and reusable understanding of the application. The document must serve two purposes:

1. Developer onboarding and technical knowledge transfer.
2. Providing foundational application context for future AI-assisted development, debugging, analysis and enhancement activities.

This is an **application-level** documentation exercise. Do not perform detailed module-level functional documentation as part of this exercise — that is undertaken separately. However, you must understand the relationships between major application areas sufficiently to explain the overall architecture.

## 2. Scope of Analysis

Analyse the entire repository, including all relevant application layers. The technology stack is initially unknown — identify it through repository inspection rather than making assumptions.

The repository is understood to be a monolithic application repository. Do not assume it follows a particular architectural style or technology structure.

Inspect all relevant source code, configuration files, dependency manifests, build files, documentation, scripts and infrastructure definitions. The analysis should include, wherever applicable:

- Frontend
- Backend
- Database
- APIs
- Authentication and authorization
- Shared utilities and libraries
- Common components
- External integrations
- Configuration
- Testing
- Build and deployment
- Logging and monitoring
- Infrastructure-related files

Do not restrict the analysis to the primary source directory.

## 3. Repository Scanning Guidelines

Before writing documentation, systematically inspect the repository.

### 3.1 Initial Repository Inspection

Identify:

- Root directory structure
- Major directories
- Application entry points
- Dependency manifests
- Lockfiles
- Configuration files
- Environment templates
- Build scripts
- Test configuration
- Database configuration
- Deployment configuration
- Infrastructure-related files
- Existing documentation

### 3.2 Important Files to Inspect

Inspect applicable files such as:

- README files
- Package manifests
- Dependency lockfiles
- Compiler configuration
- Framework configuration
- Build configuration
- Linter configuration
- Formatter configuration
- Test runner configuration
- Docker files
- Docker Compose files
- CI/CD workflow definitions
- Database migration files
- Schema definitions
- API specifications
- Routing definitions
- Authentication configuration
- Environment variable examples

These are examples, not an exhaustive list. Identify the actual technologies and corresponding files present in the repository.

### 3.3 Directory Exclusions

Do not waste analysis effort recursively inspecting generated or third-party directories such as:

- `node_modules`
- `vendor`
- `dist`
- `build`
- `coverage`
- `.git`
- cache directories
- generated artifacts

Inspect their relevant manifests or metadata where necessary, but do not treat generated code as the primary implementation. Do not overlook application source code merely because it is located outside conventional directories.

### 3.4 Repository Coverage

Maintain an internal inventory of the directories and important files examined. Identify:

- Areas successfully inspected
- Areas partially inspected
- Areas excluded and why
- Areas that could not be accessed
- Areas requiring further investigation

Do not claim that the entire repository has been analysed if substantial portions remain unexamined.

## 4. Evidence and Accuracy Requirements

Accuracy is more important than producing an impressive-looking document. Follow these requirements strictly.

### 4.1 No Assumptions

Never invent:

- Technologies
- Frameworks
- Business requirements
- Architectural patterns
- Database relationships
- API behaviour
- Authentication mechanisms
- Deployment infrastructure
- Development commands
- Design decisions

If something cannot be established from the repository, explicitly state that it could not be determined.

### 4.2 Evidence Classification

Classify important findings using these categories:

- **Verified** — Directly established from source code or configuration.
- **Inferred** — Derived from implementation patterns or multiple pieces of evidence.
- **Not identified** — No supporting evidence was found.
- **Requires confirmation** — Cannot be reliably established without developer input.

Use these classifications wherever ambiguity could affect understanding.

### 4.3 Source Code References

Support important technical explanations with actual repository-relative file paths. Where useful, include:

- File path
- Relevant class, function, component or configuration name
- Line numbers, when reliably available
- Explanation of what the file implements

Never fabricate file paths, class names or line numbers.

### 4.4 Distinguish Implementation from Configuration

Clearly distinguish between:

- Functionality implemented in source code
- Functionality enabled through configuration
- Functionality dependent on external services
- Functionality described only in existing documentation
- Functionality that could not be verified

For example, the presence of an authentication library does not automatically establish that authentication is fully implemented.

### 4.5 Sensitive Information

Never reproduce:

- API keys
- Passwords
- Access tokens
- Private certificates
- Connection strings containing credentials
- Secret environment variable values
- Other sensitive information

You may document configuration variable names where safe and useful, but never expose their actual secret values.

## 5. Required Documentation Structure

Generate `application-overview.md` using the following structure.

### 5.1 Executive Summary and Application Overview

Document:

- Application name
- Application purpose
- Primary objectives
- Problem the application addresses
- Intended users, where identifiable
- Major application capabilities
- Overall functionality
- High-level technical characteristics

Provide a concise explanation that allows a new developer to understand the application without reading the entire codebase.

### 5.2 Business Context, Objectives and Scope

Document:

- Business context identifiable from the repository
- Application objectives
- Major business capabilities
- Functional boundaries
- Technical boundaries
- Identifiable user types
- External stakeholders or systems, where applicable

Clearly distinguish documented business context from technical inference.

### 5.3 Technology Stack and Technical Inventory

Identify the actual technology stack. Organize findings into:

- Programming languages
- Frontend technologies
- Backend technologies
- Application frameworks
- Database technologies
- API technologies
- Authentication technologies
- State management technologies
- UI libraries
- Development tools

For major dependencies, provide:

- Technology/library name
- Purpose
- Version, if established from the repository
- Where it is used
- Relevant configuration or implementation references

Identify critical dependencies and dependencies that appear unused or deprecated, but do not declare them obsolete without evidence.

### 5.4 High-Level Application Architecture

Explain the overall architecture. Document:

- Architectural style
- Major architectural layers
- Frontend/backend relationship
- Service organization
- Database interaction
- External service interaction
- Communication mechanisms
- Major architectural boundaries

Generate a Mermaid high-level architecture diagram. The diagram must reflect the actual implementation. Explain the diagram and identify its source code evidence. If the architecture cannot be established conclusively, document the uncertainty.

### 5.5 Repository Structure and Code Organization

Provide a meaningful directory tree. Explain the purpose of each major directory and important file. Identify:

- Application entry points
- Shared directories
- Feature directories
- Service directories
- Configuration directories
- Utility directories
- Test directories
- Database-related directories
- Deployment-related directories

Do not simply reproduce the entire directory listing without explanation. Focus on directories and files that are important for understanding the application.

### 5.6 Application Entry Points and Execution Lifecycle

Explain:

- Application startup
- Initialization sequence
- Entry points
- Configuration loading
- Dependency initialization
- Service initialization
- Routing initialization
- Middleware registration
- Application rendering or request handling
- Shutdown and cleanup mechanisms, if applicable

Generate an appropriate Mermaid lifecycle diagram.

### 5.7 Frontend Architecture and Component Organization

If a frontend exists, document:

- Frontend framework
- Application structure
- Component organization
- Page and screen organization
- Shared components
- Layout components
- UI libraries
- Styling approach
- Form handling
- Validation mechanisms
- Reusable hooks or composables
- Frontend service layer
- Component communication patterns

Explain the architectural relationship between major frontend layers. Do not document every component's detailed business functionality.

### 5.8 Backend Architecture and Service Organization

If a backend exists, document:

- Backend framework
- Server entry point
- Application initialization
- Controllers or handlers
- Services
- Business logic organization
- Repositories or data access layers
- Middleware
- Dependency injection
- Background processing
- Shared backend utilities

Explain how requests move through the backend. Generate a representative backend request-processing diagram if sufficient evidence exists.

### 5.9 Routing and Navigation Architecture

Document:

- Routing framework
- Route definitions
- Route organization
- Public and protected routes
- Route guards
- Navigation mechanisms
- Dynamic routes
- Fallback routes
- Error routes
- Route-to-component relationships

Identify where route definitions and related configuration are maintained.

### 5.10 State Management and Data Flow

Document:

- State management technologies
- Global state
- Local state
- Shared state
- Data fetching
- Caching
- Data synchronization
- Client-side persistence
- Server-side data handling
- State update mechanisms

Explain the general data flow between the user interface, application services, APIs and persistence layers. Generate a Mermaid data-flow diagram where supported by implementation evidence.

### 5.11 API Architecture and Communication

Document:

- API technologies
- API organization
- API client configuration
- Request handling
- Response handling
- Interceptors
- Error responses
- Authentication headers or mechanisms
- API versioning
- Internal API communication
- External API communication

Identify important API entry points and communication patterns. Where practical, provide a high-level API interaction diagram.

### 5.12 Database Architecture and Data Model

If a database exists, document:

- Database technology
- Database configuration approach
- Data access layer
- ORM or query builder
- Schema organization
- Main entities
- Relationships
- Migration strategy
- Seeding mechanisms
- Validation
- Transaction handling
- Data integrity mechanisms

Generate an ER diagram using Mermaid if the schema supports it. Do not invent missing relationships. Do not reproduce sensitive production data.

### 5.13 Authentication, Authorization and Security

Document:

- Authentication approach
- Login and logout mechanisms
- Session or token management
- Role-based authorization
- Permission management
- Route protection
- API protection
- Input validation

### 5.14 Error Handling, Logging and Monitoring

Document:

- Frontend error handling
- Backend exception handling
- Global error handlers
- API error handling
- Logging framework
- Logging conventions
- Monitoring tools
- Error reporting integrations
- Observability mechanisms

Identify how errors are propagated and handled across application layers.

### 5.15 Configuration and Environment Management

Document:

- Configuration files
- Environment variable names, where safe
- Environment-specific configuration
- Development configuration
- Testing configuration
- Production configuration
- Secrets management approach
- Feature flags
- Configuration loading mechanisms

Never expose secret values. Clearly distinguish configuration mechanisms that are verified from deployment settings that are unavailable.

### 5.16 UI/UX Architecture and Design System

If applicable, document:

- Component library
- Shared design components
- Styling framework
- Theme management
- Design tokens
- Responsive design approach
- Accessibility-related implementation
- Form and input conventions
- Reusable layout patterns

### 5.17 Testing Architecture and Strategy

Document:

- Testing frameworks
- Unit tests
- Integration tests
- End-to-end tests
- Test organization
- Mocking mechanisms
- Test utilities
- Test execution commands
- Coverage configuration

Identify existing test coverage and gaps where evidence is available. Do not claim that functionality is tested merely because a testing framework is installed.

### 5.18 Build, Deployment and Release Process

Document:

- Build tools
- Build commands
- Build outputs
- Deployment-related scripts
- Docker configuration
- CI/CD workflows
- Infrastructure definitions
- Hosting configuration
- Release-related configuration
- Environment promotion mechanisms
- Rollback mechanisms, if documented

Distinguish between verified repository configuration and actual production deployment arrangements.

### 5.19 Coding Standards and Development Conventions

Identify conventions actually followed in the repository. Document:

- Naming conventions
- File naming
- Folder organization
- Code formatting
- Linting
- Component conventions
- Service conventions
- API implementation conventions
- Error handling conventions
- Validation conventions
- Reusability patterns
- Git-related configuration

Do not present recommended practices as existing practices.

### 5.20 Cross-Cutting Technical Concerns

Identify relevant application-wide concerns:

- Performance
- Caching
- Scalability
- Concurrency
- Background jobs
- Scheduling
- Real-time communication
- Internationalization
- Accessibility
- Shared validation
- Common logging
- Shared security mechanisms

Only document concerns that are applicable or identifiable.

### 5.21 Dependencies and Third-Party Integrations

Identify:

- Major application dependencies
- External services
- Third-party APIs
- SDKs
- Shared libraries
- Internal service dependencies
- Critical infrastructure dependencies

Explain the purpose of each significant integration. Identify the application areas that depend on these integrations. Generate a high-level integration diagram if appropriate.

### 5.22 Architectural Patterns and Technical Decisions

Identify patterns actually implemented, such as:

- MVC
- Layered architecture
- Repository pattern
- Service layer
- Dependency injection
- Factory pattern
- Observer pattern
- Middleware pattern
- Event-driven patterns
- Other identifiable patterns

For each relevant pattern, explain:

- What it is
- Where it is implemented
- Why it appears to be used
- Supporting source references

Document design rationale only when supported by comments, documentation, configuration or other evidence. Do not invent historical architectural decisions.

### 5.23 Developer Setup, Commands and Troubleshooting

Document how a developer can understand and run the application. Include:

- Prerequisites
- Required runtime versions
- Package manager
- Installation commands
- Configuration prerequisites
- Local startup commands
- Development commands
- Build commands
- Test commands
- Lint commands
- Formatting commands
- Database setup commands
- Migration commands
- Debugging instructions
- Common troubleshooting steps

Only include commands verified against repository scripts, configuration or existing documentation. Do not invent commands. Never execute destructive commands as part of this documentation exercise.

### 5.24 Application-Wide Dependency and Interaction Maps

Create a consolidated view of:

- Major application areas
- Shared components and services
- Frontend-to-backend dependencies
- Backend-to-database dependencies
- External service dependencies
- API interaction relationships
- Shared utilities
- Cross-cutting infrastructure

Generate appropriate Mermaid diagrams. The diagrams must be based on actual source code relationships rather than inferred module names alone.

## 6. Diagram Requirements

Use Mermaid for appropriate diagrams. Recommended diagrams:

1. High-level application architecture
2. Repository structure
3. Application initialization lifecycle
4. Frontend architecture
5. Backend request lifecycle
6. API communication flow
7. Data flow
8. Database ER diagram
9. Authentication flow
10. External integration architecture
11. Application-wide dependency map

Not every diagram must be generated if the repository does not provide sufficient evidence. Never create fictional architectural relationships merely to populate the document with diagrams. Each diagram should have an accompanying textual explanation.

## 7. Level of Detail

The documentation must be detailed enough that a developer unfamiliar with the repository can understand:

- What the application does
- How it is built
- Which technologies it uses
- How its architecture is organized
- How its major components interact
- Where important implementation logic resides
- How data moves through the system
- How the application is executed
- How it is tested and built
- What external dependencies exist
- Which areas need further investigation

Avoid generic textbook explanations. Prioritize actual implementation details and repository-specific findings.

## 8. Documentation Quality Requirements

Follow these standards:

- Use clear Markdown headings.
- Use tables where they improve readability.
- Use Mermaid diagrams where appropriate.
- Reference actual repository files.
- Avoid repetitive explanations.
- Explain technical terminology where useful for onboarding.
- Clearly separate verified facts from inferences.
- Do not include unsupported statements.
- Keep the document logically organized.
- Ensure that the document is understandable independently of the original Claude conversation.

## 9. Scope Boundaries

This exercise is limited to application-level documentation. Do not:

- Rewrite application code.
- Refactor application code.
- Fix bugs.
- Upgrade dependencies.
- Change configurations.
- Modify database schemas.
- Implement features.
- Generate detailed module-level functional specifications.
- Perform a full security penetration test.
- Perform load testing.
- Modify deployment infrastructure.

You may identify issues and recommend areas for further investigation, but do not implement changes.

## 10. Output and File Management

Generate: `./claude/skills/knowledge-skills/application-overview/application-overview.md`

- If the destination directory does not exist, create it.
- Do not overwrite unrelated existing files.
- If `application-overview.md` already exists, inspect it before updating it. Preserve valid existing findings and avoid unnecessary loss of information.
- Do not create multiple fragmented application overview documents unless explicitly requested.

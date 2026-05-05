<!--
Sync Impact Report:
- Version change: [UNVERSIONED] → 1.0.0
- Initial constitution ratification
- Principles defined:
  1. Three-Layer Architecture
  2. Spring Framework Standards
  3. Test-Driven Development
  4. Database Abstraction
  5. Web Standards & Accessibility
- Templates requiring updates:
  ✅ constitution.md (this file)
  ✅ plan-template.md (updated Constitution Check section, Technical Context, Source Code structure)
  ✅ spec-template.md (validated - compatible with constitution principles)
  ✅ tasks-template.md (validated - compatible with constitution principles)
- Follow-up TODOs: None
-->

# Spring Framework Petclinic Constitution

## Core Principles

### I. Three-Layer Architecture

All features MUST adhere to the established 3-layer architecture pattern:
- **Presentation Layer**: Spring MVC controllers, JSP views, web resources
- **Service Layer**: Business logic, transaction boundaries, caching
- **Repository Layer**: Data access via JPA, JDBC, or Spring Data JPA

**Rationale**: Maintains separation of concerns, testability, and alignment with the canonical Spring Petclinic architecture. Each layer has distinct responsibilities and dependencies flow downward only.

### II. Spring Framework Standards

All code MUST follow Spring Framework best practices and conventions:
- Use dependency injection via constructor injection (preferred) or field injection
- Leverage Spring's declarative transaction management (`@Transactional`)
- Apply appropriate Spring stereotypes (`@Controller`, `@Service`, `@Repository`)
- Follow Spring configuration patterns (XML or Java Config as per project branch)
- Utilize Spring Data abstractions where applicable

**Rationale**: Ensures consistency with Spring ecosystem patterns, improves maintainability, and leverages framework capabilities for cross-cutting concerns.

### III. Test-Driven Development (NON-NEGOTIABLE)

Testing is mandatory for all new features and bug fixes:
- **Unit tests** MUST cover service layer business logic (target: >80% coverage)
- **Integration tests** MUST verify repository layer data access
- **Web layer tests** MUST validate controller mappings and view rendering
- Tests MUST be written before or alongside implementation
- All tests MUST pass before code review

**Rationale**: The project maintains high quality standards with SonarCloud integration. TDD ensures regression prevention and facilitates refactoring.

### IV. Database Abstraction

Data access MUST support multiple database backends:
- Default implementation uses H2 in-memory database
- MUST support MySQL and PostgreSQL via Maven profiles
- Repository implementations MUST be profile-aware (JPA, JDBC, Spring Data JPA)
- Schema changes MUST be tested against all supported databases
- No database-specific SQL in default code paths

**Rationale**: Petclinic demonstrates Spring's database portability. Features must work across all supported persistence mechanisms.

### V. Web Standards & Accessibility

Web interface MUST follow established patterns:
- Use JSP with JSTL for view templates
- Apply Bootstrap 5.x for responsive design
- Maintain consistent navigation and layout via tag files
- Follow semantic HTML and WCAG accessibility guidelines
- JavaScript dependencies managed via WebJars
- CSS generated from SCSS sources

**Rationale**: Ensures consistent user experience, maintainability of frontend code, and accessibility compliance.

## Development Workflow

### Code Review Requirements

All changes MUST undergo code review:
- Pull requests require approval before merge
- Reviewers MUST verify compliance with all Core Principles
- CI/CD pipeline (GitHub Actions) MUST pass
- SonarCloud quality gates MUST pass (no new bugs, code smells, security issues)

### Testing Gates

Before merging:
- All unit tests MUST pass (`mvn test`)
- Integration tests MUST pass for all profiles (default, MySQL, PostgreSQL)
- Code coverage MUST not decrease
- No new SonarCloud violations

### Build & Deployment Standards

- Maven MUST be the build tool (version 3.8+)
- Java 17 MUST be the minimum JDK version
- WAR packaging MUST be maintained for servlet container deployment
- Docker images MUST be buildable via Jib plugin
- Application MUST run on Jetty 11+ or Tomcat 11+

## Quality Standards

### Performance Expectations

- Application startup MUST complete within 30 seconds
- Page load times MUST be under 2 seconds for typical operations
- Database queries MUST use appropriate caching (Caffeine)
- No N+1 query problems in repository layer

### Security Requirements

- All user inputs MUST be validated using Bean Validation (Hibernate Validator)
- SQL injection prevention via parameterized queries only
- CSRF protection enabled for state-changing operations
- Dependencies MUST be kept up-to-date for security patches

### Observability

- Structured logging via SLF4J/Logback
- Log levels appropriately set (ERROR for failures, INFO for business events, DEBUG for diagnostics)
- Exceptions MUST include meaningful context
- Performance metrics available via Spring actuators (if enabled)

## Governance

This constitution supersedes all other development practices and guidelines. All features, enhancements, and bug fixes MUST comply with the Core Principles defined herein.

### Amendment Process

Constitution amendments require:
1. Proposal with rationale and impact analysis
2. Review by project maintainers
3. Documentation of version change (semantic versioning)
4. Update of dependent templates and documentation
5. Communication to all contributors

### Compliance Review

- All pull requests MUST be verified against this constitution
- Violations MUST be justified with documented rationale in the PR description
- Repeated violations without justification will result in PR rejection
- Constitution compliance is checked during code review

### Versioning Policy

Constitution follows semantic versioning:
- **MAJOR**: Backward-incompatible principle changes or removals
- **MINOR**: New principles added or significant expansions
- **PATCH**: Clarifications, wording improvements, non-semantic changes

**Version**: 1.0.0 | **Ratified**: 2026-05-05 | **Last Amended**: 2026-05-05

# Implementation Plan: Active/Inactive Pet Status

**Branch**: `001-pet-status` | **Date**: 2026-05-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-pet-status/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Add active/inactive status management to Pet entities, enabling clinic staff to mark pets as inactive (soft delete) while preserving all historical data. Includes status filtering, audit trail, and automatic future appointment cancellation. Technical approach: extend existing Pet entity with status field, add status change tracking, modify controllers and views for status management, implement filtering across all database profiles.

## Technical Context

<!--
  ACTION REQUIRED: Fill in feature-specific details below. Most values are
  pre-populated for Spring Petclinic - update only if this feature requires
  different technology choices.
-->

**Language/Version**: Java 17  
**Framework**: Spring Framework 7.0.7  
**Primary Dependencies**: Spring MVC, Spring Data JPA, Hibernate 7.3.2, Bean Validation  
**Storage**: H2 (default), MySQL 8.x, PostgreSQL 9.6+ (via profiles)  
**Testing**: JUnit Jupiter 6.x, Mockito 5.x, Spring Test  
**Target Platform**: Servlet container (Jetty 11+, Tomcat 11+)  
**Project Type**: Web application (WAR packaging)  
**Architecture**: 3-layer (presentation → service → repository)  
**Performance Goals**: Status change operations <2s, pet list filtering <1s  
**Constraints**: Must support all 3 DB profiles (H2, MySQL, PostgreSQL), preserve all historical data, no hard deletes  
**Scale/Scope**: Affects 1 core entity (Pet), 2 controllers (Pet, Owner), 3 repository implementations, 4 JSP views

## Constitution Check (Post-Design)

*GATE: Re-evaluated after Phase 1 design completion.*

Verify compliance with Spring Framework Petclinic Constitution principles:

- **Three-Layer Architecture**: ✅ CONFIRMED - Design maintains strict presentation → service → repository separation with PetStatusController → ClinicService → PetRepository pattern
- **Spring Framework Standards**: ✅ CONFIRMED - Uses @Entity, @Enumerated, @Transactional annotations, follows dependency injection patterns, leverages Spring Data JPA abstractions
- **Test-Driven Development**: ✅ CONFIRMED - Comprehensive test strategy includes unit tests (PetStatusTests), service tests (ClinicServicePetStatusTests), repository tests across all profiles, and web layer tests
- **Database Abstraction**: ✅ CONFIRMED - Implementation works across H2/MySQL/PostgreSQL with profile-specific schema updates, no database-specific SQL in business logic
- **Web Standards**: ✅ CONFIRMED - JSP templates follow existing Bootstrap patterns, maintains semantic HTML structure, uses proper form controls and accessibility attributes

**Quality Gates**:
- Code coverage target: >80% for service layer ✅ PLANNED - Service tests cover all status change scenarios
- All tests must pass across all database profiles ✅ PLANNED - Repository implementations for JPA, JDBC, and Spring Data JPA
- SonarCloud quality gates must pass ✅ PLANNED - Code follows existing quality patterns
- No database-specific SQL in default paths ✅ CONFIRMED - Uses JPA/JDBC abstractions consistently

**Final Gate Status**: ✅ PASS - All constitution principles maintained, no violations identified

**Design Validation**: The detailed design in data-model.md, service contracts, and web contracts confirms full compliance with the Spring PetClinic constitution while adding robust pet status management capabilities.

## Project Structure

### Documentation (this feature)

```text
specs/001-pet-status/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Expand the structure below with specific paths for this feature.
  Follow the established Spring Petclinic 3-layer architecture.
-->

```text
src/main/java/org/springframework/samples/petclinic/
├── model/              # Domain entities (JPA/Hibernate)
├── repository/         # Data access layer
│   ├── jpa/           # JPA implementation
│   ├── jdbc/          # JDBC implementation
│   └── springdatajpa/ # Spring Data JPA implementation
├── service/           # Business logic and transactions
└── web/               # Spring MVC controllers

src/main/resources/
├── spring/            # Spring XML configuration
├── db/                # Database initialization scripts
└── messages/          # i18n message bundles

src/main/webapp/
├── WEB-INF/
│   ├── jsp/           # JSP view templates
│   └── tags/          # Custom JSP tags
└── resources/
    ├── css/           # Stylesheets (generated from SCSS)
    ├── images/        # Static images
    └── fonts/         # Web fonts

src/test/java/org/springframework/samples/petclinic/
├── model/             # Entity tests
├── repository/        # Repository integration tests
├── service/           # Service layer unit tests
└── web/               # Controller/web layer tests
```

**Structure Decision**: This feature affects the Pet entity (model layer), ClinicService (service layer), PetController and OwnerController (presentation layer), and all three repository implementations. Files to be modified:

**Model Layer**:
- `src/main/java/org/springframework/samples/petclinic/model/Pet.java` - Add status field and audit fields
- `src/main/java/org/springframework/samples/petclinic/model/PetStatus.java` - New enum for ACTIVE/INACTIVE

**Service Layer**:
- `src/main/java/org/springframework/samples/petclinic/service/ClinicService.java` - Add status change methods
- `src/main/java/org/springframework/samples/petclinic/service/ClinicServiceImpl.java` - Implement status logic

**Repository Layer**:
- `src/main/java/org/springframework/samples/petclinic/repository/PetRepository.java` - Add status filtering methods
- `src/main/java/org/springframework/samples/petclinic/repository/jpa/JpaPetRepositoryImpl.java` - JPA implementation
- `src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java` - JDBC implementation  
- `src/main/java/org/springframework/samples/petclinic/repository/springdatajpa/SpringDataPetRepository.java` - Spring Data JPA queries

**Presentation Layer**:
- `src/main/java/org/springframework/samples/petclinic/web/PetController.java` - Add status change endpoints
- `src/main/java/org/springframework/samples/petclinic/web/OwnerController.java` - Add status filtering to pet lists

**Views**:
- `src/main/webapp/WEB-INF/jsp/pets/petDetails.jsp` - Add status display and change controls
- `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp` - Add status filtering and display
- `src/main/webapp/WEB-INF/jsp/owners/findOwners.jsp` - Add status filter options
- `src/main/webapp/WEB-INF/jsp/owners/ownersList.jsp` - Display pet status in lists

**Database**:
- `src/main/resources/db/h2/schema.sql` - Add status column to pets table
- `src/main/resources/db/mysql/schema.sql` - MySQL schema update
- `src/main/resources/db/postgresql/schema.sql` - PostgreSQL schema update
- `src/main/resources/db/h2/data.sql` - Update sample data with status values

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |

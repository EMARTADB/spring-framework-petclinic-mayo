# Implementation Plan: Pet Gender/Sex Enum

**Branch**: `002-pet-gender` | **Date**: 2026-05-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-pet-gender/spec.md`

## Summary

Add an optional gender field to the Pet entity using a Java enum (MALE, FEMALE, UNKNOWN) stored as a string in the database. The pet registration and edit form gains a dropdown with Spanish labels (Macho, Hembra, Desconocido). The owner detail page displays the gender. No new endpoints or service logic required — gender is a simple data attribute with no business rules.

## Technical Context

**Language/Version**: Java 17  
**Framework**: Spring Framework 7.0.7  
**Primary Dependencies**: Spring MVC, Spring Data JPA, Hibernate 7.3.2, Bean Validation  
**Storage**: H2 (default), MySQL 8.x, PostgreSQL 9.6+, HSQLDB (via profiles)  
**Testing**: JUnit Jupiter 6.x, Mockito 5.x, Spring Test  
**Target Platform**: Servlet container (Jetty 11+, Tomcat 11+)  
**Project Type**: Web application (WAR packaging)  
**Architecture**: 3-layer (presentation → service → repository)  
**Performance Goals**: No specific performance impact — gender is a single optional column read/written with the existing pet record  
**Constraints**: Must support all 4 DB profiles (H2, MySQL, PostgreSQL, HSQLDB); field is optional (nullable); no data migration required for existing records  
**Scale/Scope**: Affects 1 entity (Pet), 1 JDBC repository implementation, 2 JSP views, 0 controllers (no new endpoints), 0 service methods

## Constitution Check (Post-Design)

*GATE: Re-evaluated after Phase 1 design completion.*

- **Three-Layer Architecture**: ✅ CONFIRMED — Gender is added at the model layer (`Gender.java`, `Pet.java`). No new service methods needed. No new controller endpoints. Views updated to display/capture the field. Strict layer separation maintained.
- **Spring Framework Standards**: ✅ CONFIRMED — Uses `@Enumerated(EnumType.STRING)` JPA annotation. `GenderFormatter` implements Spring's `Formatter<T>` interface and is registered as a `@Component`. Follows existing `PetTypeFormatter` pattern.
- **Test-Driven Development**: ✅ CONFIRMED — Unit tests for `Gender` enum and `Pet.gender` field in `PetTests.java`. Web layer tests for form binding in `PetControllerTests.java`. JDBC repository integration tests verify column mapping.
- **Database Abstraction**: ✅ CONFIRMED — `gender VARCHAR(10)` column added to all 4 schema files (H2, MySQL, PostgreSQL, HSQLDB). JPA/Spring Data JPA handle the column automatically. JDBC implementation updated to map the column explicitly.
- **Web Standards**: ✅ CONFIRMED — Dropdown uses standard Bootstrap form controls consistent with existing `createOrUpdatePetForm.jsp`. Owner detail display follows existing table structure in `ownerDetails.jsp`.

**Quality Gates**:
- Code coverage target: >80% for affected classes ✅ PLANNED
- All tests must pass across all database profiles ✅ PLANNED
- SonarCloud quality gates must pass ✅ PLANNED
- No database-specific SQL in default paths ✅ CONFIRMED — JPA handles column via `@Enumerated`; JDBC uses standard parameterized queries

**Final Gate Status**: ✅ PASS — All constitution principles maintained. Minimal footprint, no violations.

## Project Structure

### Documentation (this feature)

```text
specs/002-pet-gender/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── web-contracts.md # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code (repository root)

```text
src/main/java/org/springframework/samples/petclinic/
├── model/
│   ├── Gender.java          ← NEW: enum MALE/FEMALE/UNKNOWN
│   └── Pet.java             ← MODIFIED: add gender field
├── repository/
│   └── jdbc/
│       └── JdbcPetRepositoryImpl.java  ← MODIFIED: map gender column
└── web/
    └── GenderFormatter.java ← NEW: String ↔ Gender formatter

src/main/resources/db/
├── h2/schema.sql            ← MODIFIED: add gender VARCHAR(10)
├── mysql/schema.sql         ← MODIFIED: add gender VARCHAR(10)
├── postgresql/schema.sql    ← MODIFIED: add gender VARCHAR(10)
└── hsqldb/schema.sql        ← MODIFIED: add gender VARCHAR(10)

src/main/webapp/WEB-INF/jsp/
├── pets/createOrUpdatePetForm.jsp  ← MODIFIED: add gender dropdown
└── owners/ownerDetails.jsp         ← MODIFIED: display gender

src/test/java/org/springframework/samples/petclinic/
├── model/PetTests.java             ← MODIFIED: add gender tests
└── web/PetControllerTests.java     ← MODIFIED: add form binding tests
```

**Structure Decision**: This feature has minimal footprint. It touches only the model layer (new enum + field), the JDBC repository (column mapping), the web formatter, 4 schema files, and 2 JSP views. No service layer changes, no new controller endpoints, no new repository methods.

## Complexity Tracking

> No constitution violations — section not applicable.

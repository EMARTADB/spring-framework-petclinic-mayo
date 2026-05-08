# PR Description: Pet Gender/Sex Enum

**Title**: `feat: add pet gender field with enum, form dropdown, and owner detail display (#002)`

---

## Summary

This PR introduces an optional gender field to the Pet entity using a Java enum (`MALE`, `FEMALE`, `UNKNOWN`) stored as a string in the database. Clinic staff can now select a pet's gender from a dropdown with Spanish labels (Macho, Hembra, Desconocido) when registering or editing a pet, and the gender is displayed on the owner detail page. The field is purely informational and does not affect any business rules or existing functionality.

## What Changed

| Category | Files | Notes |
|----------|-------|-------|
| Source | 9 files | Model, JDBC repository, formatter, 4 DB schemas, 2 JSP views |
| Tests | 4 files | Unit tests (PetTests, PetControllerTests) + 4 Playwright spec files |
| Config | 4 files | SQL data files updated with gender column values |
| Docs | 7 files | Spec artifacts (spec.md, plan.md, tasks.md, data-model.md, etc.) |

## Spec Requirements

- [x] **FR-001**: System MUST provide a gender field on the pet registration and edit form → `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp`
- [x] **FR-002**: System MUST present gender options as a dropdown with Spanish labels: Macho, Hembra, Desconocido → `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp`, `src/main/java/.../web/GenderFormatter.java`
- [x] **FR-003**: System MUST allow the gender field to be left empty (optional) → `src/main/java/.../model/Gender.java`, `src/main/java/.../web/GenderFormatter.java`
- [x] **FR-004**: System MUST persist the selected gender value as part of the pet's record → `src/main/java/.../repository/jdbc/JdbcPetRepositoryImpl.java`, `src/main/java/.../repository/jdbc/JdbcPetRowMapper.java`
- [x] **FR-005**: System MUST display the pet's gender in Spanish on the owner detail page → `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`
- [x] **FR-006**: System MUST display a blank or neutral value when a pet has no gender recorded → `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`
- [x] **FR-007**: System MUST support three gender values: MALE, FEMALE, UNKNOWN → `src/main/java/.../model/Gender.java`
- [x] **FR-008**: System MUST store gender values as strings (not numeric codes) in the data store → `src/main/resources/db/h2/schema.sql`, `src/main/resources/db/mysql/schema.sql`, `src/main/resources/db/postgresql/schema.sql`, `src/main/resources/db/hsqldb/schema.sql`

## Implementation Approach

The feature follows the existing `PetTypeFormatter` pattern. A new `Gender` enum provides `MALE`, `FEMALE`, `UNKNOWN` values with a `getDisplayName()` method returning Spanish labels. A `GenderFormatter` (Spring `Formatter<Gender>`) handles bidirectional conversion between form strings and enum values, including null/empty handling. The JDBC repository was updated to include the `gender` column in SELECT/INSERT/UPDATE queries. All four database schemas received a `gender VARCHAR(10)` nullable column — no data migration required for existing records. JSP views use standard Spring form binding for the dropdown and `<c:choose>` logic for display.

**Key decisions**:
- `@Enumerated(EnumType.STRING)` for JPA; explicit column mapping for JDBC
- Spanish labels hardcoded in JSP (no i18n keys) per spec requirement
- Null/empty gender is valid — no `@NotNull` constraint added
- No new controller endpoints or service methods needed

## Task Completion

- **Phase 1 — Setup (Shared Infrastructure)**: 8/8 tasks ✅
- **Phase 3 — User Story 1 (Register Pet with Gender)**: 1/1 tasks ✅
- **Phase 4 — User Story 2 (View Gender in Owner Detail)**: 1/1 tasks ✅
- **Phase 5 — User Story 3 (Edit Existing Pet Gender)**: 1/1 tasks ✅
- **Phase 6 — E2E Tests (Playwright)**: 16/16 tasks ✅
- **Phase 7 — Polish & Cross-Cutting Concerns**: 7/7 tasks ✅
- **Total**: 34/34 (100%)

## Test Plan

**Unit / Web-layer tests (JUnit)**:
- `src/test/java/.../model/PetTests.java` — Gender enum values, `getDisplayName()`, `Pet.getGender()`/`Pet.setGender()` including null case
- `src/test/java/.../web/PetControllerTests.java` — Gender form binding for MALE, FEMALE, UNKNOWN, and empty→null

**End-to-end tests (Playwright)**:
- `tests/pet-gender/register-pet-with-gender.spec.ts` — Register new pet with Macho/Hembra/Desconocido/empty; verify saved value
- `tests/pet-gender/gender-shown-in-owner-detail.spec.ts` — Owner detail shows correct Spanish label for MALE/FEMALE/UNKNOWN/null
- `tests/pet-gender/edit-pet-gender.spec.ts` — Edit existing pet gender (set, change, clear)
- `tests/pet-gender/gender-dropdown-options.spec.ts` — Dropdown always shows all 4 options (blank + 3 values) on new and edit forms

## Spec Artifacts

- [`spec.md`](../spec.md)
- [`plan.md`](../plan.md)
- [`tasks.md`](../tasks.md)
- [`data-model.md`](../data-model.md)
- [`contracts/web-contracts.md`](../contracts/web-contracts.md)
- [`quickstart.md`](../quickstart.md)

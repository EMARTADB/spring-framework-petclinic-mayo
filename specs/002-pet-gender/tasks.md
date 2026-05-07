# Tasks: Pet Gender/Sex Enum

**Input**: Design documents from `/specs/002-pet-gender/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/web-contracts.md ✅, quickstart.md ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths are included in all task descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Foundational model and schema changes that all user stories depend on

- [x] T001 Create `Gender` enum with MALE, FEMALE, UNKNOWN values and `getDisplayName()` method returning Spanish labels in `src/main/java/org/springframework/samples/petclinic/model/Gender.java`
- [x] T002 Add `gender` field with `@Enumerated(EnumType.STRING)` and `@Column(name = "gender", length = 10)` plus getter/setter to `src/main/java/org/springframework/samples/petclinic/model/Pet.java`
- [x] T003 [P] Add `gender VARCHAR(10)` column to `pets` table in `src/main/resources/db/h2/schema.sql`
- [x] T004 [P] Add `gender VARCHAR(10)` column to `pets` table in `src/main/resources/db/mysql/schema.sql`
- [x] T005 [P] Add `gender VARCHAR(10)` column to `pets` table in `src/main/resources/db/postgresql/schema.sql`
- [x] T006 [P] Add `gender VARCHAR(10)` column to `pets` table in `src/main/resources/db/hsqldb/schema.sql`
- [x] T007 Create `GenderFormatter` implementing `Formatter<Gender>` with null/empty handling in `src/main/java/org/springframework/samples/petclinic/web/GenderFormatter.java`
- [x] T008 Update `JdbcPetRepositoryImpl` to include `gender` column in SELECT/INSERT/UPDATE SQL and map it in the RowMapper in `src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java`

**Checkpoint**: Model, schema, formatter, and JDBC mapping are complete — user story implementation can now begin

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No additional foundational infrastructure is required beyond Phase 1 for this feature. Gender is a simple optional data attribute with no service layer changes and no new endpoints. Phase 1 IS the foundation.

**⚠️ CRITICAL**: Phase 1 must be complete before any user story work begins.

---

## Phase 3: User Story 1 — Register Pet with Gender (Priority: P1) 🎯 MVP

**Goal**: Staff can select a gender from a dropdown (Macho, Hembra, Desconocido) when creating or editing a pet, and the value is persisted correctly.

**Independent Test**: Create a new pet at `/owners/1/pets/new`, select "Hembra", submit, then navigate to `/owners/1` and verify the pet record was saved with gender FEMALE.

### Implementation for User Story 1

- [x] T009 [US1] Add gender `<select>` dropdown with options (blank, Macho, Hembra, Desconocido) and Spring form binding to `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp`

**Checkpoint**: User Story 1 is fully functional — staff can register and edit a pet's gender via the form

---

## Phase 4: User Story 2 — View Pet Gender in Owner Detail (Priority: P2)

**Goal**: Staff can see a pet's gender (in Spanish) on the owner detail page. Pets with no gender show a blank value.

**Independent Test**: Navigate to `/owners/1` and verify the gender column is visible for each pet, showing the correct Spanish label or blank.

### Implementation for User Story 2

- [x] T010 [US2] Add gender display column to the pet table using `<c:choose>` logic (MALE→Macho, FEMALE→Hembra, UNKNOWN→Desconocido, null→blank) in `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`

**Checkpoint**: User Stories 1 AND 2 are both functional — gender is captured on the form and displayed on the owner detail page

---

## Phase 5: User Story 3 — Edit Existing Pet Gender (Priority: P3)

**Goal**: Staff can update the gender of an existing pet, including clearing it. The same form used for creation handles editing.

**Independent Test**: Edit an existing pet at `/owners/1/pets/1/edit`, change the gender, save, and verify the updated value is shown on the owner detail page.

### Implementation for User Story 3

> **Note**: User Story 3 (edit) is served by the same `createOrUpdatePetForm.jsp` modified in T009. If T009 correctly pre-selects the current gender value using Spring's `<form:select>` or equivalent binding, US3 is automatically satisfied. Verify the dropdown pre-selects the existing gender value on edit.

- [x] T011 [US3] Verify gender dropdown pre-selects the current pet gender value on the edit form in `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp` — add `selected` attribute logic if not already handled by Spring form binding

**Checkpoint**: All three user stories are independently functional

---

## Phase 6: E2E Tests (Playwright)

**Purpose**: End-to-end browser tests covering all acceptance scenarios from spec.md. Requires the app running at `http://localhost:8080`.

### Page Objects & Helpers

- [x] T012 [P] Add `PetFormPage` page object with `goto(ownerId)`, `selectGender(value)`, `fillRequiredFields(name, birthDate, type)`, `submit()` methods to `tests/helpers/pages.ts`
- [x] T013 [P] Add `getPetGender(petName)` method to existing `OwnerDetailsPage` in `tests/helpers/pages.ts` — reads the gender cell from the pet row in the owner detail table

### E2E Tests — User Story 1: Register Pet with Gender

- [x] T014 [P] [US1] Create Playwright spec: register new pet selecting "Macho" → verify saved as MALE in `tests/pet-gender/register-pet-with-gender.spec.ts`
- [x] T015 [P] [US1] Create Playwright spec: register new pet selecting "Hembra" → verify saved as FEMALE in `tests/pet-gender/register-pet-with-gender.spec.ts`
- [x] T016 [P] [US1] Create Playwright spec: register new pet selecting "Desconocido" → verify saved as UNKNOWN in `tests/pet-gender/register-pet-with-gender.spec.ts`
- [x] T017 [P] [US1] Create Playwright spec: register new pet leaving gender empty → verify saved without error and gender is blank in `tests/pet-gender/register-pet-with-gender.spec.ts`

### E2E Tests — User Story 2: View Pet Gender in Owner Detail

- [x] T018 [P] [US2] Create Playwright spec: pet with MALE gender → owner detail shows "Macho" in `tests/pet-gender/gender-shown-in-owner-detail.spec.ts`
- [x] T019 [P] [US2] Create Playwright spec: pet with FEMALE gender → owner detail shows "Hembra" in `tests/pet-gender/gender-shown-in-owner-detail.spec.ts`
- [x] T020 [P] [US2] Create Playwright spec: pet with UNKNOWN gender → owner detail shows "Desconocido" in `tests/pet-gender/gender-shown-in-owner-detail.spec.ts`
- [x] T021 [P] [US2] Create Playwright spec: pet with no gender → owner detail shows blank in `tests/pet-gender/gender-shown-in-owner-detail.spec.ts`

### E2E Tests — User Story 3: Edit Existing Pet Gender

- [x] T022 [P] [US3] Create Playwright spec: edit pet with no gender → select "Hembra" → verify updated to FEMALE in `tests/pet-gender/edit-pet-gender.spec.ts`
- [x] T023 [P] [US3] Create Playwright spec: edit pet with MALE gender → change to "Desconocido" → verify updated to UNKNOWN in `tests/pet-gender/edit-pet-gender.spec.ts`
- [x] T024 [P] [US3] Create Playwright spec: edit pet with FEMALE gender → clear gender → verify saved without gender value in `tests/pet-gender/edit-pet-gender.spec.ts`

### E2E Tests — Edge Cases

- [x] T025 [P] Create Playwright spec: gender dropdown always shows all 4 options (blank, Macho, Hembra, Desconocido) on both new and edit forms in `tests/pet-gender/gender-dropdown-options.spec.ts`
- [x] T026 [P] Create Playwright spec: existing pet created before feature has blank gender on owner detail page in `tests/pet-gender/gender-shown-in-owner-detail.spec.ts`

### Run E2E Tests

- [x] T027 Run Playwright E2E suite (app must be running): `npx playwright test tests/pet-gender/`

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Unit/web-layer tests, multi-DB validation, and final quality checks

- [x] T028 [P] Add unit tests for `Gender` enum values and `getDisplayName()` method in `src/test/java/org/springframework/samples/petclinic/model/PetTests.java`
- [x] T029 [P] Add unit tests for `Pet.getGender()` / `Pet.setGender()` including null case in `src/test/java/org/springframework/samples/petclinic/model/PetTests.java`
- [x] T030 [P] Add web layer tests for gender form binding (MALE, FEMALE, UNKNOWN, empty→null) in `src/test/java/org/springframework/samples/petclinic/web/PetControllerTests.java`
- [x] T031 Run full test suite with default H2 profile: `./mvnw test`
- [x] T032 [P] Run test suite with MySQL profile: `./mvnw test -P MySQL`
- [x] T033 [P] Run test suite with PostgreSQL profile: `./mvnw test -P PostgreSQL`
- [x] T034 Perform manual quickstart validation per `specs/002-pet-gender/quickstart.md` — start app, verify dropdown, select Hembra, verify display on owner detail page

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 3 (US1)**: Depends on T001–T008 (all of Phase 1)
- **Phase 4 (US2)**: Depends on T001–T006 (model + schema); independent of T009
- **Phase 5 (US3)**: Depends on T009 (US1 form) — edit reuses the same form
- **Phase 6 (E2E Tests)**: Depends on all implementation phases (T009, T010, T011) + app running
- **Phase 7 (Polish)**: Depends on all implementation phases complete

### User Story Dependencies

- **US1 (P1)**: Requires Phase 1 complete (model, schema, formatter, JDBC)
- **US2 (P2)**: Requires Phase 1 complete (model + schema); independent of US1
- **US3 (P3)**: Requires T009 (US1 form) — edit is the same form as create

### Parallel Opportunities

- T003, T004, T005, T006 — all 4 schema files can be edited in parallel
- T009 (US1 form) and T010 (US2 owner detail) can be worked in parallel after Phase 1
- T012, T013 — Playwright page object tasks can be written in parallel
- T014–T026 — all Playwright spec tasks operate on separate files and can be written in parallel
- T028, T029, T030 — unit/web-layer test tasks can be written in parallel
- T032, T033 — MySQL and PostgreSQL test runs can execute in parallel

---

## Parallel Example: Phase 1 Schema Tasks

```bash
# All 4 schema files can be updated simultaneously:
Task: "Add gender VARCHAR(10) to src/main/resources/db/h2/schema.sql"
Task: "Add gender VARCHAR(10) to src/main/resources/db/mysql/schema.sql"
Task: "Add gender VARCHAR(10) to src/main/resources/db/postgresql/schema.sql"
Task: "Add gender VARCHAR(10) to src/main/resources/db/hsqldb/schema.sql"
```

## Parallel Example: User Story Views (after Phase 1)

```bash
# US1 form and US2 owner detail view can be updated simultaneously:
Task: "T009 [US1] Add gender dropdown to createOrUpdatePetForm.jsp"
Task: "T010 [US2] Add gender display to ownerDetails.jsp"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T008)
2. Complete Phase 3: User Story 1 (T009)
3. **STOP and VALIDATE**: Register a pet with gender, verify it saves correctly
4. Deploy/demo if ready

### Incremental Delivery

1. Phase 1 complete → Foundation ready (model, schema, formatter, JDBC)
2. T009 (US1) → Staff can capture gender on the form → **MVP**
3. T010 (US2) → Staff can see gender on owner detail page → **Full feature**
4. T011 (US3) → Verify edit pre-selection → **Complete**
5. Phase 6 → E2E tests pass (Playwright) → **Validated**
6. Phase 7 → Unit/web-layer tests pass across all DB profiles → **Production ready**

### Parallel Team Strategy

With two developers after Phase 1:
- Developer A: T009 (US1 — pet form dropdown)
- Developer B: T010 (US2 — owner detail display)

---

## Notes

- [P] tasks operate on different files — no merge conflicts
- [Story] labels map each task to its user story for traceability
- US3 (edit) reuses the US1 form — no separate view file needed
- Gender is optional: no `@NotNull`, no validation error on empty submission
- Spanish labels are hardcoded in JSP per research Decision 4 — no i18n keys needed
- All 4 DB profiles must pass tests (H2, MySQL, PostgreSQL, HSQLDB)
- Existing pet records with NULL gender are valid — no data migration required

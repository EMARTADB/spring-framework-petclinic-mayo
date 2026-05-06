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

- [ ] T001 Create `Gender` enum with MALE, FEMALE, UNKNOWN values and `getDisplayName()` method returning Spanish labels in `src/main/java/org/springframework/samples/petclinic/model/Gender.java`
- [ ] T002 Add `gender` field with `@Enumerated(EnumType.STRING)` and `@Column(name = "gender", length = 10)` plus getter/setter to `src/main/java/org/springframework/samples/petclinic/model/Pet.java`
- [ ] T003 [P] Add `gender VARCHAR(10)` column to `pets` table in `src/main/resources/db/h2/schema.sql`
- [ ] T004 [P] Add `gender VARCHAR(10)` column to `pets` table in `src/main/resources/db/mysql/schema.sql`
- [ ] T005 [P] Add `gender VARCHAR(10)` column to `pets` table in `src/main/resources/db/postgresql/schema.sql`
- [ ] T006 [P] Add `gender VARCHAR(10)` column to `pets` table in `src/main/resources/db/hsqldb/schema.sql`
- [ ] T007 Create `GenderFormatter` implementing `Formatter<Gender>` with null/empty handling in `src/main/java/org/springframework/samples/petclinic/web/GenderFormatter.java`
- [ ] T008 Update `JdbcPetRepositoryImpl` to include `gender` column in SELECT/INSERT/UPDATE SQL and map it in the RowMapper in `src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java`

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

- [ ] T009 [US1] Add gender `<select>` dropdown with options (blank, Macho, Hembra, Desconocido) and Spring form binding to `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp`

**Checkpoint**: User Story 1 is fully functional — staff can register and edit a pet's gender via the form

---

## Phase 4: User Story 2 — View Pet Gender in Owner Detail (Priority: P2)

**Goal**: Staff can see a pet's gender (in Spanish) on the owner detail page. Pets with no gender show a blank value.

**Independent Test**: Navigate to `/owners/1` and verify the gender column is visible for each pet, showing the correct Spanish label or blank.

### Implementation for User Story 2

- [ ] T010 [US2] Add gender display column to the pet table using `<c:choose>` logic (MALE→Macho, FEMALE→Hembra, UNKNOWN→Desconocido, null→blank) in `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`

**Checkpoint**: User Stories 1 AND 2 are both functional — gender is captured on the form and displayed on the owner detail page

---

## Phase 5: User Story 3 — Edit Existing Pet Gender (Priority: P3)

**Goal**: Staff can update the gender of an existing pet, including clearing it. The same form used for creation handles editing.

**Independent Test**: Edit an existing pet at `/owners/1/pets/1/edit`, change the gender, save, and verify the updated value is shown on the owner detail page.

### Implementation for User Story 3

> **Note**: User Story 3 (edit) is served by the same `createOrUpdatePetForm.jsp` modified in T009. If T009 correctly pre-selects the current gender value using Spring's `<form:select>` or equivalent binding, US3 is automatically satisfied. Verify the dropdown pre-selects the existing gender value on edit.

- [ ] T011 [US3] Verify gender dropdown pre-selects the current pet gender value on the edit form in `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp` — add `selected` attribute logic if not already handled by Spring form binding

**Checkpoint**: All three user stories are independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Tests, validation, and quality checks across all stories

- [ ] T012 [P] Add unit tests for `Gender` enum values and `getDisplayName()` method in `src/test/java/org/springframework/samples/petclinic/model/PetTests.java`
- [ ] T013 [P] Add unit tests for `Pet.getGender()` / `Pet.setGender()` including null case in `src/test/java/org/springframework/samples/petclinic/model/PetTests.java`
- [ ] T014 [P] Add web layer tests for gender form binding (MALE, FEMALE, UNKNOWN, empty→null) in `src/test/java/org/springframework/samples/petclinic/web/PetControllerTests.java`
- [ ] T015 Run full test suite with default H2 profile: `./mvnw test`
- [ ] T016 [P] Run test suite with MySQL profile: `./mvnw test -P MySQL`
- [ ] T017 [P] Run test suite with PostgreSQL profile: `./mvnw test -P PostgreSQL`
- [ ] T018 Perform manual quickstart validation per `specs/002-pet-gender/quickstart.md` — start app, verify dropdown, select Hembra, verify display on owner detail page

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 3 (US1)**: Depends on T001, T002, T003–T006, T007, T008 (all of Phase 1)
- **Phase 4 (US2)**: Depends on T001, T002, T003–T006 (model + schema); independent of T009
- **Phase 5 (US3)**: Depends on T009 (US1 form) — edit reuses the same form
- **Phase 6 (Polish)**: Depends on all implementation phases complete

### User Story Dependencies

- **US1 (P1)**: Requires Phase 1 complete (model, schema, formatter, JDBC)
- **US2 (P2)**: Requires Phase 1 complete (model + schema); independent of US1
- **US3 (P3)**: Requires T009 (US1 form) — edit is the same form as create

### Parallel Opportunities

- T003, T004, T005, T006 — all 4 schema files can be edited in parallel
- T009 (US1 form) and T010 (US2 owner detail) can be worked in parallel after Phase 1
- T012, T013, T014 — test tasks can be written in parallel
- T016, T017 — MySQL and PostgreSQL test runs can execute in parallel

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
5. Phase 6 → Tests pass across all DB profiles → **Production ready**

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

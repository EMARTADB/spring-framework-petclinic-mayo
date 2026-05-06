# Tasks: Active/Inactive Pet Status

**Input**: Design documents from `/specs/001-pet-status/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL - not explicitly requested in the feature specification, so not included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Spring PetClinic**: `src/main/java/`, `src/main/resources/`, `src/main/webapp/`, `src/test/java/`
- Paths follow Spring PetClinic 3-layer architecture (model → service → web)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Database schema updates and basic structure for pet status management

- [ ] T001 Update H2 database schema in src/main/resources/db/h2/schema.sql
- [ ] T002 [P] Update MySQL database schema in src/main/resources/db/mysql/schema.sql
- [ ] T003 [P] Update PostgreSQL database schema in src/main/resources/db/postgresql/schema.sql
- [ ] T004 Update sample data in src/main/resources/db/h2/data.sql

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core model entities and enums that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create PetStatus enum in src/main/java/org/springframework/samples/petclinic/model/PetStatus.java
- [ ] T006 Extend Pet entity with status fields in src/main/java/org/springframework/samples/petclinic/model/Pet.java
- [ ] T007 Extend Visit entity with cancellation fields in src/main/java/org/springframework/samples/petclinic/model/Visit.java

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Mark Pet as Inactive (Priority: P1) 🎯 MVP

**Goal**: Allow clinic staff to mark pets as inactive (soft delete) while preserving historical data and automatically cancelling future appointments

**Independent Test**: Mark an existing pet as inactive and verify it no longer appears in active pets list while remaining accessible in the system

### Implementation for User Story 1

- [ ] T008 [P] [US1] Add status-based query methods to PetRepository interface in src/main/java/org/springframework/samples/petclinic/repository/PetRepository.java
- [ ] T009 [P] [US1] Implement status queries in JPA repository in src/main/java/org/springframework/samples/petclinic/repository/jpa/JpaPetRepositoryImpl.java
- [ ] T010 [P] [US1] Implement status queries in JDBC repository in src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java
- [ ] T011 [P] [US1] Implement status queries in Spring Data JPA repository in src/main/java/org/springframework/samples/petclinic/repository/springdatajpa/SpringDataPetRepository.java
- [ ] T012 [US1] Add pet status change methods to ClinicService interface in src/main/java/org/springframework/samples/petclinic/service/ClinicService.java
- [ ] T013 [US1] Implement pet deactivation logic with visit cancellation in src/main/java/org/springframework/samples/petclinic/service/ClinicServiceImpl.java
- [ ] T014 [US1] Add deactivate pet endpoint to PetController in src/main/java/org/springframework/samples/petclinic/web/PetController.java
- [ ] T015 [US1] Update owner details view with deactivate button in src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp
- [ ] T016 [US1] Add deactivation modal dialog in src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp

**Checkpoint**: At this point, User Story 1 should be fully functional - pets can be marked inactive and future visits are cancelled

---

## Phase 4: User Story 2 - Reactivate Pet (Priority: P2)

**Goal**: Allow clinic staff to reactivate previously inactive pets when they return as patients

**Independent Test**: Reactivate an inactive pet and verify it appears in the active pets list again with all historical data intact

### Implementation for User Story 2

- [ ] T017 [US2] Add pet activation logic to ClinicServiceImpl in src/main/java/org/springframework/samples/petclinic/service/ClinicServiceImpl.java
- [ ] T018 [US2] Add activate pet endpoint to PetController in src/main/java/org/springframework/samples/petclinic/web/PetController.java
- [ ] T019 [US2] Add activate button to owner details view in src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp
- [ ] T020 [US2] Add activation modal dialog in src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - pets can be deactivated and reactivated

---

## Phase 5: User Story 3 - Filter Pets by Status (Priority: P3)

**Goal**: Allow clinic staff to view and filter pets based on their active/inactive status for different workflows

**Independent Test**: Apply status filters and verify the correct subset of pets is displayed (active only, inactive only, all)

### Implementation for User Story 3

- [ ] T021 [P] [US3] Add status filtering to OwnerController showOwner method in src/main/java/org/springframework/samples/petclinic/web/OwnerController.java
- [ ] T022 [P] [US3] Add owner-specific pet status queries to ClinicServiceImpl in src/main/java/org/springframework/samples/petclinic/service/ClinicServiceImpl.java
- [ ] T023 [US3] Add status filter dropdown to owner details view in src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp
- [ ] T024 [US3] Update pet list table to show status badges in src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp
- [ ] T025 [US3] Add status filtering to owner search views in src/main/webapp/WEB-INF/jsp/owners/findOwners.jsp
- [ ] T026 [US3] Update owner search results to display pet status in src/main/webapp/WEB-INF/jsp/owners/ownersList.jsp

**Checkpoint**: All user stories should now be independently functional - complete pet status management with filtering

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and ensure robustness

- [ ] T027 [P] Add business rule validation for status changes in src/main/java/org/springframework/samples/petclinic/service/ClinicServiceImpl.java
- [ ] T028 [P] Add error handling for duplicate status changes in src/main/java/org/springframework/samples/petclinic/web/PetController.java
- [ ] T029 [P] Update JDBC repository row mapper for status field in src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java
- [ ] T030 [P] Add status change audit trail logging in src/main/java/org/springframework/samples/petclinic/service/ClinicServiceImpl.java
- [ ] T031 Add CSS styling for status badges in src/main/webapp/resources/css/petclinic.css
- [ ] T032 Add JavaScript for modal interactions in src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp
- [ ] T033 Run quickstart.md validation across all database profiles

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Builds on US1 deactivation but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Uses status queries from US1 but independently testable

### Within Each User Story

- Repository implementations before service layer
- Service layer before controller layer
- Controller before view updates
- Core functionality before UI enhancements

### Parallel Opportunities

- All Setup tasks (T001-T004) can run in parallel - different database schema files
- All Foundational tasks (T005-T007) can run in parallel - different model files
- Repository implementations within each story can run in parallel (JPA, JDBC, Spring Data JPA)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Polish tasks can run in parallel - different files and concerns

---

## Parallel Example: User Story 1

```bash
# Launch all repository implementations for User Story 1 together:
Task: "Implement status queries in JPA repository in src/main/java/org/springframework/samples/petclinic/repository/jpa/JpaPetRepositoryImpl.java"
Task: "Implement status queries in JDBC repository in src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java"
Task: "Implement status queries in Spring Data JPA repository in src/main/java/org/springframework/samples/petclinic/repository/springdatajpa/SpringDataPetRepository.java"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (database schemas)
2. Complete Phase 2: Foundational (model entities) - CRITICAL
3. Complete Phase 3: User Story 1 (pet deactivation)
4. **STOP and VALIDATE**: Test pet deactivation independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (pet deactivation)
   - Developer B: User Story 2 (pet reactivation)
   - Developer C: User Story 3 (status filtering)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- All tasks follow Spring PetClinic 3-layer architecture
- Database schema changes support all three profiles (H2, MySQL, PostgreSQL)
- Status changes preserve audit trail and automatically handle visit cancellation
- Implementation maintains backward compatibility with existing PetClinic functionality
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
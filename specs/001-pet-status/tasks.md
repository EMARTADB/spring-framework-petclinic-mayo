# Tasks: Active/Inactive Pet Status

**Feature**: 001-pet-status  
**Branch**: `001-pet-status`  
**Created**: 2026-05-06  
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Status

> **Current**: In Progress — Implementation pending

## Task List

### Phase 1: Model Layer

- [ ] **TASK-001**: Create `PetStatus.java` enum with `ACTIVE` and `INACTIVE` values
  - File: `src/main/java/org/springframework/samples/petclinic/model/PetStatus.java`
  - Status: pending

- [ ] **TASK-002**: Extend `Pet.java` with `status`, `statusChangedDate`, `statusChangedBy` fields
  - File: `src/main/java/org/springframework/samples/petclinic/model/Pet.java`
  - Status: pending

- [ ] **TASK-003**: Extend `Visit.java` with `cancelled`, `cancellationReason`, `cancelledDate`, `cancelledBy` fields
  - File: `src/main/java/org/springframework/samples/petclinic/model/Visit.java`
  - Status: pending

### Phase 2: Database Layer

- [ ] **TASK-004**: Update H2 schema to add `status` column to `pets` table
  - File: `src/main/resources/db/h2/schema.sql`
  - Status: pending

- [ ] **TASK-005**: Update H2 seed data to set `status = 'ACTIVE'` for all existing pets
  - File: `src/main/resources/db/h2/data.sql`
  - Status: pending

- [ ] **TASK-006**: Update MySQL schema to add `status` column to `pets` table
  - File: `src/main/resources/db/mysql/schema.sql`
  - Status: pending

- [ ] **TASK-007**: Update PostgreSQL schema to add `status` column to `pets` table
  - File: `src/main/resources/db/postgresql/schema.sql`
  - Status: pending

### Phase 3: Repository Layer

- [ ] **TASK-008**: Add `findByStatus`, `findByOwnerIdAndStatus` methods to `PetRepository.java`
  - File: `src/main/java/org/springframework/samples/petclinic/repository/PetRepository.java`
  - Status: pending

- [ ] **TASK-009**: Implement status filtering in `JpaPetRepositoryImpl.java`
  - File: `src/main/java/org/springframework/samples/petclinic/repository/jpa/JpaPetRepositoryImpl.java`
  - Status: pending

- [ ] **TASK-010**: Implement status filtering in `JdbcPetRepositoryImpl.java`
  - File: `src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java`
  - Status: pending

- [ ] **TASK-011**: Add status filtering queries to `SpringDataPetRepository.java`
  - File: `src/main/java/org/springframework/samples/petclinic/repository/springdatajpa/SpringDataPetRepository.java`
  - Status: pending

### Phase 4: Service Layer

- [ ] **TASK-012**: Add `changePetStatus`, `deactivatePet`, `activatePet` methods to `ClinicService.java`
  - File: `src/main/java/org/springframework/samples/petclinic/service/ClinicService.java`
  - Status: pending

- [ ] **TASK-013**: Implement status change logic in `ClinicServiceImpl.java` (including auto-cancel future visits)
  - File: `src/main/java/org/springframework/samples/petclinic/service/ClinicServiceImpl.java`
  - Status: pending

### Phase 5: Presentation Layer

- [ ] **TASK-014**: Add `/activate` and `/deactivate` endpoints to `PetController.java`
  - File: `src/main/java/org/springframework/samples/petclinic/web/PetController.java`
  - Status: pending

- [ ] **TASK-015**: Add status filter parameter to `OwnerController.java` `showOwner` method
  - File: `src/main/java/org/springframework/samples/petclinic/web/OwnerController.java`
  - Status: pending

### Phase 6: Views

- [ ] **TASK-016**: Create `petDetails.jsp` with status display and activate/deactivate buttons
  - File: `src/main/webapp/WEB-INF/jsp/pets/petDetails.jsp`
  - Status: pending

- [ ] **TASK-017**: Update `ownerDetails.jsp` to show pet status and filter controls
  - File: `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`
  - Status: pending

- [ ] **TASK-018**: Update `findOwners.jsp` to add status filter option
  - File: `src/main/webapp/WEB-INF/jsp/owners/findOwners.jsp`
  - Status: pending

- [ ] **TASK-019**: Update `ownersList.jsp` to display pet status in list
  - File: `src/main/webapp/WEB-INF/jsp/owners/ownersList.jsp`
  - Status: pending

- [ ] **TASK-020**: Add CSS styles for active/inactive status badges
  - File: `src/main/webapp/resources/css/petclinic.css`
  - Status: pending

### Phase 7: Tests

- [ ] **TASK-021**: Create E2E Playwright tests for pet status feature
  - Files: `tests/pet-status/*.spec.ts`
  - Status: **completed** ✅

## Implemented Files

> Files that have been created or modified as part of this feature.

### Completed
- `tests/pet-status/mark-active-pet-as-inactive.spec.ts` — E2E tests for US-001
- `tests/pet-status/reactivate-inactive-pet.spec.ts` — E2E tests for US-002
- `tests/pet-status/status-shown-in-owner-detail.spec.ts` — E2E tests for US-003
- `tests/pet-status/new-pet-defaults-to-active.spec.ts` — E2E edge case tests
- `tests/helpers/pages.ts` — Page Object Model helpers
- `playwright.config.ts` — Playwright configuration
- `package.json` — npm dependencies

### Pending Implementation
- All Java source files (TASK-001 through TASK-020)

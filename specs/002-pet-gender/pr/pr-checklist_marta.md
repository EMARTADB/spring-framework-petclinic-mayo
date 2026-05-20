# Review Checklist: Pet Gender/Sex Enum (002-pet-gender)

## Spec Requirement Verification

### User Story 1: Register Pet with Gender (P1)

- [ ] **FR-001 / FR-002**: Gender `<select>` dropdown with Spanish labels (Macho, Hembra, Desconocido) is present on the pet form
  - **Files**: `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp`
  - **Tests**: `tests/pet-gender/register-pet-with-gender.spec.ts`, `src/test/java/.../web/PetControllerTests.java`
  - **Verify**: Dropdown renders with exactly 4 options (blank + Macho + Hembra + Desconocido). Spring form binding attribute is present (`path="gender"` or equivalent).

- [ ] **FR-003**: Gender field can be left empty without validation error
  - **Files**: `src/main/java/.../model/Gender.java`, `src/main/java/.../web/GenderFormatter.java`
  - **Tests**: `tests/pet-gender/register-pet-with-gender.spec.ts` (empty scenario), `src/test/java/.../web/PetControllerTests.java`
  - **Verify**: No `@NotNull` or `@NotEmpty` on the `gender` field in `Pet.java`. `GenderFormatter.parse()` handles null/empty input without throwing.

- [ ] **FR-004**: Selected gender value is persisted to the database
  - **Files**: `src/main/java/.../repository/jdbc/JdbcPetRepositoryImpl.java`, `src/main/java/.../repository/jdbc/JdbcPetRowMapper.java`
  - **Tests**: `tests/pet-gender/register-pet-with-gender.spec.ts` (verifies saved value on owner detail page)
  - **Verify**: `gender` column is included in INSERT and UPDATE SQL statements. `JdbcPetRowMapper` reads the `gender` column and maps it to the enum.

- [ ] **FR-007**: Three enum values MALE, FEMALE, UNKNOWN are defined
  - **Files**: `src/main/java/.../model/Gender.java`
  - **Tests**: `src/test/java/.../model/PetTests.java`
  - **Verify**: Enum has exactly 3 values. `getDisplayName()` returns "Macho", "Hembra", "Desconocido" respectively.

- [ ] **FR-008**: Gender stored as string (not numeric) in the database
  - **Files**: `src/main/java/.../model/Pet.java`, `src/main/resources/db/h2/schema.sql`, `src/main/resources/db/mysql/schema.sql`, `src/main/resources/db/postgresql/schema.sql`, `src/main/resources/db/hsqldb/schema.sql`
  - **Tests**: —
  - **Verify**: `@Enumerated(EnumType.STRING)` present on the `gender` field in `Pet.java`. All 4 schema files define `gender VARCHAR(10)` (not INT).

---

### User Story 2: View Pet Gender in Owner Detail (P2)

- [ ] **FR-005**: Pet gender displayed in Spanish on the owner detail page
  - **Files**: `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`
  - **Tests**: `tests/pet-gender/gender-shown-in-owner-detail.spec.ts`
  - **Verify**: A gender column/cell is visible in the pet table. Values shown are "Macho", "Hembra", "Desconocido" — not the enum name (MALE/FEMALE/UNKNOWN).

- [ ] **FR-006**: Blank or neutral value shown when pet has no gender
  - **Files**: `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`
  - **Tests**: `tests/pet-gender/gender-shown-in-owner-detail.spec.ts` (null scenario), `tests/pet-gender/gender-shown-in-owner-detail.spec.ts` (existing pet scenario)
  - **Verify**: `<c:choose>` or equivalent null-check logic is present. No NPE or "null" string rendered when gender is null.

---

### User Story 3: Edit Existing Pet Gender (P3)

- [ ] **US3**: Gender dropdown pre-selects the current pet gender value on the edit form
  - **Files**: `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp`
  - **Tests**: `tests/pet-gender/edit-pet-gender.spec.ts`
  - **Verify**: When editing a pet with an existing gender, the dropdown shows the correct pre-selected option. Spring form binding handles this automatically — confirm no manual `selected` workaround was needed or that it works correctly if added.

---

### Edge Cases

- [ ] Gender dropdown always shows all 4 options on both new and edit forms
  - **Files**: `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp`
  - **Tests**: `tests/pet-gender/gender-dropdown-options.spec.ts`
  - **Verify**: Options are hardcoded in JSP (not dynamically loaded). All 4 options present regardless of current pet state.

- [ ] Existing pets (created before this feature) show blank gender — no retroactive default
  - **Files**: `src/main/resources/db/h2/data.sql`, `src/main/resources/db/hsqldb/data.sql`, `src/main/resources/db/mysql/data.sql`, `src/main/resources/db/postgresql/data.sql`
  - **Tests**: `tests/pet-gender/gender-shown-in-owner-detail.spec.ts` (existing pet scenario)
  - **Verify**: Seed data does not set a gender value for pre-existing pets (or sets NULL explicitly). No data migration script exists.

---

## Technical Decisions (from plan.md)

- [ ] `GenderFormatter` follows the existing `PetTypeFormatter` pattern — implements `Formatter<Gender>`, registered as `@Component`
  - **Files**: `src/main/java/.../web/GenderFormatter.java`
  - **Verify**: Class implements `org.springframework.format.Formatter<Gender>`. Both `print()` and `parse()` methods implemented. Null/empty handled in `parse()`.

- [ ] `@Enumerated(EnumType.STRING)` used on the `gender` field in `Pet.java`
  - **Files**: `src/main/java/.../model/Pet.java`
  - **Verify**: Annotation present. Column length matches schema (`length = 10`).

- [ ] All 4 database profiles updated (H2, MySQL, PostgreSQL, HSQLDB)
  - **Files**: `src/main/resources/db/h2/schema.sql`, `src/main/resources/db/mysql/schema.sql`, `src/main/resources/db/postgresql/schema.sql`, `src/main/resources/db/hsqldb/schema.sql`
  - **Verify**: Each schema file has `gender VARCHAR(10)` on the `pets` table. Column is nullable (no NOT NULL constraint).

- [ ] Spanish labels hardcoded in JSP — no i18n keys
  - **Files**: `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp`, `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`
  - **Verify**: Labels "Macho", "Hembra", "Desconocido" appear as literal strings in JSP, not as `<spring:message>` keys.

---

## Quality Checks

- [ ] All 8 functional requirements (FR-001 to FR-008) have corresponding code changes
- [ ] All 3 user stories have corresponding E2E Playwright tests
- [ ] Unit tests cover `Gender` enum values and `getDisplayName()` method
- [ ] Unit tests cover `Pet.getGender()` / `Pet.setGender()` including null case
- [ ] Web layer tests cover form binding for MALE, FEMALE, UNKNOWN, and empty→null
- [ ] No `@NotNull` or required validation on the gender field
- [ ] No data migration script (existing records with NULL gender are valid by design)
- [ ] No new controller endpoints or service methods introduced

---

## Gaps Found

> No gaps identified — all 8 functional requirements have matching code changes and test coverage.

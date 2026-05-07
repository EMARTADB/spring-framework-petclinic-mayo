# Research: Pet Gender/Sex Enum

**Feature**: 002-pet-gender  
**Date**: 2026-05-06  
**Phase**: 0 — Pre-design research

---

## Decision 1: Enum vs. Database-backed Entity for Gender

**Decision**: Java `enum` with `@Enumerated(EnumType.STRING)`

**Rationale**: Gender is a fixed, closed set of values (MALE, FEMALE, UNKNOWN) that will never be managed by end users or stored in a separate table. Using a Java enum avoids an unnecessary DB table and join, keeps the model simple, and is the standard JPA pattern for fixed value sets.

**Alternatives considered**:
- `PetType`-style DB entity: Rejected — PetType is extensible by clinic staff; gender is not. Adding a DB table for 3 fixed values adds unnecessary complexity.
- `String` column with no type safety: Rejected — enum provides compile-time safety and clear domain semantics.

---

## Decision 2: Storage Format — STRING vs. ORDINAL

**Decision**: `EnumType.STRING` — store `"MALE"`, `"FEMALE"`, `"UNKNOWN"` as VARCHAR(10)

**Rationale**: String storage is human-readable in the DB, resilient to enum reordering, and matches the spec requirement ("stored as string"). ORDINAL is fragile — adding or reordering enum values breaks existing data.

**Alternatives considered**:
- `EnumType.ORDINAL`: Rejected — fragile, unreadable in DB, explicitly excluded by spec.

---

## Decision 3: GenderFormatter — Required or Optional?

**Decision**: Implement `GenderFormatter` for Spring MVC binding

**Rationale**: Spring MVC needs to convert the form's String value (e.g., `"MALE"`) to the `Gender` enum when binding the pet form. Without a formatter, the default `ConversionService` handles simple enum-by-name conversion, but a dedicated formatter allows null/empty handling (optional field) and is consistent with the existing `PetTypeFormatter` pattern in the codebase.

**Alternatives considered**:
- Rely on default Spring enum conversion: Partially viable, but does not handle the empty/null case gracefully for an optional field. A formatter gives explicit control.

---

## Decision 4: Spanish Labels — Where to Define Them

**Decision**: Define Spanish labels directly in the JSP dropdown `<option>` elements (hardcoded), not via i18n message bundles

**Rationale**: The spec states Spanish labels are fixed and not configurable. The existing codebase has a `messages/messages.properties` file but it is used sparingly. Since the labels are fixed by spec and not subject to locale switching, hardcoding in JSP is simpler and consistent with how other static labels are handled in the project.

**Alternatives considered**:
- `messages.properties` i18n keys: Viable but over-engineered for a fixed, non-configurable label set. Rejected for simplicity.

---

## Decision 5: Null Handling for Optional Field

**Decision**: Store `null` in DB when gender is not selected; display blank in UI

**Rationale**: The spec explicitly states the field is optional and the empty state is `null`, not `UNKNOWN`. The `GenderFormatter` will convert empty string → `null` on form submission. The JSP will include an empty `<option>` as the default selection.

**Alternatives considered**:
- Default to `UNKNOWN`: Rejected — spec explicitly states null/empty is allowed and UNKNOWN is a user-selected value, not a default.

---

## Decision 6: Affected Layers and Files

**Decision**: Minimal footprint — model + schema + 2 JSP views + formatter

| Layer | Files |
|-------|-------|
| Model | `Gender.java` (new), `Pet.java` (add field) |
| Database | 4× `schema.sql` (add `gender VARCHAR(10)`) |
| Web/Formatter | `GenderFormatter.java` (new) |
| Views | `createOrUpdatePetForm.jsp` (add dropdown), `ownerDetails.jsp` (add display) |
| Tests | `PetTests.java` (add gender field tests), `PetControllerTests.java` (add form binding tests) |

**No service layer changes needed** — gender is a simple data field with no business logic. No repository changes needed — JPA handles the column automatically via `@Enumerated`.

---

## Decision 7: JDBC Repository Impact

**Decision**: Update `JdbcPetRepositoryImpl` to map the `gender` column

**Rationale**: The JDBC implementation manually maps result sets. The `gender` column must be explicitly read and written in the JDBC row mapper and insert/update SQL. The JPA and Spring Data JPA implementations handle this automatically via `@Enumerated`.

**Files affected**:
- `src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java` — add gender to SQL and RowMapper

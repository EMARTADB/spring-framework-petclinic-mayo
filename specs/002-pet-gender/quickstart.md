# Quickstart: Pet Gender/Sex Enum

**Feature**: 002-pet-gender  
**Date**: 2026-05-06

---

## Prerequisites

- Java 17+
- Maven wrapper (`./mvnw`) available in repo root
- H2 profile (default) for local development

---

## Run the Application

```bash
./mvnw jetty:run-war
```

App available at: `http://localhost:8080`

---

## Key URLs to Test This Feature

| Action | URL |
|--------|-----|
| Add new pet | `http://localhost:8080/owners/1/pets/new` |
| Edit existing pet | `http://localhost:8080/owners/1/pets/1/edit` |
| View owner detail (see gender) | `http://localhost:8080/owners/1` |

---

## Files to Create/Modify

### New Files

| File | Purpose |
|------|---------|
| `src/main/java/org/springframework/samples/petclinic/model/Gender.java` | Enum: MALE, FEMALE, UNKNOWN with Spanish display names |
| `src/main/java/org/springframework/samples/petclinic/web/GenderFormatter.java` | Spring MVC formatter for String ↔ Gender binding |

### Modified Files

| File | Change |
|------|--------|
| `src/main/java/org/springframework/samples/petclinic/model/Pet.java` | Add `gender` field with `@Enumerated(EnumType.STRING)` |
| `src/main/resources/db/h2/schema.sql` | Add `gender VARCHAR(10)` to `pets` table |
| `src/main/resources/db/mysql/schema.sql` | Add `gender VARCHAR(10)` to `pets` table |
| `src/main/resources/db/postgresql/schema.sql` | Add `gender VARCHAR(10)` to `pets` table |
| `src/main/resources/db/hsqldb/schema.sql` | Add `gender VARCHAR(10)` to `pets` table |
| `src/main/webapp/WEB-INF/jsp/pets/createOrUpdatePetForm.jsp` | Add gender dropdown |
| `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp` | Display gender in Spanish |
| `src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java` | Map `gender` column in RowMapper and SQL |

### Test Files

| File | Purpose |
|------|---------|
| `src/test/java/org/springframework/samples/petclinic/model/PetTests.java` | Add gender field tests |
| `src/test/java/org/springframework/samples/petclinic/web/PetControllerTests.java` | Add form binding tests for gender |

---

## Run Tests

```bash
# All tests (default H2 profile)
./mvnw test

# MySQL profile
./mvnw test -P MySQL

# PostgreSQL profile
./mvnw test -P PostgreSQL
```

---

## Verify the Feature

1. Start the app: `./mvnw jetty:run-war`
2. Go to `http://localhost:8080/owners/1/pets/new`
3. Verify the gender dropdown shows: *(blank)*, Macho, Hembra, Desconocido
4. Select "Hembra", fill other required fields, submit
5. Go to `http://localhost:8080/owners/1`
6. Verify the pet shows "Hembra" in the gender column

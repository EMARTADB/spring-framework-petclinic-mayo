# Data Model: Pet Gender/Sex Enum

**Feature**: 002-pet-gender  
**Date**: 2026-05-06  
**Phase**: 1 — Design

---

## New Entity: Gender (Java Enum)

**Type**: Java enum (not a JPA entity — no DB table)  
**Package**: `org.springframework.samples.petclinic.model`  
**File**: `src/main/java/org/springframework/samples/petclinic/model/Gender.java`

### Values

| Enum Constant | Stored Value (DB) | Display Label (ES) |
|---------------|-------------------|--------------------|
| `MALE`        | `"MALE"`          | Macho              |
| `FEMALE`      | `"FEMALE"`        | Hembra             |
| `UNKNOWN`     | `"UNKNOWN"`       | Desconocido        |
| *(not set)*   | `NULL`            | *(blank)*          |

### Design

```java
public enum Gender {
    MALE,
    FEMALE,
    UNKNOWN;

    public String getDisplayName() {
        return switch (this) {
            case MALE    -> "Macho";
            case FEMALE  -> "Hembra";
            case UNKNOWN -> "Desconocido";
        };
    }
}
```

---

## Modified Entity: Pet

**File**: `src/main/java/org/springframework/samples/petclinic/model/Pet.java`

### New Field

```java
@Enumerated(EnumType.STRING)
@Column(name = "gender", length = 10)
private Gender gender;
```

### Getter/Setter

```java
public Gender getGender() { return this.gender; }
public void setGender(Gender gender) { this.gender = gender; }
```

### Constraints

- **Optional**: `gender` may be `null` — no `@NotNull` constraint
- **Storage**: VARCHAR(10) — sufficient for longest value `"UNKNOWN"` (7 chars)
- **Default**: `null` (no default value set at DB or Java level)

---

## Database Schema Changes

### All 4 Profiles — Add column to `pets` table

```sql
-- Add to pets table in all 4 schema.sql files
gender VARCHAR(10)
```

| Profile | File |
|---------|------|
| H2 | `src/main/resources/db/h2/schema.sql` |
| MySQL | `src/main/resources/db/mysql/schema.sql` |
| PostgreSQL | `src/main/resources/db/postgresql/schema.sql` |
| HSQLDB | `src/main/resources/db/hsqldb/schema.sql` |

No data migration needed — existing rows will have `NULL` gender, which is valid.

---

## New Component: GenderFormatter

**File**: `src/main/java/org/springframework/samples/petclinic/web/GenderFormatter.java`  
**Purpose**: Spring MVC `Formatter<Gender>` — converts String ↔ Gender for form binding

### Behavior

| Input String | Output |
|-------------|--------|
| `"MALE"` | `Gender.MALE` |
| `"FEMALE"` | `Gender.FEMALE` |
| `"UNKNOWN"` | `Gender.UNKNOWN` |
| `""` (empty) | `null` |
| `null` | `null` |

### Design

```java
@Component
public class GenderFormatter implements Formatter<Gender> {

    @Override
    public Gender parse(String text, Locale locale) {
        if (text == null || text.isBlank()) return null;
        return Gender.valueOf(text.toUpperCase());
    }

    @Override
    public String print(Gender gender, Locale locale) {
        return (gender == null) ? "" : gender.name();
    }
}
```

---

## State Transitions

Gender has no state machine — it is a simple optional attribute. It can be set, changed, or cleared at any time via the pet edit form.

---

## Validation Rules

| Rule | Detail |
|------|--------|
| Optional | No validation error if gender is null/empty |
| Valid values | Must be one of MALE, FEMALE, UNKNOWN (or empty) |
| Invalid string | `IllegalArgumentException` from `Gender.valueOf()` — formatter should handle gracefully |

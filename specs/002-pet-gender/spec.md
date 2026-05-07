# Feature Specification: Pet Gender/Sex

**Feature Branch**: `002-pet-gender`  
**Created**: 2026-05-06  
**Status**: Draft  
**Input**: User description: "Gender/Sex Enum — Gender enum: MALE, FEMALE, UNKNOWN. Pet entity has gender field. Pet form shows dropdown with Spanish labels. Owner detail page displays gender."

## Clarifications

- Gender field is optional — a pet can be registered without specifying gender (empty/unknown is allowed).
- Spanish labels are used in the UI: Macho (MALE), Hembra (FEMALE), Desconocido (UNKNOWN).
- Gender is informational only — it does not affect any business rules, filtering, or appointment logic.
- The default value when not specified is assumed to be no selection (null/empty), not UNKNOWN.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Register Pet with Gender (Priority: P1)

Clinic staff need to record the gender of a pet when adding or editing a pet record, so that the clinic has complete patient information for medical and administrative purposes.

**Why this priority**: This is the core functionality — capturing gender at the point of pet registration or editing. Without this, the feature has no value.

**Independent Test**: Can be fully tested by creating a new pet with a gender selection and verifying the selected gender is saved and displayed correctly.

**Acceptance Scenarios**:

1. **Given** staff is adding a new pet, **When** they select "Macho" from the gender dropdown, **Then** the pet is saved with gender MALE
2. **Given** staff is adding a new pet, **When** they select "Hembra" from the gender dropdown, **Then** the pet is saved with gender FEMALE
3. **Given** staff is adding a new pet, **When** they select "Desconocido" from the gender dropdown, **Then** the pet is saved with gender UNKNOWN
4. **Given** staff is adding a new pet, **When** they leave the gender field empty, **Then** the pet is saved without a gender value (field is optional)

---

### User Story 2 - View Pet Gender in Owner Detail (Priority: P2)

Clinic staff need to see a pet's gender when viewing the owner's detail page, so they can quickly identify patient information without opening the full pet record.

**Why this priority**: Displaying the captured data where staff most frequently look at patient information completes the feature's value loop.

**Independent Test**: Can be fully tested by navigating to an owner's detail page and verifying the gender column/field is visible for each pet.

**Acceptance Scenarios**:

1. **Given** a pet has gender MALE, **When** staff views the owner detail page, **Then** the pet's gender is displayed as "Macho"
2. **Given** a pet has gender FEMALE, **When** staff views the owner detail page, **Then** the pet's gender is displayed as "Hembra"
3. **Given** a pet has gender UNKNOWN, **When** staff views the owner detail page, **Then** the pet's gender is displayed as "Desconocido"
4. **Given** a pet has no gender set, **When** staff views the owner detail page, **Then** the gender field is blank or shows a neutral placeholder

---

### User Story 3 - Edit Existing Pet Gender (Priority: P3)

Clinic staff need to update the gender of an existing pet record when the information was missing or entered incorrectly.

**Why this priority**: Editing is important for data quality but is secondary to initial capture and display.

**Independent Test**: Can be fully tested by editing an existing pet, changing the gender, saving, and verifying the updated value is displayed.

**Acceptance Scenarios**:

1. **Given** a pet has no gender set, **When** staff edits the pet and selects "Hembra", **Then** the pet is updated with gender FEMALE
2. **Given** a pet has gender MALE, **When** staff edits the pet and changes to "Desconocido", **Then** the pet is updated with gender UNKNOWN
3. **Given** a pet has gender FEMALE, **When** staff edits the pet and clears the gender field, **Then** the pet is saved without a gender value

---

### Edge Cases

- When gender is not selected during pet creation, the system saves the record without error (field is optional)
- When viewing a pet created before this feature was introduced, the gender field is blank (no default retroactively applied)
- The gender dropdown always shows all three options (Macho, Hembra, Desconocido) plus an empty/unselected option
- Gender labels in the UI are always in Spanish regardless of any other locale settings

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a gender field on the pet registration and edit form
- **FR-002**: System MUST present gender options as a dropdown with Spanish labels: Macho, Hembra, Desconocido
- **FR-003**: System MUST allow the gender field to be left empty (field is optional, not required)
- **FR-004**: System MUST persist the selected gender value as part of the pet's record
- **FR-005**: System MUST display the pet's gender in Spanish on the owner detail page
- **FR-006**: System MUST display a blank or neutral value when a pet has no gender recorded
- **FR-007**: System MUST support three gender values: MALE, FEMALE, UNKNOWN
- **FR-008**: System MUST store gender values as strings (not numeric codes) in the data store

### Key Entities

- **Pet**: Represents an animal patient. Gains a new optional `gender` attribute with three possible values (MALE, FEMALE, UNKNOWN) or unset. The gender is informational and does not affect any other pet behavior or business rules.
- **Gender**: A fixed set of three values — MALE, FEMALE, UNKNOWN — each with a corresponding Spanish display label.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Staff can select and save a pet's gender during pet registration in under 5 additional seconds compared to the current flow
- **SC-002**: 100% of pets with a recorded gender display the correct Spanish label on the owner detail page
- **SC-003**: Staff can successfully register a pet without selecting a gender (zero validation errors for empty gender)
- **SC-004**: All existing pet records remain accessible and unaffected after the gender field is introduced

## Assumptions

- Users accessing this functionality are authorized clinic staff
- The gender field is purely informational — it does not drive any filtering, reporting, or business logic in this version
- Spanish labels (Macho, Hembra, Desconocido) are fixed and not configurable; no i18n toggle is required
- The empty/unselected state is represented as null in storage, not as a default value of UNKNOWN
- Existing pets created before this feature will have null gender — no data migration or backfill is required
- The feature applies to all pet types equally (cats, dogs, birds, etc.)
- Mobile or accessibility requirements follow the same standards as the rest of the application

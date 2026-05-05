# Feature Specification: Active/Inactive Pet Status

**Feature Branch**: `001-pet-status`  
**Created**: 2026-05-05  
**Status**: Draft  
**Input**: User description: "Active/Inactive Pet entity Status"

## Clarifications

### Session 2026-05-05

- Q: ¿Qué debe suceder con las citas futuras programadas cuando una mascota se marca como inactiva? → A: Las citas futuras se cancelan automáticamente cuando la mascota se marca como inactiva
- Q: ¿Cómo debe responder el sistema cuando se intenta cambiar el estado de una mascota al mismo estado que ya tiene? → A: El sistema muestra un mensaje de error indicando que la mascota ya tiene ese estado
- Q: ¿Qué información específica debe capturar el audit trail de cambios de estado? → A: Solo timestamp y usuario que realizó el cambio
- Q: ¿Pueden eliminarse permanentemente las mascotas que han sido marcadas como inactivas? → A: Las mascotas inactivas nunca pueden eliminarse del sistema (solo pueden marcarse como inactivas)
- Q: ¿Debe el sistema notificar a los dueños de mascotas cuando sus citas son canceladas automáticamente? → A: No, las notificaciones son responsabilidad manual del staff de la clínica

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mark Pet as Inactive (Priority: P1)

Clinic staff need to mark pets as inactive when they are no longer patients (e.g., moved away, deceased, transferred to another clinic) without deleting their historical records. This allows the clinic to maintain accurate records while keeping the active pet list manageable.

**Why this priority**: This is the core functionality that delivers immediate value by allowing staff to manage the current patient roster while preserving historical data for compliance and reference purposes.

**Independent Test**: Can be fully tested by marking an existing pet as inactive and verifying it no longer appears in the active pets list while remaining accessible in the system.

**Acceptance Scenarios**:

1. **Given** a pet is currently active, **When** staff marks the pet as inactive, **Then** the pet's status changes to inactive and is saved in the system
2. **Given** a pet has been marked as inactive, **When** staff views the active pets list, **Then** the inactive pet does not appear in the list
3. **Given** a pet has been marked as inactive, **When** staff searches for the pet by name or ID, **Then** the pet can still be found with its status shown as inactive

---

### User Story 2 - Reactivate Pet (Priority: P2)

Clinic staff need to reactivate a previously inactive pet when the pet returns as a patient (e.g., owner moves back to the area, pet was marked inactive by mistake).

**Why this priority**: This handles the less common but important scenario of correcting mistakes or handling returning patients, providing flexibility in pet status management.

**Independent Test**: Can be fully tested by reactivating an inactive pet and verifying it appears in the active pets list again.

**Acceptance Scenarios**:

1. **Given** a pet is currently inactive, **When** staff marks the pet as active, **Then** the pet's status changes to active and is saved in the system
2. **Given** a pet has been reactivated, **When** staff views the active pets list, **Then** the pet appears in the list
3. **Given** a pet has been reactivated, **When** staff views the pet's history, **Then** all previous visit records are still intact

---

### User Story 3 - Filter Pets by Status (Priority: P3)

Clinic staff need to view and filter pets based on their active/inactive status to manage different workflows (e.g., viewing only active patients for daily operations, reviewing inactive pets for data cleanup).

**Why this priority**: This enhances usability by allowing staff to focus on relevant subsets of pets, but the basic functionality works without advanced filtering.

**Independent Test**: Can be fully tested by applying status filters and verifying the correct subset of pets is displayed.

**Acceptance Scenarios**:

1. **Given** the pet list contains both active and inactive pets, **When** staff selects "Active only" filter, **Then** only active pets are displayed
2. **Given** the pet list contains both active and inactive pets, **When** staff selects "Inactive only" filter, **Then** only inactive pets are displayed
3. **Given** the pet list contains both active and inactive pets, **When** staff selects "All" filter, **Then** all pets are displayed with their status indicated

---

### Edge Cases

- When attempting to mark an already inactive pet as inactive, the system displays an error message indicating the pet is already inactive
- When attempting to mark an already active pet as active, the system displays an error message indicating the pet is already active
- When a pet is marked as inactive, all scheduled future appointments are automatically cancelled
- Visit history and medical records are preserved and remain accessible when a pet's status changes
- Inactive pets cannot be permanently deleted from the system; they can only be marked as inactive

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow authorized users to change a pet's status between active and inactive
- **FR-002**: System MUST persist the pet's status (active/inactive) as part of the pet's record
- **FR-003**: System MUST default new pets to active status when created
- **FR-004**: System MUST preserve all historical data (visits, medical records, owner information) regardless of pet status
- **FR-005**: System MUST display the pet's current status when viewing pet details
- **FR-006**: System MUST allow filtering or viewing pets by their status (active, inactive, or all)
- **FR-007**: System MUST prevent deletion of pet records that have been marked as inactive (inactive pets can never be permanently deleted)
- **FR-008**: System MUST allow status changes to be made from the pet details or pet list view
- **FR-009**: System MUST maintain an audit trail of when status changes occurred (timestamp) and who made them (user identifier)
- **FR-010**: System MUST automatically cancel all future appointments when a pet is marked as inactive
- **FR-011**: System MUST display an error message when attempting to change a pet's status to the same status it currently has
- **FR-012**: System MUST provide a list of cancelled appointments to clinic staff when a pet is marked inactive (owner notification is staff responsibility)

### Key Entities

- **Pet**: Represents an animal patient in the clinic system. Key attributes include name, birth date, type, owner, and now includes a status field (active/inactive). The status indicates whether the pet is currently an active patient at the clinic.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Staff can change a pet's status from active to inactive (or vice versa) in under 10 seconds
- **SC-002**: The active pets list excludes inactive pets, reducing list size and improving staff efficiency in finding current patients
- **SC-003**: 100% of historical visit and medical records remain accessible after a pet is marked inactive
- **SC-004**: Staff can successfully locate any pet (active or inactive) using search functionality within 15 seconds
- **SC-005**: Zero data loss occurs when changing pet status (all relationships and historical data preserved)

## Assumptions

- Users accessing this functionality are authorized clinic staff (veterinarians, vet technicians, administrative staff)
- The system already has an existing pet management module that this feature will extend
- "Inactive" status is a soft delete - pets are never permanently removed from the system if they have visit history
- The default view for pet lists will show only active pets to reduce clutter, with an option to view inactive or all pets
- Status changes are immediate and do not require approval workflow
- Pet owners do not have direct access to change pet status (this is a staff-only function)
- The system will track status change history for audit purposes but detailed audit reporting is out of scope for v1
- Automatic owner notification of cancelled appointments is out of scope; clinic staff are responsible for contacting pet owners about cancelled appointments

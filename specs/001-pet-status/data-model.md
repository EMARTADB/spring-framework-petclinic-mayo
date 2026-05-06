# Data Model: Active/Inactive Pet Status

**Feature**: 001-pet-status  
**Date**: 2026-05-06  
**Phase**: Design & Contracts

## Entity Overview

This feature extends the existing Pet entity with status management capabilities and adds audit trail functionality. The design maintains backward compatibility while adding new status-based functionality.

## Core Entities

### 1. Pet Entity (Extended)

**Purpose**: Represents an animal patient with active/inactive status tracking and audit trail.

**Attributes**:
- `id` (Integer) - Primary key (inherited from BaseEntity)
- `name` (String) - Pet name (inherited from NamedEntity)
- `birthDate` (LocalDate) - Pet's birth date (existing)
- `type` (PetType) - Pet type reference (existing)
- `owner` (Owner) - Owner reference (existing)
- `visits` (Set<Visit>) - Visit collection (existing)
- **`status` (PetStatus) - NEW: Active/Inactive status**
- **`statusChangedDate` (LocalDateTime) - NEW: When status was last changed**
- **`statusChangedBy` (String) - NEW: Who changed the status**

**Relationships**:
- ManyToOne with PetType (existing)
- ManyToOne with Owner (existing)
- OneToMany with Visit (existing)

**Business Rules**:
- New pets default to ACTIVE status
- Status changes must be tracked with timestamp and user
- Inactive pets cannot be permanently deleted
- Status change triggers automatic future visit cancellation

**Validation Rules**:
- Status field is required (not null)
- Status change audit fields populated automatically
- Cannot change to same status (business validation)

### 2. PetStatus Enum (New)

**Purpose**: Type-safe enumeration for pet status values.

**Values**:
- `ACTIVE` - Pet is currently active and receiving care
- `INACTIVE` - Pet is no longer active in the system

**Attributes**:
- `displayName` (String) - Human-readable name
- `description` (String) - Detailed description

**Methods**:
- `getDefault()` - Returns ACTIVE as default status
- `getDisplayName()` - Returns user-friendly name
- `getDescription()` - Returns detailed description

### 3. Visit Entity (Extended)

**Purpose**: Represents a veterinary visit with cancellation tracking capabilities.

**Existing Attributes**:
- `id` (Integer) - Primary key
- `date` (LocalDate) - Visit date
- `description` (String) - Visit description
- `pet` (Pet) - Pet reference

**New Attributes**:
- **`cancelled` (Boolean) - NEW: Whether visit is cancelled (default: false)**
- **`cancellationReason` (String) - NEW: Reason for cancellation**
- **`cancelledDate` (LocalDate) - NEW: When visit was cancelled**
- **`cancelledBy` (String) - NEW: Who cancelled the visit**

**Business Rules**:
- Future visits automatically cancelled when pet becomes inactive
- Cancelled visits preserved for audit trail
- System-generated cancellations marked with "SYSTEM" user

**Validation Rules**:
- Cancellation fields populated together (all or none)
- Cannot cancel past visits (business rule)
- Cancellation reason required when cancelled = true

## Database Schema Changes

### Pets Table Updates

```sql
-- Add status and audit columns to pets table
ALTER TABLE pets ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE pets ADD COLUMN status_changed_date TIMESTAMP;
ALTER TABLE pets ADD COLUMN status_changed_by VARCHAR(50);

-- Add index for status filtering
CREATE INDEX pets_status_idx ON pets (status);
```

### Visits Table Updates

```sql
-- Add cancellation tracking columns to visits table
ALTER TABLE visits ADD COLUMN cancelled BOOLEAN DEFAULT FALSE;
ALTER TABLE visits ADD COLUMN cancellation_reason VARCHAR(255);
ALTER TABLE visits ADD COLUMN cancelled_date DATE;
ALTER TABLE visits ADD COLUMN cancelled_by VARCHAR(50);

-- Add indexes for performance
CREATE INDEX visits_cancelled_idx ON visits (cancelled);
CREATE INDEX visits_future_active_idx ON visits (pet_id, visit_date, cancelled);
```

### Data Migration

```sql
-- Set existing pets to ACTIVE status
UPDATE pets SET status = 'ACTIVE' WHERE status IS NULL;

-- Set existing visits to not cancelled
UPDATE visits SET cancelled = FALSE WHERE cancelled IS NULL;
```

## Repository Layer Changes

### PetRepository Interface Extensions

**New Methods**:
```java
// Status-based queries
Collection<Pet> findByStatus(PetStatus status);
Collection<Pet> findActivePets();
Collection<Pet> findInactivePets();
Collection<Pet> findByOwnerIdAndStatus(Integer ownerId, PetStatus status);

// Counting methods
long countByStatus(PetStatus status);
long countActivePets();
long countInactivePets();
```

### VisitRepository Interface Extensions

**New Methods**:
```java
// Future visit queries
Collection<Visit> findFutureVisitsByPetId(Integer petId);
Collection<Visit> findActiveFutureVisitsByPetId(Integer petId);

// Cancellation queries
Collection<Visit> findCancelledVisits();
Collection<Visit> findCancelledVisitsByDateRange(LocalDate start, LocalDate end);
Collection<Visit> findCancelledVisitsByPetId(Integer petId);

// Bulk operations
int cancelFutureVisitsByPetId(Integer petId, String reason, String cancelledBy);
```

## Service Layer Changes

### ClinicService Interface Extensions

**New Methods**:
```java
// Pet status management
void changePetStatus(int petId, PetStatus newStatus, String reason);
void activatePet(int petId, String reason);
void deactivatePet(int petId, String reason);

// Status-based queries
Collection<Pet> findPetsByStatus(PetStatus status);
Collection<Pet> findActivePets();
Collection<Pet> findPetsByOwnerAndStatus(int ownerId, PetStatus status);

// Visit cancellation management
PetStatusChangeResult changePetStatusWithVisitHandling(int petId, PetStatus newStatus, String reason);
Collection<Visit> findCancelledVisitsByPet(int petId);

// Statistics
long countPetsByStatus(PetStatus status);
PetStatusSummary getPetStatusSummary();
```

### New Result Classes

**PetStatusChangeResult**:
```java
public class PetStatusChangeResult {
    private Pet pet;
    private List<Visit> cancelledVisits;
    private int cancelledVisitCount;
    private String summaryMessage;
    
    // Constructor, getters, utility methods
}
```

**PetStatusSummary**:
```java
public class PetStatusSummary {
    private long activePets;
    private long inactivePets;
    private long totalPets;
    
    // Constructor, getters, percentage calculations
}
```

## Controller Layer Changes

### PetController Extensions

**New Endpoints**:
```java
// Status change endpoints
@PostMapping("/owners/{ownerId}/pets/{petId}/activate")
@PostMapping("/owners/{ownerId}/pets/{petId}/deactivate")

// Status-specific views
@GetMapping("/owners/{ownerId}/pets/active")
@GetMapping("/owners/{ownerId}/pets/inactive")
```

### OwnerController Extensions

**Modified Endpoints**:
```java
// Add status filtering to existing endpoints
@GetMapping("/owners/{ownerId}") // Add status filter parameter
@GetMapping("/owners/find") // Add status filter to search
@GetMapping("/owners") // Add status filter to results
```

## View Layer Changes

### JSP Template Updates

**Pet Details View** (`petDetails.jsp`):
- Display current pet status with visual indicator
- Add status change buttons (Activate/Deactivate)
- Show status change history
- Display cancelled visits section

**Owner Details View** (`ownerDetails.jsp`):
- Add status filter dropdown
- Show pet status in pet list
- Display status change controls
- Show cancelled visit summary

**Owner Search Views**:
- Add status filter to search forms
- Display pet status in search results
- Add status-based sorting options

### New JSP Components

**Status Change Modal** (`statusChangeModal.jsp`):
- Form for status change with reason
- Confirmation dialog
- Progress indicator

**Cancelled Visits Panel** (`cancelledVisits.jsp`):
- List of cancelled visits
- Cancellation details
- Export/print functionality

## Integration Points

### Existing System Integration

**Owner Management**:
- Owner details page shows pet status
- Owner search includes status filtering
- Pet lists grouped by status

**Visit Management**:
- Visit creation validates pet status
- Visit lists show cancellation status
- Future visit warnings for inactive pets

**Search Functionality**:
- Global search includes status criteria
- Advanced search with status filters
- Search results show status indicators

### External System Considerations

**Reporting Integration**:
- Status changes logged for reporting
- Cancelled visit reports available
- Status summary statistics

**Data Export**:
- Pet exports include status information
- Visit exports include cancellation data
- Audit trail export capabilities

## Performance Considerations

### Database Optimization

**Indexes**:
- `pets.status` - For status filtering queries
- `visits.cancelled` - For cancelled visit queries
- `visits(pet_id, visit_date, cancelled)` - Compound index for future visit queries

**Query Optimization**:
- Use status indexes for filtering
- Batch operations for multiple visit cancellations
- Pagination for large result sets

### Caching Strategy

**Entity Caching**:
- Cache pet status for frequently accessed pets
- Cache status summary statistics
- Invalidate cache on status changes

## Security and Validation

### Access Control

**Authorization Rules**:
- Only authorized staff can change pet status
- Status change audit trail captures user identity
- Role-based access to status management features

### Data Validation

**Entity Validation**:
- Status field required and valid enum value
- Status change audit fields automatically populated
- Business rule validation for status transitions

**Input Validation**:
- Status change reason required
- Prevent duplicate status changes
- Validate user permissions before changes

## Testing Strategy

### Unit Tests

**Entity Tests**:
- Pet status default value
- Status change methods
- Visit cancellation logic
- Validation rule enforcement

**Service Tests**:
- Status change transactions
- Future visit cancellation
- Business rule validation
- Error handling scenarios

### Integration Tests

**Repository Tests**:
- Status-based queries across all DB profiles
- Visit cancellation queries
- Performance with large datasets
- Data integrity constraints

**Controller Tests**:
- Status change endpoints
- Status filtering functionality
- Error response handling
- Security authorization

### End-to-End Tests

**User Workflow Tests**:
- Complete status change workflow
- Visit cancellation notification
- Status filtering and search
- Multi-user concurrent access

This data model provides a comprehensive foundation for implementing pet status management while maintaining compatibility with the existing Spring PetClinic architecture and ensuring robust audit trail capabilities.
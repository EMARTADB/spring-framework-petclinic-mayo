# Service Layer Contracts: Pet Status Management

**Feature**: 001-pet-status  
**Contract Type**: Service Interface  
**Date**: 2026-05-06

## Overview

This document defines the service layer contracts for pet status management functionality. These interfaces extend the existing `ClinicService` to provide status management capabilities while maintaining backward compatibility.

## Core Service Contracts

### 1. Pet Status Management Interface

```java
package org.springframework.samples.petclinic.service;

import org.springframework.samples.petclinic.model.Pet;
import org.springframework.samples.petclinic.model.PetStatus;
import org.springframework.samples.petclinic.model.Visit;

/**
 * Service interface for managing pet status changes and related operations.
 * Extends the existing ClinicService with status management capabilities.
 */
public interface PetStatusService {
    
    /**
     * Changes a pet's status with audit trail and automatic visit handling.
     * 
     * @param petId the ID of the pet to change
     * @param newStatus the new status to set
     * @param reason the reason for the status change
     * @param changedBy the user making the change
     * @return result object containing pet and any cancelled visits
     * @throws EntityNotFoundException if pet not found
     * @throws IllegalStateException if pet already has the specified status
     * @throws IllegalArgumentException if reason is null or empty
     */
    PetStatusChangeResult changePetStatus(int petId, PetStatus newStatus, 
                                        String reason, String changedBy);
    
    /**
     * Activates an inactive pet.
     * 
     * @param petId the ID of the pet to activate
     * @param reason the reason for activation
     * @param changedBy the user making the change
     * @return the updated pet
     * @throws EntityNotFoundException if pet not found
     * @throws IllegalStateException if pet is already active
     */
    Pet activatePet(int petId, String reason, String changedBy);
    
    /**
     * Deactivates an active pet and cancels future visits.
     * 
     * @param petId the ID of the pet to deactivate
     * @param reason the reason for deactivation
     * @param changedBy the user making the change
     * @return result object containing pet and cancelled visits
     * @throws EntityNotFoundException if pet not found
     * @throws IllegalStateException if pet is already inactive
     */
    PetStatusChangeResult deactivatePet(int petId, String reason, String changedBy);
    
    /**
     * Finds pets by status.
     * 
     * @param status the status to filter by
     * @return collection of pets with the specified status
     */
    Collection<Pet> findPetsByStatus(PetStatus status);
    
    /**
     * Finds all active pets.
     * 
     * @return collection of active pets
     */
    Collection<Pet> findActivePets();
    
    /**
     * Finds pets by owner and status.
     * 
     * @param ownerId the owner ID
     * @param status the status to filter by
     * @return collection of pets matching criteria
     */
    Collection<Pet> findPetsByOwnerAndStatus(int ownerId, PetStatus status);
    
    /**
     * Gets summary statistics for pet statuses.
     * 
     * @return summary object with status counts
     */
    PetStatusSummary getPetStatusSummary();
}
```

### 2. Visit Cancellation Interface

```java
package org.springframework.samples.petclinic.service;

import org.springframework.samples.petclinic.model.Visit;
import java.time.LocalDate;

/**
 * Service interface for managing visit cancellations.
 */
public interface VisitCancellationService {
    
    /**
     * Cancels all future visits for a pet.
     * 
     * @param petId the pet ID
     * @param reason the cancellation reason
     * @param cancelledBy the user cancelling the visits
     * @return list of cancelled visits
     */
    List<Visit> cancelFutureVisitsForPet(int petId, String reason, String cancelledBy);
    
    /**
     * Finds cancelled visits within a date range.
     * 
     * @param startDate the start date (inclusive)
     * @param endDate the end date (inclusive)
     * @return collection of cancelled visits
     */
    Collection<Visit> findCancelledVisitsByDateRange(LocalDate startDate, LocalDate endDate);
    
    /**
     * Finds all cancelled visits for a specific pet.
     * 
     * @param petId the pet ID
     * @return collection of cancelled visits
     */
    Collection<Visit> findCancelledVisitsByPet(int petId);
    
    /**
     * Checks if a pet has any future active visits.
     * 
     * @param petId the pet ID
     * @return true if pet has future active visits
     */
    boolean hasFutureActiveVisits(int petId);
}
```

## Data Transfer Objects

### 1. PetStatusChangeResult

```java
package org.springframework.samples.petclinic.service.dto;

import org.springframework.samples.petclinic.model.Pet;
import org.springframework.samples.petclinic.model.Visit;
import java.util.List;

/**
 * Result object for pet status change operations.
 * Contains the updated pet and any visits that were affected.
 */
public class PetStatusChangeResult {
    
    private final Pet pet;
    private final List<Visit> cancelledVisits;
    private final String summaryMessage;
    
    public PetStatusChangeResult(Pet pet, List<Visit> cancelledVisits) {
        this.pet = pet;
        this.cancelledVisits = cancelledVisits != null ? 
            new ArrayList<>(cancelledVisits) : new ArrayList<>();
        this.summaryMessage = generateSummaryMessage();
    }
    
    /**
     * Gets the updated pet.
     * 
     * @return the pet with updated status
     */
    public Pet getPet() {
        return pet;
    }
    
    /**
     * Gets the list of visits that were cancelled.
     * 
     * @return immutable list of cancelled visits
     */
    public List<Visit> getCancelledVisits() {
        return Collections.unmodifiableList(cancelledVisits);
    }
    
    /**
     * Gets the count of cancelled visits.
     * 
     * @return number of visits cancelled
     */
    public int getCancelledVisitCount() {
        return cancelledVisits.size();
    }
    
    /**
     * Gets a human-readable summary of the operation.
     * 
     * @return summary message
     */
    public String getSummaryMessage() {
        return summaryMessage;
    }
    
    /**
     * Checks if any visits were cancelled.
     * 
     * @return true if visits were cancelled
     */
    public boolean hasVisitsCancelled() {
        return !cancelledVisits.isEmpty();
    }
    
    private String generateSummaryMessage() {
        if (cancelledVisits.isEmpty()) {
            return String.format("Pet '%s' status changed to %s.", 
                               pet.getName(), pet.getStatus().getDisplayName());
        } else {
            return String.format("Pet '%s' status changed to %s. %d future visits were cancelled.", 
                               pet.getName(), pet.getStatus().getDisplayName(), cancelledVisits.size());
        }
    }
}
```

### 2. PetStatusSummary

```java
package org.springframework.samples.petclinic.service.dto;

/**
 * Summary statistics for pet statuses.
 */
public class PetStatusSummary {
    
    private final long activePets;
    private final long inactivePets;
    
    public PetStatusSummary(long activePets, long inactivePets) {
        this.activePets = activePets;
        this.inactivePets = inactivePets;
    }
    
    /**
     * Gets the count of active pets.
     * 
     * @return number of active pets
     */
    public long getActivePets() {
        return activePets;
    }
    
    /**
     * Gets the count of inactive pets.
     * 
     * @return number of inactive pets
     */
    public long getInactivePets() {
        return inactivePets;
    }
    
    /**
     * Gets the total count of pets.
     * 
     * @return total number of pets
     */
    public long getTotalPets() {
        return activePets + inactivePets;
    }
    
    /**
     * Gets the percentage of active pets.
     * 
     * @return percentage of active pets (0-100)
     */
    public double getActivePercentage() {
        long total = getTotalPets();
        return total > 0 ? (activePets * 100.0) / total : 0.0;
    }
    
    /**
     * Gets the percentage of inactive pets.
     * 
     * @return percentage of inactive pets (0-100)
     */
    public double getInactivePercentage() {
        long total = getTotalPets();
        return total > 0 ? (inactivePets * 100.0) / total : 0.0;
    }
}
```

## Exception Contracts

### 1. Pet Status Exceptions

```java
package org.springframework.samples.petclinic.service.exception;

/**
 * Exception thrown when attempting to change a pet's status to the same status it already has.
 */
public class PetStatusAlreadySetException extends IllegalStateException {
    
    private final int petId;
    private final PetStatus currentStatus;
    
    public PetStatusAlreadySetException(int petId, PetStatus currentStatus) {
        super(String.format("Pet with ID %d is already %s", petId, currentStatus.getDisplayName()));
        this.petId = petId;
        this.currentStatus = currentStatus;
    }
    
    public int getPetId() {
        return petId;
    }
    
    public PetStatus getCurrentStatus() {
        return currentStatus;
    }
}

/**
 * Exception thrown when a pet status change operation fails due to business rules.
 */
public class PetStatusChangeException extends RuntimeException {
    
    private final int petId;
    private final PetStatus fromStatus;
    private final PetStatus toStatus;
    
    public PetStatusChangeException(int petId, PetStatus fromStatus, PetStatus toStatus, String message) {
        super(String.format("Cannot change pet %d status from %s to %s: %s", 
                          petId, fromStatus.getDisplayName(), toStatus.getDisplayName(), message));
        this.petId = petId;
        this.fromStatus = fromStatus;
        this.toStatus = toStatus;
    }
    
    public int getPetId() {
        return petId;
    }
    
    public PetStatus getFromStatus() {
        return fromStatus;
    }
    
    public PetStatus getToStatus() {
        return toStatus;
    }
}
```

## Repository Contracts

### 1. Extended Pet Repository Interface

```java
package org.springframework.samples.petclinic.repository;

import org.springframework.samples.petclinic.model.Pet;
import org.springframework.samples.petclinic.model.PetStatus;

/**
 * Extended repository interface for pet status operations.
 * Extends the existing PetRepository with status-based queries.
 */
public interface PetStatusRepository extends PetRepository {
    
    /**
     * Finds pets by status.
     * 
     * @param status the status to filter by
     * @return collection of pets with the specified status
     */
    Collection<Pet> findByStatus(PetStatus status);
    
    /**
     * Finds pets by owner and status.
     * 
     * @param ownerId the owner ID
     * @param status the status to filter by
     * @return collection of pets matching criteria
     */
    Collection<Pet> findByOwnerIdAndStatus(Integer ownerId, PetStatus status);
    
    /**
     * Counts pets by status.
     * 
     * @param status the status to count
     * @return number of pets with the specified status
     */
    long countByStatus(PetStatus status);
    
    /**
     * Finds all active pets.
     * 
     * @return collection of active pets
     */
    default Collection<Pet> findActivePets() {
        return findByStatus(PetStatus.ACTIVE);
    }
    
    /**
     * Finds all inactive pets.
     * 
     * @return collection of inactive pets
     */
    default Collection<Pet> findInactivePets() {
        return findByStatus(PetStatus.INACTIVE);
    }
}
```

### 2. Extended Visit Repository Interface

```java
package org.springframework.samples.petclinic.repository;

import org.springframework.samples.petclinic.model.Visit;
import java.time.LocalDate;

/**
 * Extended repository interface for visit cancellation operations.
 */
public interface VisitCancellationRepository extends VisitRepository {
    
    /**
     * Finds future visits for a pet that are not cancelled.
     * 
     * @param petId the pet ID
     * @return collection of future active visits
     */
    Collection<Visit> findFutureActiveVisitsByPetId(Integer petId);
    
    /**
     * Finds cancelled visits within a date range.
     * 
     * @param startDate the start date (inclusive)
     * @param endDate the end date (inclusive)
     * @return collection of cancelled visits
     */
    Collection<Visit> findCancelledVisitsByDateRange(LocalDate startDate, LocalDate endDate);
    
    /**
     * Finds all cancelled visits for a pet.
     * 
     * @param petId the pet ID
     * @return collection of cancelled visits
     */
    Collection<Visit> findCancelledVisitsByPetId(Integer petId);
    
    /**
     * Bulk cancellation of future visits for a pet.
     * 
     * @param petId the pet ID
     * @param reason the cancellation reason
     * @param cancelledBy the user cancelling the visits
     * @return number of visits cancelled
     */
    int cancelFutureVisitsByPetId(Integer petId, String reason, String cancelledBy);
}
```

## Validation Contracts

### 1. Status Change Validation

```java
package org.springframework.samples.petclinic.validation;

/**
 * Validation interface for pet status changes.
 */
public interface PetStatusValidator {
    
    /**
     * Validates a pet status change request.
     * 
     * @param pet the pet to change
     * @param newStatus the new status
     * @param reason the reason for change
     * @throws PetStatusChangeException if validation fails
     */
    void validateStatusChange(Pet pet, PetStatus newStatus, String reason);
    
    /**
     * Validates that a pet can be deactivated.
     * 
     * @param pet the pet to deactivate
     * @throws PetStatusChangeException if pet cannot be deactivated
     */
    void validateDeactivation(Pet pet);
    
    /**
     * Validates that a pet can be activated.
     * 
     * @param pet the pet to activate
     * @throws PetStatusChangeException if pet cannot be activated
     */
    void validateActivation(Pet pet);
}
```

## Contract Implementation Notes

### Transaction Boundaries

All service methods that modify data must be annotated with `@Transactional`:
- Status change operations require read-write transactions
- Query operations can use read-only transactions
- Bulk operations should use appropriate isolation levels

### Error Handling

Service implementations must handle:
- Entity not found scenarios
- Concurrent modification conflicts
- Business rule violations
- Database constraint violations

### Audit Trail

All status changes must:
- Record timestamp of change
- Capture user identity
- Store reason for change
- Maintain immutable audit history

### Performance Considerations

Repository implementations should:
- Use appropriate database indexes
- Implement pagination for large result sets
- Optimize queries for common use cases
- Cache frequently accessed data

These contracts provide a comprehensive interface definition for pet status management functionality while maintaining compatibility with the existing Spring PetClinic architecture.
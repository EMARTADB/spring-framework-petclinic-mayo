# Quickstart Guide: Pet Status Management Implementation

**Feature**: 001-pet-status  
**Date**: 2026-05-06  
**Estimated Implementation Time**: 2-3 days

## Overview

This quickstart guide provides step-by-step instructions for implementing the Active/Inactive Pet Status feature in the Spring PetClinic application. The implementation follows the existing 3-layer architecture and maintains compatibility with all database profiles.

## Prerequisites

- Java 17 or higher
- Maven 3.8+
- Spring PetClinic project cloned and running
- Basic understanding of Spring Framework, JPA, and JSP

## Implementation Phases

### Phase 1: Database Schema Updates (30 minutes)

#### 1.1 Update Database Schemas

**H2 Schema** (`src/main/resources/db/h2/schema.sql`):
```sql
-- Add status column to pets table (after line 51)
ALTER TABLE pets ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE pets ADD COLUMN status_changed_date TIMESTAMP;
ALTER TABLE pets ADD COLUMN status_changed_by VARCHAR(50);

-- Add cancellation columns to visits table (after line 58)
ALTER TABLE visits ADD COLUMN cancelled BOOLEAN DEFAULT FALSE;
ALTER TABLE visits ADD COLUMN cancellation_reason VARCHAR(255);
ALTER TABLE visits ADD COLUMN cancelled_date DATE;
ALTER TABLE visits ADD COLUMN cancelled_by VARCHAR(50);

-- Add performance indexes
CREATE INDEX pets_status_idx ON pets (status);
CREATE INDEX visits_cancelled_idx ON visits (cancelled);
CREATE INDEX visits_future_active_idx ON visits (pet_id, visit_date, cancelled);
```

**MySQL Schema** (`src/main/resources/db/mysql/schema.sql`):
```sql
-- Add the same columns with MySQL syntax (after line 49)
ALTER TABLE pets 
ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN status_changed_date TIMESTAMP NULL,
ADD COLUMN status_changed_by VARCHAR(50);

ALTER TABLE visits 
ADD COLUMN cancelled BOOLEAN DEFAULT FALSE,
ADD COLUMN cancellation_reason VARCHAR(255),
ADD COLUMN cancelled_date DATE,
ADD COLUMN cancelled_by VARCHAR(50);
```

**PostgreSQL Schema** (`src/main/resources/db/postgresql/schema.sql`):
```sql
-- Add the same columns with PostgreSQL syntax (after line 64)
ALTER TABLE pets 
ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN status_changed_date TIMESTAMP,
ADD COLUMN status_changed_by VARCHAR(50);

ALTER TABLE visits 
ADD COLUMN cancelled BOOLEAN DEFAULT FALSE,
ADD COLUMN cancellation_reason VARCHAR(255),
ADD COLUMN cancelled_date DATE,
ADD COLUMN cancelled_by VARCHAR(50);
```

#### 1.2 Update Sample Data

**H2 Data** (`src/main/resources/db/h2/data.sql`):
```sql
-- Update existing pets to have ACTIVE status (add after existing INSERT statements)
UPDATE pets SET status = 'ACTIVE' WHERE status IS NULL;
UPDATE visits SET cancelled = FALSE WHERE cancelled IS NULL;
```

### Phase 2: Model Layer Implementation (45 minutes)

#### 2.1 Create PetStatus Enum

**File**: `src/main/java/org/springframework/samples/petclinic/model/PetStatus.java`
```java
package org.springframework.samples.petclinic.model;

/**
 * Enumeration representing the status of a pet in the clinic system.
 */
public enum PetStatus {
    ACTIVE("Active", "Pet is currently active and receiving care"),
    INACTIVE("Inactive", "Pet is no longer active in the system");
    
    private final String displayName;
    private final String description;
    
    PetStatus(String displayName, String description) {
        this.displayName = displayName;
        this.description = description;
    }
    
    public String getDisplayName() {
        return displayName;
    }
    
    public String getDescription() {
        return description;
    }
    
    public static PetStatus getDefault() {
        return ACTIVE;
    }
}
```

#### 2.2 Update Pet Entity

**File**: `src/main/java/org/springframework/samples/petclinic/model/Pet.java`

Add these imports:
```java
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import java.time.LocalDateTime;
```

Add these fields after the `visits` field (around line 61):
```java
@Enumerated(EnumType.STRING)
@Column(name = "status", nullable = false, length = 20)
private PetStatus status = PetStatus.ACTIVE;

@Column(name = "status_changed_date")
private LocalDateTime statusChangedDate;

@Column(name = "status_changed_by", length = 50)
private String statusChangedBy;
```

Add these methods at the end of the class:
```java
public PetStatus getStatus() {
    return this.status;
}

public void setStatus(PetStatus status) {
    this.status = status;
}

public LocalDateTime getStatusChangedDate() {
    return this.statusChangedDate;
}

public void setStatusChangedDate(LocalDateTime statusChangedDate) {
    this.statusChangedDate = statusChangedDate;
}

public String getStatusChangedBy() {
    return this.statusChangedBy;
}

public void setStatusChangedBy(String statusChangedBy) {
    this.statusChangedBy = statusChangedBy;
}

public boolean isActive() {
    return PetStatus.ACTIVE.equals(this.status);
}

public void activate(String changedBy) {
    this.status = PetStatus.ACTIVE;
    this.statusChangedDate = LocalDateTime.now();
    this.statusChangedBy = changedBy;
}

public void deactivate(String changedBy) {
    this.status = PetStatus.INACTIVE;
    this.statusChangedDate = LocalDateTime.now();
    this.statusChangedBy = changedBy;
}

public List<Visit> getFutureVisits() {
    LocalDate today = LocalDate.now();
    return getVisits().stream()
        .filter(visit -> visit.getDate().isAfter(today))
        .filter(visit -> !visit.isCancelled())
        .collect(Collectors.toList());
}
```

#### 2.3 Update Visit Entity

**File**: `src/main/java/org/springframework/samples/petclinic/model/Visit.java`

Add these fields after the `pet` field (around line 61):
```java
@Column(name = "cancelled")
private Boolean cancelled = false;

@Column(name = "cancellation_reason")
private String cancellationReason;

@Column(name = "cancelled_date")
private LocalDate cancelledDate;

@Column(name = "cancelled_by", length = 50)
private String cancelledBy;
```

Add these methods at the end of the class:
```java
public Boolean getCancelled() {
    return this.cancelled;
}

public void setCancelled(Boolean cancelled) {
    this.cancelled = cancelled;
}

public String getCancellationReason() {
    return this.cancellationReason;
}

public void setCancellationReason(String cancellationReason) {
    this.cancellationReason = cancellationReason;
}

public LocalDate getCancelledDate() {
    return this.cancelledDate;
}

public void setCancelledDate(LocalDate cancelledDate) {
    this.cancelledDate = cancelledDate;
}

public String getCancelledBy() {
    return this.cancelledBy;
}

public void setCancelledBy(String cancelledBy) {
    this.cancelledBy = cancelledBy;
}

public boolean isCancelled() {
    return Boolean.TRUE.equals(this.cancelled);
}

public boolean isFuture() {
    return this.date != null && this.date.isAfter(LocalDate.now());
}

public void cancel(String reason, String cancelledBy) {
    this.cancelled = true;
    this.cancellationReason = reason;
    this.cancelledDate = LocalDate.now();
    this.cancelledBy = cancelledBy;
}
```

### Phase 3: Repository Layer Implementation (60 minutes)

#### 3.1 Update PetRepository Interface

**File**: `src/main/java/org/springframework/samples/petclinic/repository/PetRepository.java`

Add these methods:
```java
Collection<Pet> findByStatus(PetStatus status);
Collection<Pet> findByOwnerIdAndStatus(Integer ownerId, PetStatus status);
long countByStatus(PetStatus status);
```

#### 3.2 Update Spring Data JPA Implementation

**File**: `src/main/java/org/springframework/samples/petclinic/repository/springdatajpa/SpringDataPetRepository.java`

Add these query methods:
```java
@Query("SELECT p FROM Pet p WHERE p.status = :status")
List<Pet> findByStatus(@Param("status") PetStatus status);

@Query("SELECT p FROM Pet p WHERE p.owner.id = :ownerId AND p.status = :status")
List<Pet> findByOwnerIdAndStatus(@Param("ownerId") Integer ownerId, @Param("status") PetStatus status);

@Query("SELECT COUNT(p) FROM Pet p WHERE p.status = :status")
long countByStatus(@Param("status") PetStatus status);
```

#### 3.3 Update JPA Implementation

**File**: `src/main/java/org/springframework/samples/petclinic/repository/jpa/JpaPetRepositoryImpl.java`

Add these methods:
```java
@Override
public Collection<Pet> findByStatus(PetStatus status) {
    Query query = this.em.createQuery("SELECT p FROM Pet p WHERE p.status = :status");
    query.setParameter("status", status);
    return query.getResultList();
}

@Override
public Collection<Pet> findByOwnerIdAndStatus(Integer ownerId, PetStatus status) {
    Query query = this.em.createQuery("SELECT p FROM Pet p WHERE p.owner.id = :ownerId AND p.status = :status");
    query.setParameter("ownerId", ownerId);
    query.setParameter("status", status);
    return query.getResultList();
}

@Override
public long countByStatus(PetStatus status) {
    Query query = this.em.createQuery("SELECT COUNT(p) FROM Pet p WHERE p.status = :status");
    query.setParameter("status", status);
    return (Long) query.getSingleResult();
}
```

#### 3.4 Update JDBC Implementation

**File**: `src/main/java/org/springframework/samples/petclinic/repository/jdbc/JdbcPetRepositoryImpl.java`

Add these methods:
```java
@Override
public Collection<Pet> findByStatus(PetStatus status) {
    return this.jdbcClient
        .sql("SELECT id, name, birth_date, type_id, owner_id, status FROM pets WHERE status = :status")
        .param("status", status.name())
        .query(new JdbcPetRowMapper())
        .list();
}

@Override
public Collection<Pet> findByOwnerIdAndStatus(Integer ownerId, PetStatus status) {
    return this.jdbcClient
        .sql("SELECT id, name, birth_date, type_id, owner_id, status FROM pets WHERE owner_id = :ownerId AND status = :status")
        .param("ownerId", ownerId)
        .param("status", status.name())
        .query(new JdbcPetRowMapper())
        .list();
}

@Override
public long countByStatus(PetStatus status) {
    return this.jdbcClient
        .sql("SELECT COUNT(*) FROM pets WHERE status = :status")
        .param("status", status.name())
        .query(Long.class)
        .single();
}
```

Update the `JdbcPetRowMapper` to handle the status field:
```java
// In the mapRow method, add after setting owner:
pet.setStatus(PetStatus.valueOf(rs.getString("status")));
```

### Phase 4: Service Layer Implementation (45 minutes)

#### 4.1 Update ClinicService Interface

**File**: `src/main/java/org/springframework/samples/petclinic/service/ClinicService.java`

Add these methods:
```java
void changePetStatus(int petId, PetStatus newStatus, String reason, String changedBy);
Collection<Pet> findPetsByStatus(PetStatus status);
Collection<Pet> findActivePets();
Collection<Pet> findPetsByOwnerAndStatus(int ownerId, PetStatus status);
```

#### 4.2 Update ClinicServiceImpl

**File**: `src/main/java/org/springframework/samples/petclinic/service/ClinicServiceImpl.java`

Add these methods:
```java
@Override
@Transactional
public void changePetStatus(int petId, PetStatus newStatus, String reason, String changedBy) {
    Pet pet = this.petRepository.findById(petId);
    if (pet == null) {
        throw new EntityNotFoundException("Pet not found with id: " + petId);
    }
    
    if (pet.getStatus() == newStatus) {
        throw new IllegalStateException("Pet already has status: " + newStatus.getDisplayName());
    }
    
    // Change status
    if (newStatus == PetStatus.ACTIVE) {
        pet.activate(changedBy);
    } else {
        pet.deactivate(changedBy);
        
        // Cancel future visits
        List<Visit> futureVisits = pet.getFutureVisits();
        for (Visit visit : futureVisits) {
            visit.cancel("Pet deactivated: " + reason, "SYSTEM");
            this.visitRepository.save(visit);
        }
    }
    
    this.petRepository.save(pet);
}

@Override
@Transactional(readOnly = true)
public Collection<Pet> findPetsByStatus(PetStatus status) {
    return this.petRepository.findByStatus(status);
}

@Override
@Transactional(readOnly = true)
public Collection<Pet> findActivePets() {
    return this.petRepository.findByStatus(PetStatus.ACTIVE);
}

@Override
@Transactional(readOnly = true)
public Collection<Pet> findPetsByOwnerAndStatus(int ownerId, PetStatus status) {
    return this.petRepository.findByOwnerIdAndStatus(ownerId, status);
}
```

### Phase 5: Controller Layer Implementation (60 minutes)

#### 5.1 Update PetController

**File**: `src/main/java/org/springframework/samples/petclinic/web/PetController.java`

Add these methods:
```java
@PostMapping(value = "/owners/{ownerId}/pets/{petId}/activate")
public String activatePet(@PathVariable("ownerId") int ownerId, 
                         @PathVariable("petId") int petId,
                         @RequestParam("reason") String reason,
                         RedirectAttributes redirectAttributes) {
    try {
        this.clinicService.changePetStatus(petId, PetStatus.ACTIVE, reason, "STAFF");
        redirectAttributes.addFlashAttribute("message", "Pet has been activated successfully.");
    } catch (Exception e) {
        redirectAttributes.addFlashAttribute("error", "Failed to activate pet: " + e.getMessage());
    }
    return "redirect:/owners/" + ownerId;
}

@PostMapping(value = "/owners/{ownerId}/pets/{petId}/deactivate")
public String deactivatePet(@PathVariable("ownerId") int ownerId, 
                           @PathVariable("petId") int petId,
                           @RequestParam("reason") String reason,
                           RedirectAttributes redirectAttributes) {
    try {
        this.clinicService.changePetStatus(petId, PetStatus.INACTIVE, reason, "STAFF");
        redirectAttributes.addFlashAttribute("message", "Pet has been deactivated successfully.");
    } catch (Exception e) {
        redirectAttributes.addFlashAttribute("error", "Failed to deactivate pet: " + e.getMessage());
    }
    return "redirect:/owners/" + ownerId;
}
```

#### 5.2 Update OwnerController

**File**: `src/main/java/org/springframework/samples/petclinic/web/OwnerController.java`

Update the `showOwner` method to support status filtering:
```java
@GetMapping("/owners/{ownerId}")
public String showOwner(@PathVariable("ownerId") int ownerId, 
                       @RequestParam(value = "status", defaultValue = "ACTIVE") String statusFilter,
                       Model model) {
    Owner owner = this.clinicService.findOwnerById(ownerId);
    if (owner == null) {
        return "redirect:/owners/find";
    }
    
    // Filter pets by status
    Collection<Pet> pets;
    if ("ALL".equals(statusFilter)) {
        pets = owner.getPets();
    } else {
        PetStatus status = PetStatus.valueOf(statusFilter);
        pets = this.clinicService.findPetsByOwnerAndStatus(ownerId, status);
    }
    
    model.addAttribute("owner", owner);
    model.addAttribute("pets", pets);
    model.addAttribute("statusFilter", statusFilter);
    return "owners/ownerDetails";
}
```

### Phase 6: View Layer Implementation (90 minutes)

#### 6.1 Update Owner Details View

**File**: `src/main/webapp/WEB-INF/jsp/owners/ownerDetails.jsp`

Add status filter dropdown after the owner information (around line 30):
```jsp
<!-- Status Filter -->
<div class="row">
    <div class="col-md-12">
        <form method="get" class="form-inline mb-3">
            <label for="status" class="mr-2">Show pets:</label>
            <select name="status" id="status" class="form-control mr-2" onchange="this.form.submit()">
                <option value="ACTIVE" ${statusFilter == 'ACTIVE' ? 'selected' : ''}>Active Only</option>
                <option value="INACTIVE" ${statusFilter == 'INACTIVE' ? 'selected' : ''}>Inactive Only</option>
                <option value="ALL" ${statusFilter == 'ALL' ? 'selected' : ''}>All Pets</option>
            </select>
        </form>
    </div>
</div>
```

Update the pets table to show status and action buttons (around line 50):
```jsp
<table class="table table-striped">
    <thead>
        <tr>
            <th>Name</th>
            <th>Birth Date</th>
            <th>Type</th>
            <th>Status</th>
            <th>Actions</th>
        </tr>
    </thead>
    <tbody>
        <c:forEach var="pet" items="${pets}">
            <tr>
                <td>
                    <spring:url value="/owners/{ownerId}/pets/{petId}" var="petUrl">
                        <spring:param name="ownerId" value="${owner.id}"/>
                        <spring:param name="petId" value="${pet.id}"/>
                    </spring:url>
                    <a href="${fn:escapeXml(petUrl)}"><c:out value="${pet.name}"/></a>
                </td>
                <td><petclinic:localDate date="${pet.birthDate}" pattern="yyyy-MM-dd"/></td>
                <td><c:out value="${pet.type.name}"/></td>
                <td>
                    <span class="badge ${pet.active ? 'badge-success' : 'badge-secondary'}">
                        <c:out value="${pet.status.displayName}"/>
                    </span>
                </td>
                <td>
                    <c:if test="${pet.active}">
                        <button type="button" class="btn btn-sm btn-warning" 
                                onclick="showDeactivateModal(${pet.id}, '${pet.name}')">
                            Deactivate
                        </button>
                    </c:if>
                    <c:if test="${!pet.active}">
                        <button type="button" class="btn btn-sm btn-success" 
                                onclick="showActivateModal(${pet.id}, '${pet.name}')">
                            Activate
                        </button>
                    </c:if>
                </td>
            </tr>
        </c:forEach>
    </tbody>
</table>
```

Add modal dialogs at the end of the file:
```jsp
<!-- Deactivate Modal -->
<div class="modal fade" id="deactivateModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <form id="deactivateForm" method="post">
                <div class="modal-header">
                    <h5 class="modal-title">Deactivate Pet</h5>
                    <button type="button" class="close" data-dismiss="modal">&times;</button>
                </div>
                <div class="modal-body">
                    <p>Are you sure you want to deactivate <strong id="deactivatePetName"></strong>?</p>
                    <p class="text-warning">This will cancel all future visits for this pet.</p>
                    <div class="form-group">
                        <label for="deactivateReason">Reason for deactivation:</label>
                        <input type="text" class="form-control" id="deactivateReason" name="reason" required>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-warning">Deactivate Pet</button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Activate Modal -->
<div class="modal fade" id="activateModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <form id="activateForm" method="post">
                <div class="modal-header">
                    <h5 class="modal-title">Activate Pet</h5>
                    <button type="button" class="close" data-dismiss="modal">&times;</button>
                </div>
                <div class="modal-body">
                    <p>Are you sure you want to activate <strong id="activatePetName"></strong>?</p>
                    <div class="form-group">
                        <label for="activateReason">Reason for activation:</label>
                        <input type="text" class="form-control" id="activateReason" name="reason" required>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-success">Activate Pet</button>
                </div>
            </form>
        </div>
    </div>
</div>

<script>
function showDeactivateModal(petId, petName) {
    document.getElementById('deactivatePetName').textContent = petName;
    document.getElementById('deactivateForm').action = '/owners/${owner.id}/pets/' + petId + '/deactivate';
    $('#deactivateModal').modal('show');
}

function showActivateModal(petId, petName) {
    document.getElementById('activatePetName').textContent = petName;
    document.getElementById('activateForm').action = '/owners/${owner.id}/pets/' + petId + '/activate';
    $('#activateModal').modal('show');
}
</script>
```

### Phase 7: Testing (60 minutes)

#### 7.1 Create Unit Tests

**File**: `src/test/java/org/springframework/samples/petclinic/model/PetStatusTests.java`
```java
package org.springframework.samples.petclinic.model;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class PetStatusTests {
    
    @Test
    void testPetDefaultStatus() {
        Pet pet = new Pet();
        assertThat(pet.getStatus()).isEqualTo(PetStatus.ACTIVE);
        assertThat(pet.isActive()).isTrue();
    }
    
    @Test
    void testPetActivation() {
        Pet pet = new Pet();
        pet.deactivate("Test deactivation");
        assertThat(pet.isActive()).isFalse();
        
        pet.activate("Test activation");
        assertThat(pet.isActive()).isTrue();
        assertThat(pet.getStatusChangedBy()).isEqualTo("Test activation");
    }
    
    @Test
    void testPetStatusEnum() {
        assertThat(PetStatus.getDefault()).isEqualTo(PetStatus.ACTIVE);
        assertThat(PetStatus.ACTIVE.getDisplayName()).isEqualTo("Active");
        assertThat(PetStatus.INACTIVE.getDisplayName()).isEqualTo("Inactive");
    }
}
```

#### 7.2 Create Service Tests

**File**: `src/test/java/org/springframework/samples/petclinic/service/ClinicServicePetStatusTests.java`
```java
package org.springframework.samples.petclinic.service;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("spring-data-jpa")
class ClinicServicePetStatusTests extends AbstractClinicServiceTests {
    
    @Test
    @Transactional
    void shouldChangePetStatus() {
        Pet pet = this.clinicService.findPetById(1);
        assertThat(pet.isActive()).isTrue();
        
        this.clinicService.changePetStatus(1, PetStatus.INACTIVE, "Test deactivation", "TEST_USER");
        
        Pet updatedPet = this.clinicService.findPetById(1);
        assertThat(updatedPet.isActive()).isFalse();
        assertThat(updatedPet.getStatusChangedBy()).isEqualTo("TEST_USER");
    }
    
    @Test
    @Transactional
    void shouldFindPetsByStatus() {
        Collection<Pet> activePets = this.clinicService.findPetsByStatus(PetStatus.ACTIVE);
        assertThat(activePets).isNotEmpty();
        assertThat(activePets).allMatch(Pet::isActive);
    }
}
```

### Phase 8: Build and Test (30 minutes)

#### 8.1 Run Tests
```bash
# Run all tests
mvn test

# Run specific test profiles
mvn test -Dspring.profiles.active=spring-data-jpa
mvn test -Dspring.profiles.active=jpa
mvn test -Dspring.profiles.active=jdbc
```

#### 8.2 Start Application
```bash
# Start with H2 database
mvn spring-boot:run

# Start with MySQL (if configured)
mvn spring-boot:run -Dspring.profiles.active=mysql

# Start with PostgreSQL (if configured)
mvn spring-boot:run -Dspring.profiles.active=postgresql
```

#### 8.3 Verify Implementation

1. **Navigate to**: http://localhost:8080
2. **Find an owner**: Click "Find owners" and search
3. **View owner details**: Click on an owner
4. **Test status filtering**: Use the status dropdown
5. **Test status changes**: Try activating/deactivating pets
6. **Verify database**: Check that status changes are persisted

## Common Issues and Solutions

### Issue 1: Database Schema Not Updated
**Solution**: Ensure you've updated all three database schema files (H2, MySQL, PostgreSQL) and restarted the application.

### Issue 2: Enum Mapping Errors
**Solution**: Verify that the `@Enumerated(EnumType.STRING)` annotation is present and the database column is VARCHAR, not INTEGER.

### Issue 3: Missing Dependencies
**Solution**: Ensure you have the correct Spring Boot and JPA dependencies in your `pom.xml`.

### Issue 4: JSP Not Rendering
**Solution**: Clear your browser cache and ensure the JSP files are in the correct directory structure.

## Next Steps

After completing this implementation:

1. **Add more comprehensive tests** for edge cases
2. **Implement audit logging** for status changes
3. **Add email notifications** for cancelled visits
4. **Create reporting features** for pet status statistics
5. **Add bulk operations** for managing multiple pets

## Performance Considerations

- **Database Indexes**: The implementation includes indexes for common queries
- **Lazy Loading**: Consider fetch strategies for large pet collections
- **Caching**: Implement caching for frequently accessed pet status data
- **Pagination**: Add pagination for large owner/pet lists

This quickstart guide provides a complete, working implementation of the pet status management feature that integrates seamlessly with the existing Spring PetClinic architecture.
# Web Layer Contracts: Pet Status Management

**Feature**: 001-pet-status  
**Contract Type**: Controller Interface  
**Date**: 2026-05-06

## Overview

This document defines the web layer contracts for pet status management functionality. These contracts specify the HTTP endpoints, request/response formats, and controller interfaces for managing pet status through the web interface.

## Controller Endpoints

### 1. Pet Status Management Endpoints

```java
package org.springframework.samples.petclinic.web;

/**
 * Controller endpoints for pet status management.
 * Extends existing PetController with status management capabilities.
 */
@Controller
@RequestMapping("/owners/{ownerId}/pets/{petId}")
public class PetStatusController {
    
    /**
     * Shows the pet status change form.
     * 
     * GET /owners/{ownerId}/pets/{petId}/status
     * 
     * @param ownerId the owner ID
     * @param petId the pet ID
     * @param model the model for the view
     * @return view name for status change form
     */
    @GetMapping("/status")
    public String showStatusChangeForm(@PathVariable("ownerId") int ownerId,
                                     @PathVariable("petId") int petId,
                                     Model model);
    
    /**
     * Processes pet status change request.
     * 
     * POST /owners/{ownerId}/pets/{petId}/status
     * 
     * @param ownerId the owner ID
     * @param petId the pet ID
     * @param statusChangeRequest the status change request
     * @param result binding result for validation
     * @param redirectAttributes attributes for redirect
     * @return redirect to owner details or form with errors
     */
    @PostMapping("/status")
    public String processStatusChange(@PathVariable("ownerId") int ownerId,
                                    @PathVariable("petId") int petId,
                                    @Valid @ModelAttribute PetStatusChangeRequest statusChangeRequest,
                                    BindingResult result,
                                    RedirectAttributes redirectAttributes);
    
    /**
     * Activates a pet (convenience endpoint).
     * 
     * POST /owners/{ownerId}/pets/{petId}/activate
     * 
     * @param ownerId the owner ID
     * @param petId the pet ID
     * @param reason the reason for activation
     * @param redirectAttributes attributes for redirect
     * @return redirect to owner details
     */
    @PostMapping("/activate")
    public String activatePet(@PathVariable("ownerId") int ownerId,
                            @PathVariable("petId") int petId,
                            @RequestParam("reason") String reason,
                            RedirectAttributes redirectAttributes);
    
    /**
     * Deactivates a pet (convenience endpoint).
     * 
     * POST /owners/{ownerId}/pets/{petId}/deactivate
     * 
     * @param ownerId the owner ID
     * @param petId the pet ID
     * @param reason the reason for deactivation
     * @param redirectAttributes attributes for redirect
     * @return redirect to owner details
     */
    @PostMapping("/deactivate")
    public String deactivatePet(@PathVariable("ownerId") int ownerId,
                              @PathVariable("petId") int petId,
                              @RequestParam("reason") String reason,
                              RedirectAttributes redirectAttributes);
}
```

### 2. Pet Filtering Endpoints

```java
package org.springframework.samples.petclinic.web;

/**
 * Controller endpoints for pet filtering by status.
 * Extends existing OwnerController with status filtering capabilities.
 */
@Controller
@RequestMapping("/owners")
public class PetFilterController {
    
    /**
     * Shows owner details with pet status filtering.
     * 
     * GET /owners/{ownerId}?status={status}
     * 
     * @param ownerId the owner ID
     * @param status optional status filter (ACTIVE, INACTIVE, ALL)
     * @param model the model for the view
     * @return view name for owner details
     */
    @GetMapping("/{ownerId}")
    public String showOwner(@PathVariable("ownerId") int ownerId,
                          @RequestParam(value = "status", defaultValue = "ACTIVE") String status,
                          Model model);
    
    /**
     * Shows pets by status for an owner.
     * 
     * GET /owners/{ownerId}/pets/active
     * GET /owners/{ownerId}/pets/inactive
     * GET /owners/{ownerId}/pets/all
     * 
     * @param ownerId the owner ID
     * @param status the status filter
     * @param model the model for the view
     * @return view name for pet list
     */
    @GetMapping("/{ownerId}/pets/{status}")
    public String showPetsByStatus(@PathVariable("ownerId") int ownerId,
                                 @PathVariable("status") String status,
                                 Model model);
    
    /**
     * Shows global pet status summary.
     * 
     * GET /pets/status-summary
     * 
     * @param model the model for the view
     * @return view name for status summary
     */
    @GetMapping("/pets/status-summary")
    public String showPetStatusSummary(Model model);
}
```

### 3. Visit Cancellation Endpoints

```java
package org.springframework.samples.petclinic.web;

/**
 * Controller endpoints for managing cancelled visits.
 */
@Controller
@RequestMapping("/visits")
public class VisitCancellationController {
    
    /**
     * Shows cancelled visits for a pet.
     * 
     * GET /visits/cancelled/pet/{petId}
     * 
     * @param petId the pet ID
     * @param model the model for the view
     * @return view name for cancelled visits
     */
    @GetMapping("/cancelled/pet/{petId}")
    public String showCancelledVisitsForPet(@PathVariable("petId") int petId,
                                          Model model);
    
    /**
     * Shows all cancelled visits within a date range.
     * 
     * GET /visits/cancelled?startDate={start}&endDate={end}
     * 
     * @param startDate optional start date filter
     * @param endDate optional end date filter
     * @param model the model for the view
     * @return view name for cancelled visits list
     */
    @GetMapping("/cancelled")
    public String showCancelledVisits(@RequestParam(value = "startDate", required = false) 
                                    @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
                                    @RequestParam(value = "endDate", required = false)
                                    @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
                                    Model model);
}
```

## Request/Response Objects

### 1. Pet Status Change Request

```java
package org.springframework.samples.petclinic.web.dto;

import org.springframework.samples.petclinic.model.PetStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;

/**
 * Request object for pet status changes.
 */
public class PetStatusChangeRequest {
    
    @NotNull(message = "Status is required")
    private PetStatus newStatus;
    
    @NotBlank(message = "Reason is required")
    private String reason;
    
    private boolean confirmCancellation = false;
    
    public PetStatusChangeRequest() {}
    
    public PetStatusChangeRequest(PetStatus newStatus, String reason) {
        this.newStatus = newStatus;
        this.reason = reason;
    }
    
    /**
     * Gets the new status to set.
     * 
     * @return the new pet status
     */
    public PetStatus getNewStatus() {
        return newStatus;
    }
    
    public void setNewStatus(PetStatus newStatus) {
        this.newStatus = newStatus;
    }
    
    /**
     * Gets the reason for the status change.
     * 
     * @return the reason
     */
    public String getReason() {
        return reason;
    }
    
    public void setReason(String reason) {
        this.reason = reason;
    }
    
    /**
     * Gets whether user confirmed visit cancellation.
     * 
     * @return true if user confirmed cancellation
     */
    public boolean isConfirmCancellation() {
        return confirmCancellation;
    }
    
    public void setConfirmCancellation(boolean confirmCancellation) {
        this.confirmCancellation = confirmCancellation;
    }
}
```

### 2. Pet Status Filter Request

```java
package org.springframework.samples.petclinic.web.dto;

/**
 * Request object for pet status filtering.
 */
public class PetStatusFilterRequest {
    
    private String status = "ACTIVE"; // Default to active pets
    private String sortBy = "name";
    private String sortOrder = "asc";
    
    public PetStatusFilterRequest() {}
    
    /**
     * Gets the status filter.
     * 
     * @return status filter (ACTIVE, INACTIVE, ALL)
     */
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    /**
     * Gets the sort field.
     * 
     * @return sort field name
     */
    public String getSortBy() {
        return sortBy;
    }
    
    public void setSortBy(String sortBy) {
        this.sortBy = sortBy;
    }
    
    /**
     * Gets the sort order.
     * 
     * @return sort order (asc, desc)
     */
    public String getSortOrder() {
        return sortOrder;
    }
    
    public void setSortOrder(String sortOrder) {
        this.sortOrder = sortOrder;
    }
    
    /**
     * Checks if showing all pets.
     * 
     * @return true if showing all pets
     */
    public boolean isShowingAll() {
        return "ALL".equalsIgnoreCase(status);
    }
    
    /**
     * Checks if showing only active pets.
     * 
     * @return true if showing only active pets
     */
    public boolean isShowingActive() {
        return "ACTIVE".equalsIgnoreCase(status);
    }
    
    /**
     * Checks if showing only inactive pets.
     * 
     * @return true if showing only inactive pets
     */
    public boolean isShowingInactive() {
        return "INACTIVE".equalsIgnoreCase(status);
    }
}
```

## Response Objects

### 1. Pet Status Change Response

```java
package org.springframework.samples.petclinic.web.dto;

import org.springframework.samples.petclinic.model.Visit;
import java.util.List;

/**
 * Response object for pet status change operations.
 */
public class PetStatusChangeResponse {
    
    private boolean success;
    private String message;
    private String petName;
    private String newStatus;
    private List<Visit> cancelledVisits;
    private int cancelledVisitCount;
    
    public PetStatusChangeResponse(boolean success, String message) {
        this.success = success;
        this.message = message;
    }
    
    /**
     * Creates a successful response.
     * 
     * @param petName the pet name
     * @param newStatus the new status
     * @param cancelledVisits list of cancelled visits
     * @return success response
     */
    public static PetStatusChangeResponse success(String petName, String newStatus, 
                                                List<Visit> cancelledVisits) {
        PetStatusChangeResponse response = new PetStatusChangeResponse(true, 
            String.format("Pet '%s' status changed to %s", petName, newStatus));
        response.petName = petName;
        response.newStatus = newStatus;
        response.cancelledVisits = cancelledVisits;
        response.cancelledVisitCount = cancelledVisits != null ? cancelledVisits.size() : 0;
        return response;
    }
    
    /**
     * Creates an error response.
     * 
     * @param message the error message
     * @return error response
     */
    public static PetStatusChangeResponse error(String message) {
        return new PetStatusChangeResponse(false, message);
    }
    
    // Getters and setters...
    
    public boolean isSuccess() {
        return success;
    }
    
    public String getMessage() {
        return message;
    }
    
    public String getPetName() {
        return petName;
    }
    
    public String getNewStatus() {
        return newStatus;
    }
    
    public List<Visit> getCancelledVisits() {
        return cancelledVisits;
    }
    
    public int getCancelledVisitCount() {
        return cancelledVisitCount;
    }
    
    public boolean hasCancelledVisits() {
        return cancelledVisitCount > 0;
    }
}
```

## Form Validation

### 1. Pet Status Change Validator

```java
package org.springframework.samples.petclinic.web.validation;

import org.springframework.samples.petclinic.web.dto.PetStatusChangeRequest;
import org.springframework.validation.Errors;
import org.springframework.validation.Validator;

/**
 * Validator for pet status change requests.
 */
@Component
public class PetStatusChangeValidator implements Validator {
    
    @Override
    public boolean supports(Class<?> clazz) {
        return PetStatusChangeRequest.class.isAssignableFrom(clazz);
    }
    
    @Override
    public void validate(Object target, Errors errors) {
        PetStatusChangeRequest request = (PetStatusChangeRequest) target;
        
        // Validate status
        if (request.getNewStatus() == null) {
            errors.rejectValue("newStatus", "required", "Status is required");
        }
        
        // Validate reason
        if (request.getReason() == null || request.getReason().trim().isEmpty()) {
            errors.rejectValue("reason", "required", "Reason is required");
        } else if (request.getReason().length() > 255) {
            errors.rejectValue("reason", "too.long", "Reason must be less than 255 characters");
        }
    }
}
```

## Model Attributes

### 1. Common Model Attributes

```java
/**
 * Common model attributes for pet status views.
 */
public class PetStatusModelAttributes {
    
    /**
     * Adds pet status options to the model.
     * 
     * @param model the model to add attributes to
     */
    public static void addStatusOptions(Model model) {
        model.addAttribute("statusOptions", Arrays.asList(
            new StatusOption("ACTIVE", "Active", "Pet is currently active"),
            new StatusOption("INACTIVE", "Inactive", "Pet is no longer active"),
            new StatusOption("ALL", "All", "Show all pets regardless of status")
        ));
    }
    
    /**
     * Adds pet status summary to the model.
     * 
     * @param model the model to add attributes to
     * @param summary the status summary
     */
    public static void addStatusSummary(Model model, PetStatusSummary summary) {
        model.addAttribute("statusSummary", summary);
        model.addAttribute("activePets", summary.getActivePets());
        model.addAttribute("inactivePets", summary.getInactivePets());
        model.addAttribute("totalPets", summary.getTotalPets());
        model.addAttribute("activePercentage", String.format("%.1f", summary.getActivePercentage()));
        model.addAttribute("inactivePercentage", String.format("%.1f", summary.getInactivePercentage()));
    }
    
    /**
     * Status option for dropdowns and forms.
     */
    public static class StatusOption {
        private final String value;
        private final String label;
        private final String description;
        
        public StatusOption(String value, String label, String description) {
            this.value = value;
            this.label = label;
            this.description = description;
        }
        
        // Getters...
        public String getValue() { return value; }
        public String getLabel() { return label; }
        public String getDescription() { return description; }
    }
}
```

## Error Handling

### 1. Pet Status Exception Handler

```java
package org.springframework.samples.petclinic.web.exception;

import org.springframework.samples.petclinic.service.exception.PetStatusAlreadySetException;
import org.springframework.samples.petclinic.service.exception.PetStatusChangeException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

/**
 * Exception handler for pet status operations.
 */
@ControllerAdvice
public class PetStatusExceptionHandler {
    
    /**
     * Handles pet status already set exceptions.
     * 
     * @param ex the exception
     * @param redirectAttributes redirect attributes
     * @return redirect view
     */
    @ExceptionHandler(PetStatusAlreadySetException.class)
    public String handlePetStatusAlreadySet(PetStatusAlreadySetException ex,
                                          RedirectAttributes redirectAttributes) {
        redirectAttributes.addFlashAttribute("error", ex.getMessage());
        return "redirect:/owners/" + extractOwnerIdFromException(ex);
    }
    
    /**
     * Handles pet status change exceptions.
     * 
     * @param ex the exception
     * @param redirectAttributes redirect attributes
     * @return redirect view
     */
    @ExceptionHandler(PetStatusChangeException.class)
    public String handlePetStatusChange(PetStatusChangeException ex,
                                      RedirectAttributes redirectAttributes) {
        redirectAttributes.addFlashAttribute("error", "Status change failed: " + ex.getMessage());
        return "redirect:/owners/" + extractOwnerIdFromException(ex);
    }
    
    private int extractOwnerIdFromException(Exception ex) {
        // Implementation to extract owner ID from exception context
        // This would typically be stored in the exception or retrieved from the pet
        return 1; // Placeholder
    }
}
```

## Security Contracts

### 1. Pet Status Security

```java
package org.springframework.samples.petclinic.web.security;

/**
 * Security interface for pet status operations.
 */
public interface PetStatusSecurity {
    
    /**
     * Checks if the current user can change pet status.
     * 
     * @param petId the pet ID
     * @return true if user can change status
     */
    boolean canChangePetStatus(int petId);
    
    /**
     * Checks if the current user can view inactive pets.
     * 
     * @return true if user can view inactive pets
     */
    boolean canViewInactivePets();
    
    /**
     * Checks if the current user can view cancelled visits.
     * 
     * @return true if user can view cancelled visits
     */
    boolean canViewCancelledVisits();
    
    /**
     * Gets the current user identifier for audit purposes.
     * 
     * @return current user identifier
     */
    String getCurrentUser();
}
```

## URL Patterns

### 1. RESTful URL Structure

```
# Pet Status Management
GET    /owners/{ownerId}/pets/{petId}/status           # Show status change form
POST   /owners/{ownerId}/pets/{petId}/status           # Process status change
POST   /owners/{ownerId}/pets/{petId}/activate         # Quick activate
POST   /owners/{ownerId}/pets/{petId}/deactivate       # Quick deactivate

# Pet Filtering
GET    /owners/{ownerId}?status={status}               # Owner details with filter
GET    /owners/{ownerId}/pets/active                   # Active pets only
GET    /owners/{ownerId}/pets/inactive                 # Inactive pets only
GET    /owners/{ownerId}/pets/all                      # All pets

# Visit Cancellation
GET    /visits/cancelled                               # All cancelled visits
GET    /visits/cancelled/pet/{petId}                   # Cancelled visits for pet

# Status Summary
GET    /pets/status-summary                            # Global status summary
```

### 2. AJAX Endpoints (Optional)

```
# AJAX API for dynamic updates
GET    /api/pets/{petId}/status                        # Get current status
POST   /api/pets/{petId}/status                        # Change status (AJAX)
GET    /api/owners/{ownerId}/pets/count                # Get pet counts by status
GET    /api/visits/cancelled/count                     # Get cancelled visit count
```

These web layer contracts provide a comprehensive interface definition for pet status management through the web interface while maintaining RESTful principles and following Spring MVC best practices.
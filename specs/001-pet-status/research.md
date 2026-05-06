# Research Report: Active/Inactive Pet Status Implementation

**Feature**: 001-pet-status  
**Date**: 2026-05-06  
**Research Phase**: Phase 0 - Technical Investigation

## Research Summary

This document consolidates research findings for implementing active/inactive pet status management in the Spring PetClinic application. The research covers audit trail implementation, status enum patterns, and automatic future visit cancellation mechanisms.

## 1. JPA Audit Trail Implementation

### Decision: Spring Data JPA Auditing with Custom Base Entity

**Rationale**: Spring Data JPA auditing provides a clean, annotation-driven approach that integrates seamlessly with the existing Spring PetClinic architecture without requiring major framework changes.

**Implementation Approach**:
- Create an `AuditableEntity` base class extending `BaseEntity`
- Use `@EntityListeners(AuditingEntityListener.class)` for automatic audit field population
- Leverage `@CreatedDate`, `@LastModifiedDate`, `@CreatedBy`, `@LastModifiedBy` annotations
- Configure `AuditorAware` bean to capture current user context

**Alternatives Considered**:
- **JPA @PrePersist/@PreUpdate**: More manual approach, requires custom logic in each entity
- **Hibernate Envers**: Full audit history tracking, but overkill for simple status change tracking
- **Custom interceptors**: More complex implementation, harder to maintain

**Key Benefits**:
- Minimal code changes to existing entities
- Automatic timestamp and user tracking
- Consistent across all database profiles (H2, MySQL, PostgreSQL)
- Follows Spring Data JPA best practices

## 2. Pet Status Enum Implementation

### Decision: @Enumerated(EnumType.STRING) with PetStatus Enum

**Rationale**: STRING enumeration provides database readability, evolution safety, and cross-database compatibility while maintaining type safety in Java code.

**Implementation Details**:
```java
public enum PetStatus {
    ACTIVE("Active", "Pet is currently active and receiving care"),
    INACTIVE("Inactive", "Pet is no longer active in the system");
    
    public static PetStatus getDefault() {
        return ACTIVE;
    }
}
```

**Database Schema**:
- Column: `status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'`
- Values stored as: "ACTIVE", "INACTIVE"
- Default value set at both entity and database levels

**Alternatives Considered**:
- **EnumType.ORDINAL**: Rejected due to fragility with enum reordering and poor readability
- **Boolean active field**: Rejected as less extensible for future status types
- **String status field**: Rejected due to lack of type safety and validation

**Key Benefits**:
- Human-readable database values
- Safe enum evolution (can add new statuses)
- Cross-database compatibility
- Type-safe operations in Java code

## 3. Future Visit Cancellation Strategy

### Decision: Soft Delete with Cancellation Tracking

**Rationale**: Marking visits as cancelled rather than deleting them maintains audit trails, preserves data integrity, and meets the business requirement for staff to see cancelled appointments.

**Implementation Approach**:
- Add cancellation fields to Visit entity: `cancelled`, `cancellationReason`, `cancelledDate`, `cancelledBy`
- Implement automatic cancellation in service layer when pet is deactivated
- Use transactional boundaries to ensure atomicity
- Provide detailed feedback about cancelled visits to users

**Database Query Pattern**:
```sql
-- Find future visits for a pet
SELECT * FROM visits 
WHERE pet_id = ? AND visit_date > CURRENT_DATE 
AND (is_cancelled IS NULL OR is_cancelled = false)

-- Cancel future visits
UPDATE visits SET is_cancelled = true, cancellation_reason = ?, 
cancelled_date = CURRENT_DATE, cancelled_by = ?
WHERE pet_id = ? AND visit_date > CURRENT_DATE 
AND (is_cancelled IS NULL OR is_cancelled = false)
```

**Alternatives Considered**:
- **Physical deletion**: Rejected due to loss of audit trail and business requirement
- **Visit status enum**: Rejected as simpler boolean approach sufficient for current needs
- **Separate cancellation table**: Rejected as unnecessarily complex for this use case

**Key Benefits**:
- Maintains complete audit trail
- Preserves referential integrity
- Supports business requirement for cancelled visit visibility
- Enables future reporting and analysis

## 4. Cross-Database Compatibility

### Decision: Database-Agnostic Implementation

**Research Findings**:
- All three databases (H2, MySQL, PostgreSQL) support VARCHAR columns for enum storage
- CURRENT_DATE function works consistently across all databases
- Boolean columns have consistent behavior across databases
- Default values can be set at both entity and schema levels

**Schema Considerations**:
- Use `VARCHAR(20)` for status fields (consistent across databases)
- Use `BOOLEAN` type for cancelled flags (supported by all target databases)
- Use `DATE` type for date fields (standard SQL type)
- Add appropriate indexes for query performance

## 5. Performance and Scalability

### Research Findings:
- Status filtering queries will benefit from database indexes
- Future visit queries should use compound indexes (pet_id, visit_date, is_cancelled)
- Batch operations for multiple visit cancellations should be considered
- Query performance acceptable for typical clinic sizes (hundreds to thousands of pets)

**Recommended Indexes**:
```sql
CREATE INDEX pets_status_idx ON pets (status);
CREATE INDEX visits_future_active_idx ON visits (pet_id, visit_date, is_cancelled);
CREATE INDEX visits_cancelled_idx ON visits (is_cancelled, cancelled_date);
```

## 6. Integration with Existing Architecture

### Compatibility Assessment:
- **Three-Layer Architecture**: ✅ Implementation follows existing controller → service → repository pattern
- **Spring Framework Standards**: ✅ Uses standard JPA annotations and Spring Data patterns
- **Database Abstraction**: ✅ Works across all supported database profiles
- **Testing Patterns**: ✅ Can leverage existing test infrastructure

### Required Changes:
- **Model Layer**: Extend Pet entity with status field and audit fields
- **Repository Layer**: Add status-based query methods to all three implementations
- **Service Layer**: Add status change methods with transaction management
- **Controller Layer**: Add status change endpoints and filtering
- **View Layer**: Update JSP templates for status display and controls

## 7. Security and Validation

### Security Considerations:
- Status changes should be restricted to authorized users only
- Audit trail captures user identity for accountability
- Input validation prevents invalid status transitions
- Transaction boundaries ensure data consistency

### Validation Strategy:
- Entity-level validation using Bean Validation annotations
- Service-level business rule validation
- Controller-level input validation
- Database constraints for data integrity

## Implementation Readiness

All research questions have been resolved with specific technical approaches identified. The implementation can proceed with confidence that:

1. **Audit Trail**: Spring Data JPA auditing provides robust, maintainable solution
2. **Status Management**: Enum-based approach offers type safety and database compatibility
3. **Visit Cancellation**: Soft delete strategy meets business and technical requirements
4. **Architecture Compliance**: All solutions align with existing Spring PetClinic patterns
5. **Database Support**: Implementation works across all supported database profiles

**Next Phase**: Proceed to Phase 1 (Design & Contracts) with detailed data model and interface specifications.
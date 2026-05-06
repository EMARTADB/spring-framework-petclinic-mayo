/*
 * Copyright 2002-2022 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
package org.springframework.samples.petclinic.model;

/**
 * Enumeration for pet status values.
 * 
 * @author Spring PetClinic Team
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
    
    /**
     * Returns the default status for new pets.
     * @return ACTIVE status
     */
    public static PetStatus getDefault() {
        return ACTIVE;
    }
    
    /**
     * Returns true if this status represents an active pet.
     * @return true if ACTIVE, false otherwise
     */
    public boolean isActive() {
        return this == ACTIVE;
    }
    
    /**
     * Returns true if this status represents an inactive pet.
     * @return true if INACTIVE, false otherwise
     */
    public boolean isInactive() {
        return this == INACTIVE;
    }
}
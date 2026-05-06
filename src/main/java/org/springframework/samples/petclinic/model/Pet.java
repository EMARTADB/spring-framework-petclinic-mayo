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

import org.springframework.format.annotation.DateTimeFormat;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Simple business object representing a pet.
 *
 * @author Ken Krebs
 * @author Juergen Hoeller
 * @author Sam Brannen
 */
@Entity
@Table(name = "pets")
public class Pet extends NamedEntity {

    @Column(name = "birth_date")
    @DateTimeFormat(pattern = "yyyy/MM/dd")
    private LocalDate birthDate;

    @ManyToOne
    @JoinColumn(name = "type_id")
    private PetType type;

    @ManyToOne
    @JoinColumn(name = "owner_id")
    private Owner owner;

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "pet", fetch = FetchType.EAGER)
    private Set<Visit> visits;

    @Column(name = "status")
    @Enumerated(EnumType.STRING)
    @NotNull
    private PetStatus status = PetStatus.ACTIVE;

    @Column(name = "status_changed_date")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime statusChangedDate;

    @Column(name = "status_changed_by")
    private String statusChangedBy;


    public void setBirthDate(LocalDate birthDate) {
        this.birthDate = birthDate;
    }

    public LocalDate getBirthDate() {
        return this.birthDate;
    }

    public PetType getType() {
        return this.type;
    }

    public void setType(PetType type) {
        this.type = type;
    }

    public Owner getOwner() {
        return this.owner;
    }

    protected void setOwner(Owner owner) {
        this.owner = owner;
    }

    protected Set<Visit> getVisitsInternal() {
        if (this.visits == null) {
            this.visits = new HashSet<>();
        }
        return this.visits;
    }

    protected void setVisitsInternal(Set<Visit> visits) {
        this.visits = visits;
    }

    public List<Visit> getVisits() {
        List<Visit> sortedVisits = new ArrayList<>(getVisitsInternal());
        sortedVisits.sort(Comparator.comparing(Visit::getDate).reversed());
        return Collections.unmodifiableList(sortedVisits);
    }

    public void addVisit(Visit visit) {
        getVisitsInternal().add(visit);
        visit.setPet(this);
    }

    public PetStatus getStatus() {
        return this.status;
    }

    public void setStatus(PetStatus status) {
        this.status = status;
    }

    public boolean isActive() {
        return this.status != null && this.status.isActive();
    }

    public boolean isInactive() {
        return this.status != null && this.status.isInactive();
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

    /**
     * Changes the pet status and records audit information.
     * @param newStatus the new status
     * @param changedBy who made the change
     */
    public void changeStatus(PetStatus newStatus, String changedBy) {
        if (newStatus != null && !newStatus.equals(this.status)) {
            this.status = newStatus;
            this.statusChangedDate = LocalDateTime.now();
            this.statusChangedBy = changedBy;
        }
    }

    /**
     * Activates the pet and records audit information.
     * @param changedBy who made the change
     */
    public void activate(String changedBy) {
        changeStatus(PetStatus.ACTIVE, changedBy);
    }

    /**
     * Deactivates the pet and records audit information.
     * @param changedBy who made the change
     */
    public void deactivate(String changedBy) {
        changeStatus(PetStatus.INACTIVE, changedBy);
    }

}

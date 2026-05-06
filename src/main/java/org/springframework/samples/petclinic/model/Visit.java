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

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/**
 * Simple JavaBean domain object representing a visit.
 *
 * @author Ken Krebs
 */
@Entity
@Table(name = "visits")
public class Visit extends BaseEntity {

    /**
     * Holds value of property date.
     */
    @Column(name = "visit_date")
    @DateTimeFormat(pattern = "yyyy/MM/dd")
    private LocalDate date;

    /**
     * Holds value of property description.
     */
    @NotEmpty
    @Column(name = "description")
    private String description;

    /**
     * Holds value of property pet.
     */
    @ManyToOne
    @JoinColumn(name = "pet_id")
    private Pet pet;

    /**
     * Holds value of property cancelled.
     */
    @Column(name = "cancelled")
    private Boolean cancelled = false;

    /**
     * Holds value of property cancellation reason.
     */
    @Column(name = "cancellation_reason")
    @Size(max = 255)
    private String cancellationReason;

    /**
     * Holds value of property cancelled date.
     */
    @Column(name = "cancelled_date")
    @DateTimeFormat(pattern = "yyyy/MM/dd")
    private LocalDate cancelledDate;

    /**
     * Holds value of property cancelled by.
     */
    @Column(name = "cancelled_by")
    @Size(max = 50)
    private String cancelledBy;


    /**
     * Creates a new instance of Visit for the current date
     */
    public Visit() {
        this.date = LocalDate.now();
        this.cancelled = false;
    }


    /**
     * Getter for property date.
     *
     * @return Value of property date.
     */
    public LocalDate getDate() {
        return this.date;
    }

    /**
     * Setter for property date.
     *
     * @param date New value of property date.
     */
    public void setDate(LocalDate date) {
        this.date = date;
    }

    /**
     * Getter for property description.
     *
     * @return Value of property description.
     */
    public String getDescription() {
        return this.description;
    }

    /**
     * Setter for property description.
     *
     * @param description New value of property description.
     */
    public void setDescription(String description) {
        this.description = description;
    }

    /**
     * Getter for property pet.
     *
     * @return Value of property pet.
     */
    public Pet getPet() {
        return this.pet;
    }

    /**
     * Setter for property pet.
     *
     * @param pet New value of property pet.
     */
    public void setPet(Pet pet) {
        this.pet = pet;
    }

    /**
     * Getter for property cancelled.
     *
     * @return Value of property cancelled.
     */
    public Boolean getCancelled() {
        return this.cancelled;
    }

    /**
     * Setter for property cancelled.
     *
     * @param cancelled New value of property cancelled.
     */
    public void setCancelled(Boolean cancelled) {
        this.cancelled = cancelled;
    }

    /**
     * Returns true if this visit is cancelled.
     *
     * @return true if cancelled, false otherwise
     */
    public boolean isCancelled() {
        return Boolean.TRUE.equals(this.cancelled);
    }

    /**
     * Getter for property cancellation reason.
     *
     * @return Value of property cancellation reason.
     */
    public String getCancellationReason() {
        return this.cancellationReason;
    }

    /**
     * Setter for property cancellation reason.
     *
     * @param cancellationReason New value of property cancellation reason.
     */
    public void setCancellationReason(String cancellationReason) {
        this.cancellationReason = cancellationReason;
    }

    /**
     * Getter for property cancelled date.
     *
     * @return Value of property cancelled date.
     */
    public LocalDate getCancelledDate() {
        return this.cancelledDate;
    }

    /**
     * Setter for property cancelled date.
     *
     * @param cancelledDate New value of property cancelled date.
     */
    public void setCancelledDate(LocalDate cancelledDate) {
        this.cancelledDate = cancelledDate;
    }

    /**
     * Getter for property cancelled by.
     *
     * @return Value of property cancelled by.
     */
    public String getCancelledBy() {
        return this.cancelledBy;
    }

    /**
     * Setter for property cancelled by.
     *
     * @param cancelledBy New value of property cancelled by.
     */
    public void setCancelledBy(String cancelledBy) {
        this.cancelledBy = cancelledBy;
    }

    /**
     * Cancels this visit with the specified reason and user.
     *
     * @param reason the reason for cancellation
     * @param cancelledBy who cancelled the visit
     */
    public void cancel(String reason, String cancelledBy) {
        this.cancelled = true;
        this.cancellationReason = reason;
        this.cancelledDate = LocalDate.now();
        this.cancelledBy = cancelledBy;
    }

    /**
     * Checks if this visit is in the future.
     *
     * @return true if visit date is after today
     */
    public boolean isFuture() {
        return this.date != null && this.date.isAfter(LocalDate.now());
    }

}

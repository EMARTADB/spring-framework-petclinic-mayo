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
package org.springframework.samples.petclinic.service;

import java.util.Collection;

import org.springframework.samples.petclinic.model.Owner;
import org.springframework.samples.petclinic.model.Pet;
import org.springframework.samples.petclinic.model.PetStatus;
import org.springframework.samples.petclinic.model.PetType;
import org.springframework.samples.petclinic.model.Vet;
import org.springframework.samples.petclinic.model.Visit;


/**
 * Mostly used as a facade so all controllers have a single point of entry
 *
 * @author Michael Isvy
 */
public interface ClinicService {

    Collection<PetType> findPetTypes();

    Owner findOwnerById(int id);

    Pet findPetById(int id);

    void savePet(Pet pet);

    void saveVisit(Visit visit);

    Collection<Vet> findVets();

    void saveOwner(Owner owner);

    Collection<Owner> findOwnerByLastName(String lastName);

	Collection<Visit> findVisitsByPetId(int petId);

    // Pet status management methods
    void changePetStatus(int petId, PetStatus newStatus, String changedBy);

    void activatePet(int petId, String changedBy);

    void deactivatePet(int petId, String changedBy);

    // Status-based queries
    Collection<Pet> findPetsByStatus(PetStatus status);

    Collection<Pet> findActivePets();

    Collection<Pet> findInactivePets();

    Collection<Pet> findPetsByOwnerAndStatus(int ownerId, PetStatus status);

    // Statistics
    long countPetsByStatus(PetStatus status);

    long countActivePets();

    long countInactivePets();

}

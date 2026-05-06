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

import java.time.LocalDate;
import java.util.Collection;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.samples.petclinic.model.Owner;
import org.springframework.samples.petclinic.model.Pet;
import org.springframework.samples.petclinic.model.PetStatus;
import org.springframework.samples.petclinic.model.PetType;
import org.springframework.samples.petclinic.model.Vet;
import org.springframework.samples.petclinic.model.Visit;
import org.springframework.samples.petclinic.repository.OwnerRepository;
import org.springframework.samples.petclinic.repository.PetRepository;
import org.springframework.samples.petclinic.repository.VetRepository;
import org.springframework.samples.petclinic.repository.VisitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Mostly used as a facade for all Petclinic controllers
 * Also a placeholder for @Transactional and @Cacheable annotations
 *
 * @author Michael Isvy
 */
@Service
public class ClinicServiceImpl implements ClinicService {

    private static final Logger log = LoggerFactory.getLogger(ClinicServiceImpl.class);

    private final PetRepository petRepository;
    private final VetRepository vetRepository;
    private final OwnerRepository ownerRepository;
    private final VisitRepository visitRepository;

    public ClinicServiceImpl(PetRepository petRepository, VetRepository vetRepository, OwnerRepository ownerRepository, VisitRepository visitRepository) {
        this.petRepository = petRepository;
        this.vetRepository = vetRepository;
        this.ownerRepository = ownerRepository;
        this.visitRepository = visitRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Collection<PetType> findPetTypes() {
        return petRepository.findPetTypes();
    }

    @Override
    @Transactional(readOnly = true)
    public Owner findOwnerById(int id) {
        return ownerRepository.findById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public Collection<Owner> findOwnerByLastName(String lastName) {
        return ownerRepository.findByLastName(lastName);
    }

    @Override
    @Transactional
    public void saveOwner(Owner owner) {
        ownerRepository.save(owner);
    }


    @Override
    @Transactional
    public void saveVisit(Visit visit) {
        visitRepository.save(visit);
    }


    @Override
    @Transactional(readOnly = true)
    public Pet findPetById(int id) {
        return petRepository.findById(id);
    }

    @Override
    @Transactional
    public void savePet(Pet pet) {
        petRepository.save(pet);
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "vets")
    public Collection<Vet> findVets() {
        return vetRepository.findAll();
    }

	@Override
	public Collection<Visit> findVisitsByPetId(int petId) {
		return visitRepository.findByPetId(petId);
	}

    // Pet status management methods

    @Override
    @Transactional
    public void changePetStatus(int petId, PetStatus newStatus, String changedBy) {
        Pet pet = petRepository.findById(petId);
        if (pet == null) {
            throw new IllegalArgumentException("Pet with id " + petId + " not found");
        }

        // T027: business rule - prevent duplicate status change
        if (pet.getStatus() == newStatus) {
            log.warn("Pet {} already has status {}, no change applied", petId, newStatus);
            return;
        }

        PetStatus previousStatus = pet.getStatus();
        pet.changeStatus(newStatus, changedBy);

        // T030: audit trail logging
        log.info("Pet status changed: petId={}, name={}, from={}, to={}, changedBy={}",
            petId, pet.getName(), previousStatus, newStatus, changedBy);

        // If deactivating, cancel future visits
        if (newStatus == PetStatus.INACTIVE) {
            int cancelled = cancelFutureVisits(pet, changedBy);
            log.info("Cancelled {} future visits for pet {}", cancelled, petId);
        }

        petRepository.save(pet);
    }

    @Override
    @Transactional
    public void activatePet(int petId, String changedBy) {
        changePetStatus(petId, PetStatus.ACTIVE, changedBy);
    }

    @Override
    @Transactional
    public void deactivatePet(int petId, String changedBy) {
        changePetStatus(petId, PetStatus.INACTIVE, changedBy);
    }

    // Status-based queries

    @Override
    @Transactional(readOnly = true)
    public Collection<Pet> findPetsByStatus(PetStatus status) {
        return petRepository.findByStatus(status);
    }

    @Override
    @Transactional(readOnly = true)
    public Collection<Pet> findActivePets() {
        return petRepository.findActivePets();
    }

    @Override
    @Transactional(readOnly = true)
    public Collection<Pet> findInactivePets() {
        return petRepository.findInactivePets();
    }

    @Override
    @Transactional(readOnly = true)
    public Collection<Pet> findPetsByOwnerAndStatus(int ownerId, PetStatus status) {
        return petRepository.findByOwnerIdAndStatus(ownerId, status);
    }

    // Statistics

    @Override
    @Transactional(readOnly = true)
    public long countPetsByStatus(PetStatus status) {
        return petRepository.countByStatus(status);
    }

    @Override
    @Transactional(readOnly = true)
    public long countActivePets() {
        return petRepository.countActivePets();
    }

    @Override
    @Transactional(readOnly = true)
    public long countInactivePets() {
        return petRepository.countInactivePets();
    }

    // Private helper methods

    private int cancelFutureVisits(Pet pet, String cancelledBy) {
        Collection<Visit> visits = visitRepository.findByPetId(pet.getId());
        LocalDate today = LocalDate.now();
        int count = 0;
        for (Visit visit : visits) {
            if (visit.getDate() != null && visit.getDate().isAfter(today) && !visit.isCancelled()) {
                visit.cancel("Pet deactivated", cancelledBy);
                visitRepository.save(visit);
                count++;
            }
        }
        return count;
    }


}

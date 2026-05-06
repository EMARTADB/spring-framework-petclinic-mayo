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
package org.springframework.samples.petclinic.repository.springdatajpa;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.samples.petclinic.model.Pet;
import org.springframework.samples.petclinic.model.PetStatus;
import org.springframework.samples.petclinic.model.PetType;
import org.springframework.samples.petclinic.repository.PetRepository;

/**
 * Spring Data JPA specialization of the {@link PetRepository} interface
 *
 * @author Michael Isvy
 * @since 15.1.2013
 */
public interface SpringDataPetRepository extends PetRepository, Repository<Pet, Integer> {

    @Override
    @Query("SELECT ptype FROM PetType ptype ORDER BY ptype.name")
    List<PetType> findPetTypes();

    @Override
    @Query("SELECT pet FROM Pet pet WHERE pet.status = :status")
    Collection<Pet> findByStatus(@Param("status") PetStatus status);

    @Override
    @Query("SELECT pet FROM Pet pet WHERE pet.status = 'ACTIVE'")
    Collection<Pet> findActivePets();

    @Override
    @Query("SELECT pet FROM Pet pet WHERE pet.status = 'INACTIVE'")
    Collection<Pet> findInactivePets();

    @Override
    @Query("SELECT pet FROM Pet pet WHERE pet.owner.id = :ownerId AND pet.status = :status")
    Collection<Pet> findByOwnerIdAndStatus(@Param("ownerId") Integer ownerId, @Param("status") PetStatus status);

    @Override
    @Query("SELECT COUNT(pet) FROM Pet pet WHERE pet.status = :status")
    long countByStatus(@Param("status") PetStatus status);

    @Override
    @Query("SELECT COUNT(pet) FROM Pet pet WHERE pet.status = 'ACTIVE'")
    long countActivePets();

    @Override
    @Query("SELECT COUNT(pet) FROM Pet pet WHERE pet.status = 'INACTIVE'")
    long countInactivePets();
}

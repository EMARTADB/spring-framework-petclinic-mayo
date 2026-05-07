import { test, expect } from '@playwright/test';
import { OwnerDetailsPage, PetFormPage, navigateToOwner } from '../helpers/pages';

/**
 * US1: Register Pet with Gender (Priority: P1)
 *
 * Acceptance Scenarios:
 * 1. Select "Macho" → saved as MALE
 * 2. Select "Hembra" → saved as FEMALE
 * 3. Select "Desconocido" → saved as UNKNOWN
 * 4. Leave empty → saved without gender (optional field)
 */

// Unique suffix per test run to avoid "name already in use" conflicts
const RUN = Date.now();

test.describe('US1: Register Pet with Gender', () => {

  test('AC-1: selecting Macho saves pet with gender MALE (displayed as Macho)', async ({ page }) => {
    const petName = `MachoPet${RUN}`;
    const ownerId = await navigateToOwner(page, 'Davis');
    expect(ownerId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoNew(ownerId);
    await form.fillRequiredFields(petName, '2024/01/15');
    await form.selectGender('MALE');
    await form.submit();

    const ownerPage = new OwnerDetailsPage(page);
    const gender = await ownerPage.getPetGender(petName);
    expect(gender).toBe('Macho');
  });

  test('AC-2: selecting Hembra saves pet with gender FEMALE (displayed as Hembra)', async ({ page }) => {
    const petName = `HembraPet${RUN}`;
    const ownerId = await navigateToOwner(page, 'Davis');
    expect(ownerId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoNew(ownerId);
    await form.fillRequiredFields(petName, '2024/02/20');
    await form.selectGender('FEMALE');
    await form.submit();

    const ownerPage = new OwnerDetailsPage(page);
    const gender = await ownerPage.getPetGender(petName);
    expect(gender).toBe('Hembra');
  });

  test('AC-3: selecting Desconocido saves pet with gender UNKNOWN (displayed as Desconocido)', async ({ page }) => {
    const petName = `DesconocidoPet${RUN}`;
    const ownerId = await navigateToOwner(page, 'Davis');
    expect(ownerId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoNew(ownerId);
    await form.fillRequiredFields(petName, '2024/03/10');
    await form.selectGender('UNKNOWN');
    await form.submit();

    const ownerPage = new OwnerDetailsPage(page);
    const gender = await ownerPage.getPetGender(petName);
    expect(gender).toBe('Desconocido');
  });

  test('AC-4: leaving gender empty saves pet without error and gender is blank', async ({ page }) => {
    const petName = `NoGenderPet${RUN}`;
    const ownerId = await navigateToOwner(page, 'Davis');
    expect(ownerId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoNew(ownerId);
    await form.fillRequiredFields(petName, '2024/04/05');
    await form.selectGender('');
    await form.submit();

    const ownerPage = new OwnerDetailsPage(page);
    const gender = await ownerPage.getPetGender(petName);
    expect(gender).toBe('');
  });

});

import { test, expect } from '@playwright/test';
import { OwnerDetailsPage, PetFormPage, navigateToOwner } from '../helpers/pages';

/**
 * US3: Edit Existing Pet Gender (Priority: P3)
 *
 * Acceptance Scenarios:
 * 1. Pet with no gender → edit → select "Hembra" → updated to FEMALE
 * 2. Pet with MALE → edit → change to "Desconocido" → updated to UNKNOWN
 * 3. Pet with FEMALE → edit → clear gender → saved without gender
 */

test.describe('US3: Edit Existing Pet Gender', () => {

  /**
   * Helper: create a pet with a given gender, return { ownerId, petId }.
   */
  async function createPet(
    page: import('@playwright/test').Page,
    ownerLastName: string,
    petName: string,
    gender: 'MALE' | 'FEMALE' | 'UNKNOWN' | ''
  ): Promise<{ ownerId: number; petId: number }> {
    const ownerId = await navigateToOwner(page, ownerLastName);
    const form = new PetFormPage(page);
    await form.gotoNew(ownerId);
    await form.fillRequiredFields(petName, '2024/07/01');
    await form.selectGender(gender);
    await form.submit();

    // Extract petId from the edit link for this pet
    const ownerPage = new OwnerDetailsPage(page);
    await ownerPage.goto(ownerId);
    const editLink = page.locator(`tr:has-text("${petName}") a:has-text("Edit Pet")`).first();
    const href = await editLink.getAttribute('href') ?? '';
    const match = href.match(/\/pets\/(\d+)\/edit/);
    const petId = match ? parseInt(match[1]) : -1;
    return { ownerId, petId };
  }

  test('AC-1: pet with no gender → edit → select Hembra → updated to FEMALE', async ({ page }) => {
    const { ownerId, petId } = await createPet(page, 'Rodriquez', 'EditNoGenderPet', '');
    expect(petId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoEdit(ownerId, petId);
    await form.selectGender('FEMALE');
    await form.submit();

    const ownerPage = new OwnerDetailsPage(page);
    const gender = await ownerPage.getPetGender('EditNoGenderPet');
    expect(gender).toBe('Hembra');
  });

  test('AC-2: pet with MALE → edit → change to Desconocido → updated to UNKNOWN', async ({ page }) => {
    const { ownerId, petId } = await createPet(page, 'Rodriquez', 'EditMalePet', 'MALE');
    expect(petId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoEdit(ownerId, petId);
    await form.selectGender('UNKNOWN');
    await form.submit();

    const ownerPage = new OwnerDetailsPage(page);
    const gender = await ownerPage.getPetGender('EditMalePet');
    expect(gender).toBe('Desconocido');
  });

  test('AC-3: pet with FEMALE → edit → clear gender → saved without gender', async ({ page }) => {
    const { ownerId, petId } = await createPet(page, 'Rodriquez', 'EditFemalePet', 'FEMALE');
    expect(petId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoEdit(ownerId, petId);
    await form.selectGender('');
    await form.submit();

    const ownerPage = new OwnerDetailsPage(page);
    const gender = await ownerPage.getPetGender('EditFemalePet');
    expect(gender).toBe('');
  });

  test('Edit form pre-selects the current gender value', async ({ page }) => {
    const { ownerId, petId } = await createPet(page, 'Rodriquez', 'PreSelectPet', 'MALE');
    expect(petId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoEdit(ownerId, petId);
    const selected = await form.getSelectedGender();
    expect(selected).toBe('MALE');
  });

});

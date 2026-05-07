import { test, expect } from '@playwright/test';
import { OwnerDetailsPage, PetFormPage, navigateToOwner } from '../helpers/pages';

/**
 * US2: View Pet Gender in Owner Detail (Priority: P2)
 *
 * Acceptance Scenarios:
 * 1. Pet with MALE → shows "Macho"
 * 2. Pet with FEMALE → shows "Hembra"
 * 3. Pet with UNKNOWN → shows "Desconocido"
 * 4. Pet with no gender → shows blank
 *
 * Edge Case:
 * - Existing pets created before this feature have blank gender
 */

const RUN = Date.now();

test.describe('US2: View Pet Gender in Owner Detail', () => {

  /**
   * Helper: create a pet with a given gender and return the owner ID.
   */
  async function createPetWithGender(
    page: import('@playwright/test').Page,
    ownerLastName: string,
    petName: string,
    gender: 'MALE' | 'FEMALE' | 'UNKNOWN' | ''
  ): Promise<number> {
    const ownerId = await navigateToOwner(page, ownerLastName);
    const form = new PetFormPage(page);
    await form.gotoNew(ownerId);
    await form.fillRequiredFields(petName, '2024/06/01');
    await form.selectGender(gender);
    await form.submit();
    return ownerId;
  }

  test('AC-1: pet with MALE gender shows "Macho" on owner detail page', async ({ page }) => {
    const petName = `MaleDisplayPet${RUN}`;
    const ownerId = await createPetWithGender(page, 'Franklin', petName, 'MALE');
    const ownerPage = new OwnerDetailsPage(page);
    await ownerPage.goto(ownerId);
    const gender = await ownerPage.getPetGender(petName);
    expect(gender).toBe('Macho');
  });

  test('AC-2: pet with FEMALE gender shows "Hembra" on owner detail page', async ({ page }) => {
    const petName = `FemaleDisplayPet${RUN}`;
    const ownerId = await createPetWithGender(page, 'Franklin', petName, 'FEMALE');
    const ownerPage = new OwnerDetailsPage(page);
    await ownerPage.goto(ownerId);
    const gender = await ownerPage.getPetGender(petName);
    expect(gender).toBe('Hembra');
  });

  test('AC-3: pet with UNKNOWN gender shows "Desconocido" on owner detail page', async ({ page }) => {
    const petName = `UnknownDisplayPet${RUN}`;
    const ownerId = await createPetWithGender(page, 'Franklin', petName, 'UNKNOWN');
    const ownerPage = new OwnerDetailsPage(page);
    await ownerPage.goto(ownerId);
    const gender = await ownerPage.getPetGender(petName);
    expect(gender).toBe('Desconocido');
  });

  test('AC-4: pet with no gender shows blank on owner detail page', async ({ page }) => {
    const petName = `BlankGenderDisplayPet${RUN}`;
    const ownerId = await createPetWithGender(page, 'Franklin', petName, '');
    const ownerPage = new OwnerDetailsPage(page);
    await ownerPage.goto(ownerId);
    const gender = await ownerPage.getPetGender(petName);
    expect(gender).toBe('');
  });

  test('EC: existing pet (owner 1, pet 1) has blank gender on owner detail page', async ({ page }) => {
    // Owner 1 / Pet 1 exists in seed data and was created before this feature
    const ownerPage = new OwnerDetailsPage(page);
    await ownerPage.goto(1);
    const gender = await ownerPage.getPetGender('Leo');
    expect(gender).toBe('');
  });

});

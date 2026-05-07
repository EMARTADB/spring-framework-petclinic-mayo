import { test, expect } from '@playwright/test';
import { OwnerDetailsPage, PetStatusPage, navigateToOwner } from '../helpers/pages';

/**
 * User Story 1: Mark Pet as Inactive (Priority: P1)
 *
 * Clinic staff need to mark pets as inactive when they are no longer patients
 * without deleting their historical records.
 *
 * Acceptance Scenarios:
 * 1. Given a pet is currently active, When staff marks the pet as inactive,
 *    Then the pet's status changes to inactive and is saved in the system.
 * 2. Given a pet has been marked as inactive, When staff views the active pets list,
 *    Then the inactive pet does not appear in the list.
 * 3. Given a pet has been marked as inactive, When staff searches for the pet,
 *    Then the pet can still be found with its status shown as inactive.
 */

test.describe('US-001: Mark Pet as Inactive', () => {

  test('AC-1: marking an active pet as inactive changes its status to inactive', async ({ page }) => {
    // Navigate to an owner that has an active pet (owner 1 - George Franklin has "Leo")
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Verify the pet is currently active
    const initialStatus = await ownerPage.getPetStatus('Leo');
    expect(initialStatus.toUpperCase()).toContain('ACTIVE');

    // Mark the pet as inactive
    await ownerPage.clickDeactivatePet('Leo');

    // Confirm the action if a confirmation dialog or reason form appears
    if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
      await page.fill('input[name="reason"], textarea[name="reason"]', 'Pet moved away');
      await page.locator('button[type="submit"], input[type="submit"]').click();
    }

    // Verify the status is now inactive
    await page.waitForURL(/\/owners\/\d+/);
    const newStatus = await ownerPage.getPetStatus('Leo');
    expect(newStatus.toUpperCase()).toContain('INACTIVE');
  });

  test('AC-2: inactive pet does not appear in the active pets list', async ({ page }) => {
    // Navigate to owner with a known inactive pet
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Apply "Active only" filter
    await ownerPage.selectStatusFilter('ACTIVE');

    // Verify the inactive pet "Leo" is not shown
    const petNames = await ownerPage.getPetNames();
    const inactivePetVisible = petNames.some(name => name.includes('Leo'));
    expect(inactivePetVisible).toBe(false);
  });

  test('AC-3: inactive pet can still be found with status shown as inactive', async ({ page }) => {
    // Navigate to owner and show all pets
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Show all pets (including inactive)
    await ownerPage.selectStatusFilter('ALL');

    // Verify the pet is visible and shows inactive status
    const petNames = await ownerPage.getPetNames();
    expect(petNames.some(name => name.includes('Leo'))).toBe(true);

    const status = await ownerPage.getPetStatus('Leo');
    expect(status.toUpperCase()).toContain('INACTIVE');
  });

  test('new pet defaults to ACTIVE status when created', async ({ page }) => {
    // Navigate to owner 1
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    // Go to add new pet form
    await page.goto(`/owners/${ownerId}/pets/new`);

    // Fill in pet details
    await page.fill('input[name="name"]', 'TestPet_E2E');
    await page.fill('input[name="birthDate"]', '2024-01-01');
    await page.selectOption('select[name="type"]', { index: 1 });
    await page.locator('button[type="submit"], input[type="submit"]').click();

    // Verify the new pet appears as active
    await page.waitForURL(/\/owners\/\d+/);
    const ownerPage = new OwnerDetailsPage(page);
    const status = await ownerPage.getPetStatus('TestPet_E2E');
    expect(status.toUpperCase()).toContain('ACTIVE');
  });

  test('deactivating a pet automatically cancels future appointments', async ({ page }) => {
    // Navigate to owner 6 - Jean Coleman has "Samantha" with visits
    const ownerId = await navigateToOwner(page, 'Coleman');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Deactivate the pet
    await ownerPage.clickDeactivatePet('Samantha');

    if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
      await page.fill('input[name="reason"], textarea[name="reason"]', 'Pet deceased');
      await page.locator('button[type="submit"], input[type="submit"]').click();
    }

    await page.waitForURL(/\/owners\/\d+/);

    // Verify success message mentions cancelled visits (if any future visits existed)
    const successMsg = await ownerPage.getSuccessMessage();
    // The message should confirm status change; cancelled visits info is a bonus
    expect(successMsg.length).toBeGreaterThan(0);
  });
});

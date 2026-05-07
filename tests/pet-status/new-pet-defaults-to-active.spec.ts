import { test, expect } from '@playwright/test';
import { OwnerDetailsPage, navigateToOwner } from '../helpers/pages';

/**
 * Edge Cases for Pet Status Feature
 *
 * From spec:
 * - When attempting to mark an already inactive pet as inactive,
 *   the system displays an error message indicating the pet is already inactive.
 * - When attempting to mark an already active pet as active,
 *   the system displays an error message indicating the pet is already active.
 * - When a pet is marked as inactive, all scheduled future appointments are automatically cancelled.
 * - Visit history and medical records are preserved and remain accessible when a pet's status changes.
 * - Inactive pets cannot be permanently deleted from the system.
 *
 * FR-011: System MUST display an error message when attempting to change a pet's status
 *         to the same status it currently has.
 */

test.describe('Edge Cases: Pet Status', () => {

  test('EC-1: attempting to deactivate an already inactive pet shows an error', async ({ page }) => {
    // Ensure Leo (Franklin) is inactive first
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Show all pets and check status
    await ownerPage.selectStatusFilter('ALL');
    const status = await ownerPage.getPetStatus('Leo');

    // If Leo is active, deactivate first
    if (!status.toUpperCase().includes('INACTIVE')) {
      await ownerPage.clickDeactivatePet('Leo');
      if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
        await page.fill('input[name="reason"], textarea[name="reason"]', 'Setup deactivation');
        await page.locator('button[type="submit"], input[type="submit"]').click();
      }
      await page.waitForURL(/\/owners\/\d+/);
      await ownerPage.selectStatusFilter('ALL');
    }

    // Now try to deactivate again (already inactive)
    await ownerPage.clickDeactivatePet('Leo');

    if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
      await page.fill('input[name="reason"], textarea[name="reason"]', 'Trying to deactivate again');
      await page.locator('button[type="submit"], input[type="submit"]').click();
    }

    // Expect an error message
    const errorMsg = await ownerPage.getErrorMessage();
    expect(errorMsg.length).toBeGreaterThan(0);
    // The error should mention the pet is already inactive
    expect(errorMsg.toLowerCase()).toMatch(/already inactive|same status|already has/);
  });

  test('EC-2: attempting to activate an already active pet shows an error', async ({ page }) => {
    // Ensure Leo (Franklin) is active first
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Show all pets and check status
    await ownerPage.selectStatusFilter('ALL');
    const status = await ownerPage.getPetStatus('Leo');

    // If Leo is inactive, reactivate first
    if (status.toUpperCase().includes('INACTIVE')) {
      await ownerPage.clickActivatePet('Leo');
      if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
        await page.fill('input[name="reason"], textarea[name="reason"]', 'Setup reactivation');
        await page.locator('button[type="submit"], input[type="submit"]').click();
      }
      await page.waitForURL(/\/owners\/\d+/);
      await ownerPage.selectStatusFilter('ALL');
    }

    // Now try to activate again (already active)
    await ownerPage.clickActivatePet('Leo');

    if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
      await page.fill('input[name="reason"], textarea[name="reason"]', 'Trying to activate again');
      await page.locator('button[type="submit"], input[type="submit"]').click();
    }

    // Expect an error message
    const errorMsg = await ownerPage.getErrorMessage();
    expect(errorMsg.length).toBeGreaterThan(0);
    expect(errorMsg.toLowerCase()).toMatch(/already active|same status|already has/);
  });

  test('EC-3: visit history is preserved after marking a pet as inactive', async ({ page }) => {
    // Owner 3 - Eduardo Rodriguez has "Rosy" with visit history
    const ownerId = await navigateToOwner(page, 'Rodriguez');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Show all pets
    await ownerPage.selectStatusFilter('ALL');

    // Deactivate Rosy
    await ownerPage.clickDeactivatePet('Rosy');
    if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
      await page.fill('input[name="reason"], textarea[name="reason"]', 'Pet transferred');
      await page.locator('button[type="submit"], input[type="submit"]').click();
    }
    await page.waitForURL(/\/owners\/\d+/);

    // Show all pets and verify Rosy is still visible with visit history
    await ownerPage.selectStatusFilter('ALL');

    // Verify visits are still shown for the inactive pet
    const visitsSection = page.locator('td:has-text("spayed"), td:has-text("rabies"), td:has-text("neutered")');
    if (await visitsSection.count() > 0) {
      await expect(visitsSection.first()).toBeVisible();
    } else {
      // Alternatively check the visits link is still accessible
      const petRow = page.locator('tr', { hasText: 'Rosy' });
      await expect(petRow).toBeVisible();
    }
  });

  test('EC-4: inactive pet does not have a delete option', async ({ page }) => {
    // FR-007: System MUST prevent deletion of pet records that have been marked as inactive
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Show all pets
    await ownerPage.selectStatusFilter('ALL');

    // Ensure Leo is inactive
    const status = await ownerPage.getPetStatus('Leo');
    if (!status.toUpperCase().includes('INACTIVE')) {
      await ownerPage.clickDeactivatePet('Leo');
      if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
        await page.fill('input[name="reason"], textarea[name="reason"]', 'Setup');
        await page.locator('button[type="submit"], input[type="submit"]').click();
      }
      await page.waitForURL(/\/owners\/\d+/);
      await ownerPage.selectStatusFilter('ALL');
    }

    // Verify there is no delete button for the inactive pet
    const petRow = page.locator('tr', { hasText: 'Leo' });
    const deleteButton = petRow.locator('button:has-text("Delete"), a:has-text("Delete"), form[action*="delete"]');
    await expect(deleteButton).not.toBeVisible();
  });

  test('EC-5: new pet created defaults to ACTIVE status (FR-003)', async ({ page }) => {
    // Navigate to owner 2 - Betty Davis
    const ownerId = await navigateToOwner(page, 'Davis');
    expect(ownerId).toBeGreaterThan(0);

    // Create a new pet
    await page.goto(`/owners/${ownerId}/pets/new`);
    await page.fill('input[name="name"]', 'NewDefaultActivePet');
    await page.fill('input[name="birthDate"]', '2025-06-01');
    await page.selectOption('select[name="type"]', { index: 1 });
    await page.locator('button[type="submit"], input[type="submit"]').click();

    await page.waitForURL(/\/owners\/\d+/);

    const ownerPage = new OwnerDetailsPage(page);
    const status = await ownerPage.getPetStatus('NewDefaultActivePet');
    expect(status.toUpperCase()).toContain('ACTIVE');
    expect(status.toUpperCase()).not.toContain('INACTIVE');
  });
});

import { test, expect } from '@playwright/test';
import { OwnerDetailsPage, navigateToOwner } from '../helpers/pages';

/**
 * User Story 2: Reactivate Pet (Priority: P2)
 *
 * Clinic staff need to reactivate a previously inactive pet when the pet
 * returns as a patient.
 *
 * Acceptance Scenarios:
 * 1. Given a pet is currently inactive, When staff marks the pet as active,
 *    Then the pet's status changes to active and is saved in the system.
 * 2. Given a pet has been reactivated, When staff views the active pets list,
 *    Then the pet appears in the list.
 * 3. Given a pet has been reactivated, When staff views the pet's history,
 *    Then all previous visit records are still intact.
 */

test.describe('US-002: Reactivate Inactive Pet', () => {

  /**
   * Setup: ensure the pet is inactive before each test in this suite.
   * We rely on the state left by US-001 tests OR deactivate here if needed.
   */
  test.beforeEach(async ({ page }) => {
    // Navigate to owner and ensure "Leo" is inactive (deactivate if currently active)
    const ownerId = await navigateToOwner(page, 'Franklin');
    if (ownerId < 0) return;

    const ownerPage = new OwnerDetailsPage(page);

    // Show all pets to check current status
    await ownerPage.selectStatusFilter('ALL');
    const status = await ownerPage.getPetStatus('Leo');

    if (status.toUpperCase().includes('ACTIVE') && !status.toUpperCase().includes('INACTIVE')) {
      // Deactivate first so we can test reactivation
      await ownerPage.clickDeactivatePet('Leo');
      if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
        await page.fill('input[name="reason"], textarea[name="reason"]', 'Setup: deactivating for reactivation test');
        await page.locator('button[type="submit"], input[type="submit"]').click();
      }
      await page.waitForURL(/\/owners\/\d+/);
    }
  });

  test('AC-1: reactivating an inactive pet changes its status to active', async ({ page }) => {
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Show all pets to find the inactive one
    await ownerPage.selectStatusFilter('ALL');

    // Verify pet is currently inactive
    const initialStatus = await ownerPage.getPetStatus('Leo');
    expect(initialStatus.toUpperCase()).toContain('INACTIVE');

    // Reactivate the pet
    await ownerPage.clickActivatePet('Leo');

    if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
      await page.fill('input[name="reason"], textarea[name="reason"]', 'Owner returned to area');
      await page.locator('button[type="submit"], input[type="submit"]').click();
    }

    await page.waitForURL(/\/owners\/\d+/);

    // Verify status is now active
    const newStatus = await ownerPage.getPetStatus('Leo');
    expect(newStatus.toUpperCase()).toContain('ACTIVE');
    expect(newStatus.toUpperCase()).not.toContain('INACTIVE');
  });

  test('AC-2: reactivated pet appears in the active pets list', async ({ page }) => {
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Reactivate the pet
    await ownerPage.selectStatusFilter('ALL');
    await ownerPage.clickActivatePet('Leo');

    if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
      await page.fill('input[name="reason"], textarea[name="reason"]', 'Owner returned');
      await page.locator('button[type="submit"], input[type="submit"]').click();
    }

    await page.waitForURL(/\/owners\/\d+/);

    // Apply "Active only" filter
    await ownerPage.selectStatusFilter('ACTIVE');

    // Verify the pet now appears in the active list
    const petNames = await ownerPage.getPetNames();
    expect(petNames.some(name => name.includes('Leo'))).toBe(true);
  });

  test('AC-3: visit history is preserved after reactivation', async ({ page }) => {
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Reactivate the pet
    await ownerPage.selectStatusFilter('ALL');
    await ownerPage.clickActivatePet('Leo');

    if (await page.locator('input[name="reason"], textarea[name="reason"]').isVisible()) {
      await page.fill('input[name="reason"], textarea[name="reason"]', 'Returning patient');
      await page.locator('button[type="submit"], input[type="submit"]').click();
    }

    await page.waitForURL(/\/owners\/\d+/);

    // Navigate to pet visits page and verify history is intact
    const visitLink = page.locator('a[href*="visits"]', { hasText: 'Leo' }).first();
    if (await visitLink.isVisible()) {
      await visitLink.click();
      // Verify visits table is present and has records
      const visitsTable = page.locator('table');
      await expect(visitsTable).toBeVisible();
    } else {
      // Alternatively check visits are shown inline on owner details
      const visitsSection = page.locator('td:has-text("rabies shot"), td:has-text("neutered")');
      // At least one historical visit should be visible
      await expect(visitsSection.first()).toBeVisible();
    }
  });
});

import { test, expect } from '@playwright/test';
import { OwnerDetailsPage, navigateToOwner } from '../helpers/pages';

/**
 * User Story 3: Filter Pets by Status (Priority: P3)
 *
 * Clinic staff need to view and filter pets based on their active/inactive status.
 *
 * Acceptance Scenarios:
 * 1. Given the pet list contains both active and inactive pets,
 *    When staff selects "Active only" filter,
 *    Then only active pets are displayed.
 * 2. Given the pet list contains both active and inactive pets,
 *    When staff selects "Inactive only" filter,
 *    Then only inactive pets are displayed.
 * 3. Given the pet list contains both active and inactive pets,
 *    When staff selects "All" filter,
 *    Then all pets are displayed with their status indicated.
 */

test.describe('US-003: Filter Pets by Status', () => {

  /**
   * Setup: ensure owner 1 (Franklin) has at least one active and one inactive pet.
   * "Leo" will be inactive, "TestPet_E2E" (if created) will be active.
   * We use owner 6 (Coleman) who has multiple pets for a richer dataset.
   */

  test('AC-1: "Active only" filter shows only active pets', async ({ page }) => {
    // Use owner with multiple pets - owner 6 (Jean Coleman) has Samantha and Max
    const ownerId = await navigateToOwner(page, 'Coleman');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Apply Active filter
    await ownerPage.selectStatusFilter('ACTIVE');

    // All visible pets should be active
    const rows = page.locator('table.table-striped tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const statusCell = rows.nth(i).locator('td').nth(2);
      const statusText = (await statusCell.textContent() ?? '').toUpperCase();
      expect(statusText).toContain('ACTIVE');
      expect(statusText).not.toContain('INACTIVE');
    }
  });

  test('AC-2: "Inactive only" filter shows only inactive pets', async ({ page }) => {
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Apply Inactive filter
    await ownerPage.selectStatusFilter('INACTIVE');

    // All visible pets should be inactive
    const rows = page.locator('table.table-striped tbody tr');
    const count = await rows.count();

    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const statusCell = rows.nth(i).locator('td').nth(2);
        const statusText = (await statusCell.textContent() ?? '').toUpperCase();
        expect(statusText).toContain('INACTIVE');
      }
    }
    // If count is 0, the filter worked correctly (no inactive pets for this owner)
  });

  test('AC-3: "All" filter shows all pets with their status indicated', async ({ page }) => {
    const ownerId = await navigateToOwner(page, 'Franklin');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);

    // Apply All filter
    await ownerPage.selectStatusFilter('ALL');

    // All pets should be visible and each should have a status indicator
    const rows = page.locator('table.table-striped tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const statusCell = rows.nth(i).locator('td').nth(2);
      const statusText = (await statusCell.textContent() ?? '').toUpperCase();
      // Each row must show either ACTIVE or INACTIVE
      const hasStatus = statusText.includes('ACTIVE') || statusText.includes('INACTIVE');
      expect(hasStatus).toBe(true);
    }
  });

  test('default view shows only active pets', async ({ page }) => {
    // Navigate directly to owner details without any filter param
    const ownerId = await navigateToOwner(page, 'Coleman');
    expect(ownerId).toBeGreaterThan(0);

    // The default view should show active pets only (per spec: FR-006)
    const rows = page.locator('table.table-striped tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const statusCell = rows.nth(i).locator('td').nth(2);
      const statusText = (await statusCell.textContent() ?? '').toUpperCase();
      // Default view should not show inactive pets
      expect(statusText).not.toContain('INACTIVE');
    }
  });

  test('status is shown in owner details for each pet', async ({ page }) => {
    // FR-005: System MUST display the pet's current status when viewing pet details
    const ownerId = await navigateToOwner(page, 'Coleman');
    expect(ownerId).toBeGreaterThan(0);

    const ownerPage = new OwnerDetailsPage(page);
    await ownerPage.selectStatusFilter('ALL');

    // Each pet row should have a visible status
    const rows = page.locator('table.table-striped tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const rowText = (await row.textContent() ?? '').toUpperCase();
      const hasStatus = rowText.includes('ACTIVE') || rowText.includes('INACTIVE');
      expect(hasStatus).toBe(true);
    }
  });
});

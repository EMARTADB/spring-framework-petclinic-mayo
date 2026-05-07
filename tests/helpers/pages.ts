import { Page, expect } from '@playwright/test';

/**
 * Page Object for Owner Details page.
 * URL: /owners/{ownerId}
 */
export class OwnerDetailsPage {
  constructor(private page: Page) {}

  async goto(ownerId: number) {
    await this.page.goto(`/owners/${ownerId}`);
  }

  async getPetNames(): Promise<string[]> {
    const names = await this.page.locator('table.table-striped td:first-child').allTextContents();
    return names.map(n => n.trim());
  }

  async clickDeactivatePet(petName: string) {
    const row = this.page.locator('tr', { hasText: petName });
    await row.locator('form[action*="deactivate"] button, a:has-text("Deactivate"), button:has-text("Deactivate")').click();
  }

  async clickActivatePet(petName: string) {
    const row = this.page.locator('tr', { hasText: petName });
    await row.locator('form[action*="activate"] button, a:has-text("Activate"), button:has-text("Activate")').click();
  }

  async getPetStatus(petName: string): Promise<string> {
    const row = this.page.locator('tr', { hasText: petName });
    const statusCell = row.locator('td').nth(2);
    return (await statusCell.textContent() ?? '').trim();
  }

  /**
   * Returns the displayed gender label for a pet row on the owner detail page.
   * Looks for the dl.dl-horizontal that contains the pet name, then reads the Gender dd.
   */
  async getPetGender(petName: string): Promise<string> {
    // Find the dl that contains the pet name
    const dl = this.page.locator('dl.dl-horizontal', { hasText: petName });
    const dtElements = dl.locator('dt');
    const count = await dtElements.count();
    for (let i = 0; i < count; i++) {
      const label = (await dtElements.nth(i).textContent() ?? '').trim();
      if (label === 'Gender') {
        const dd = dl.locator('dd').nth(i);
        return (await dd.textContent() ?? '').trim();
      }
    }
    return '';
  }

  async selectStatusFilter(status: 'ACTIVE' | 'INACTIVE' | 'ALL') {
    await this.page.selectOption('select[name="status"]', status);
    await this.page.locator('button[type="submit"]:has-text("Filter"), input[type="submit"]').click();
  }

  async getSuccessMessage(): Promise<string> {
    return (await this.page.locator('.alert-success, .flash-success, [class*="success"]').textContent() ?? '').trim();
  }

  async getErrorMessage(): Promise<string> {
    return (await this.page.locator('.alert-danger, .alert-error, .flash-error, [class*="error"]').textContent() ?? '').trim();
  }
}

/**
 * Page Object for the Create/Update Pet form.
 * URL: /owners/{ownerId}/pets/new  or  /owners/{ownerId}/pets/{petId}/edit
 */
export class PetFormPage {
  constructor(private page: Page) {}

  async gotoNew(ownerId: number) {
    await this.page.goto(`/owners/${ownerId}/pets/new`);
  }

  async gotoEdit(ownerId: number, petId: number) {
    await this.page.goto(`/owners/${ownerId}/pets/${petId}/edit`);
  }

  async fillRequiredFields(name: string, birthDate: string, typeIndex: number = 1) {
    await this.page.fill('input[name="name"]', name);
    // birthDate uses flatpickr (readonly input) — set value via JS to bypass readonly restriction
    await this.page.locator('input[name="birthDate"]').evaluate(
      (el: HTMLInputElement, val: string) => { el.value = val; },
      birthDate
    );
    await this.page.selectOption('select[name="type"]', { index: typeIndex });
  }

  /**
   * Selects a gender option by its value attribute (MALE, FEMALE, UNKNOWN, or '' for blank).
   */
  async selectGender(value: 'MALE' | 'FEMALE' | 'UNKNOWN' | '') {
    await this.page.selectOption('select[name="gender"]', value);
  }

  async submit() {
    await this.page.locator('button[type="submit"]').click();
    await this.page.waitForURL(/\/owners\/\d+/);
  }

  async getGenderOptions(): Promise<string[]> {
    return this.page.locator('select[name="gender"] option').allTextContents();
  }

  async getSelectedGender(): Promise<string> {
    return this.page.inputValue('select[name="gender"]');
  }
}

/**
 * Page Object for Pet Details page.
 * URL: /owners/{ownerId}/pets/{petId}/status
 */
export class PetStatusPage {
  constructor(private page: Page) {}

  async goto(ownerId: number, petId: number) {
    await this.page.goto(`/owners/${ownerId}/pets/${petId}/status`);
  }

  async changeStatus(newStatus: 'ACTIVE' | 'INACTIVE', reason: string) {
    await this.page.selectOption('select[name="newStatus"]', newStatus);
    await this.page.fill('input[name="reason"], textarea[name="reason"]', reason);
    await this.page.locator('button[type="submit"], input[type="submit"]').click();
  }

  async getCurrentStatus(): Promise<string> {
    return (await this.page.locator('[data-testid="current-status"], .pet-status, td:has-text("Status") + td').textContent() ?? '').trim();
  }
}

/**
 * Page Object for Find Owners / Owner List.
 */
export class FindOwnersPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/owners/find');
  }

  async searchByLastName(lastName: string) {
    await this.page.fill('input[name="lastName"]', lastName);
    await this.page.locator('button[type="submit"], input[type="submit"]').click();
  }

  async searchAll() {
    await this.page.fill('input[name="lastName"]', '');
    await this.page.locator('button[type="submit"], input[type="submit"]').click();
  }
}

/**
 * Helper to navigate to an owner by last name and return the owner ID from the URL.
 */
export async function navigateToOwner(page: Page, lastName: string): Promise<number> {
  const findPage = new FindOwnersPage(page);
  await findPage.goto();
  await findPage.searchByLastName(lastName);
  // If multiple results, click first match
  const ownerLink = page.locator('table a', { hasText: lastName }).first();
  if (await ownerLink.isVisible()) {
    await ownerLink.click();
  }
  const url = page.url();
  const match = url.match(/\/owners\/(\d+)/);
  return match ? parseInt(match[1]) : -1;
}

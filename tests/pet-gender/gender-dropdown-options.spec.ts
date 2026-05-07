import { test, expect } from '@playwright/test';
import { PetFormPage, navigateToOwner } from '../helpers/pages';

/**
 * Edge Cases: Gender Dropdown Options
 *
 * - Dropdown always shows all 4 options (blank, Macho, Hembra, Desconocido)
 *   on both the new pet form and the edit pet form.
 */

test.describe('Edge Cases: Gender Dropdown Options', () => {

  test('EC-1: new pet form shows all 4 gender options (blank, Macho, Hembra, Desconocido)', async ({ page }) => {
    const ownerId = await navigateToOwner(page, 'Davis');
    expect(ownerId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoNew(ownerId);

    const options = await form.getGenderOptions();
    const trimmed = options.map(o => o.trim());

    expect(trimmed).toContain('-- Seleccionar --');
    expect(trimmed).toContain('Macho');
    expect(trimmed).toContain('Hembra');
    expect(trimmed).toContain('Desconocido');
    expect(trimmed).toHaveLength(4);
  });

  test('EC-2: edit pet form shows all 4 gender options', async ({ page }) => {
    // Use owner 1, pet 1 (seed data)
    const form = new PetFormPage(page);
    await form.gotoEdit(1, 1);

    const options = await form.getGenderOptions();
    const trimmed = options.map(o => o.trim());

    expect(trimmed).toContain('-- Seleccionar --');
    expect(trimmed).toContain('Macho');
    expect(trimmed).toContain('Hembra');
    expect(trimmed).toContain('Desconocido');
    expect(trimmed).toHaveLength(4);
  });

  test('EC-3: new pet form has blank option selected by default', async ({ page }) => {
    const ownerId = await navigateToOwner(page, 'Davis');
    expect(ownerId).toBeGreaterThan(0);

    const form = new PetFormPage(page);
    await form.gotoNew(ownerId);

    const selected = await form.getSelectedGender();
    expect(selected).toBe('');
  });

});

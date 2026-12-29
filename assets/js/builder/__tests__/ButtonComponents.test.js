/**
 * Tests for the reset, save and print buttons
 */

import { ComponentRegistry } from '../core/ComponentRegistry.js';

const registry = new ComponentRegistry();
const getFields = component => component.getEditorFields().flatMap(group => group.fields.map(field => field.name));

describe('Button components', () => {
    test.each(['reset', 'save', 'print'])('%s is in the drawer and keeps its settings', type => {
        const config = { id: 'comp-1', label: 'Go', style: 'secondary', align: 'right' };
        const component = registry.create(type, config);

        expect(component.toJSON()).toEqual({ ...config, type });
        expect(registry.validate({ ...config, type }).valid).toBe(true);
        expect(registry.generateDrawerHTML()).toContain(`data-type="${type}"`);
    });

    test('shows its text and style on the canvas', () => {
        const html = registry.create('save', { label: '<b>Keep</b>', style: 'secondary' }).getCanvasComponent();

        expect(html).toContain('&lt;b&gt;Keep&lt;/b&gt;');
        expect(html).toContain('calxiform-button-preview-secondary');
    });

    test('has a standard text and style', () => {
        expect(registry.create('reset').getCanvasComponent()).toContain('calxiform-button-preview-secondary');
        expect(registry.create('print').getCanvasComponent()).toMatch(/preview-primary">\s*Print/);
    });

    test('only the print button has settings for the PDF', () => {
        expect(getFields(registry.create('print'))).toEqual(expect.arrayContaining(['title', 'paper', 'orientation']));
        expect(getFields(registry.create('save'))).not.toContain('paper');
    });
});

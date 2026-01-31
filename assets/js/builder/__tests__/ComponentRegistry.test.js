/**
 * ComponentRegistry Tests
 * Test component registration, creation, and organization
 */

import { ComponentRegistry } from '../core/ComponentRegistry.js';
import { TextComponent, NumberComponent } from '../components/InputComponents.js';
import { ResultComponent } from '../components/DisplayComponents.js';
import { RowComponent, FieldsetComponent } from '../components/LayoutComponents.js';

describe('ComponentRegistry', () => {
    let registry;

    beforeEach(() => {
        registry = new ComponentRegistry();
    });

    describe('Component Registration', () => {
        test('should register default components on initialization', () => {
            expect(registry.has('text')).toBe(true);
            expect(registry.has('number')).toBe(true);
            expect(registry.has('result')).toBe(true);
            expect(registry.has('row')).toBe(true);
            expect(registry.has('fieldset')).toBe(true);
        });

        test('should register custom component', () => {
            class CustomComponent {}
            registry.register('custom', CustomComponent);
            expect(registry.has('custom')).toBe(true);
        });

        test('should unregister component', () => {
            registry.unregister('text');
            expect(registry.has('text')).toBe(false);
        });
    });

    describe('Component Creation', () => {
        test('should create component instance from type', () => {
            const component = registry.create('text', { label: 'Test Input' });
            expect(component).toBeInstanceOf(TextComponent);
            expect(component.config.label).toBe('Test Input');
        });

        test('should create component with generated ID', () => {
            const component = registry.create('text', {});
            expect(component.id).toBeDefined();
            expect(typeof component.id).toBe('string');
        });

        test('should throw error for unknown component type', () => {
            expect(() => {
                registry.create('unknown-type', {});
            }).toThrow();
        });

        test('should create component from JSON', () => {
            const json = {
                type: 'number',
                id: 'comp-123',
                config: { label: 'Age', min: 0, max: 100 }
            };
            const component = registry.createFromJSON(json);
            expect(component).toBeInstanceOf(NumberComponent);
            expect(component.id).toBe('comp-123');
            expect(component.config.min).toBe(0);
        });
    });

    describe('Component Organization', () => {
        test('should organize components by category', () => {
            const categories = registry.getComponentsByCategory();
            expect(categories).toHaveProperty('input');
            expect(categories).toHaveProperty('display');
            expect(categories).toHaveProperty('layout');
            expect(categories).toHaveProperty('advanced');
        });

        test('input category should contain input components', () => {
            const categories = registry.getComponentsByCategory();
            const inputTypes = categories.input.map(c => c.type);
            expect(inputTypes).toContain('text');
            expect(inputTypes).toContain('number');
            expect(inputTypes).toContain('select');
        });

        test('layout category should contain layout components', () => {
            const categories = registry.getComponentsByCategory();
            const layoutTypes = categories.layout.map(c => c.type);
            expect(layoutTypes).toContain('row');
            expect(layoutTypes).toContain('section');
            expect(layoutTypes).toContain('fieldset');
        });
    });

    describe('Drawer HTML Generation', () => {
        test('should generate drawer HTML', () => {
            const html = registry.generateDrawerHTML();
            expect(html).toContain('wpcalx-drawer-header');
            expect(html).toContain('wpcalx-drawer-body');
            expect(html).toContain('wpcalx-drawer-category');
        });

        test('should include all categories in drawer', () => {
            const html = registry.generateDrawerHTML();
            expect(html).toContain('Input Fields');
            expect(html).toContain('Display Elements');
            expect(html).toContain('Layout');
            expect(html).toContain('Advanced');
        });

        test('should group components within categories', () => {
            const html = registry.generateDrawerHTML();
            expect(html).toContain('Text &amp; Number');
            expect(html).toContain('Selection');
            expect(html).toContain('Structure');
            expect(html).toContain('Content');
        });

        test('should include drawer items with correct attributes', () => {
            const html = registry.generateDrawerHTML();
            expect(html).toContain('wpcalx-drawer-item');
            expect(html).toContain('draggable="true"');
            expect(html).toContain('data-component-type');
        });
    });

    describe('Component Validation', () => {
        test('should validate component with type', () => {
            const result = registry.validate({ type: 'text', config: {} });
            expect(result.valid).toBe(true);
        });

        test('should fail validation without type', () => {
            const result = registry.validate({ config: {} });
            expect(result.valid).toBe(false);
            expect(result.errors).toContain('Component type is required');
        });

        test('should fail validation for unknown type', () => {
            const result = registry.validate({ type: 'unknown', config: {} });
            expect(result.valid).toBe(false);
            expect(result.errors[0]).toContain('Unknown component type');
        });
    });
});

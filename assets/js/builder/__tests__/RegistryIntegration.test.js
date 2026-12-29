/**
 * Component Registry Integration Tests
 * Tests that simulate the actual builder initialization flow
 */

import { ComponentRegistry } from '../core/ComponentRegistry.js';

describe('Component Registry Integration', () => {
    describe('Registry Initialization', () => {
        test('should instantiate without errors', () => {
            const registry = new ComponentRegistry();
            expect(registry).toBeInstanceOf(ComponentRegistry);
            expect(registry.components).toBeInstanceOf(Map);
        });

        test('should register all 22 components (21 user-facing + 1 internal)', () => {
            const registry = new ComponentRegistry();
            expect(registry.components.size).toBe(22);
        });

        test('should register all components with correct types', () => {
            const registry = new ComponentRegistry();

            const expectedTypes = [
                'root', // internal component
                'text', 'number', 'currency', 'date', 'slider',
                'select', 'radio', 'checkbox',
                'reset', 'save', 'print',
                'result', 'display',
                'heading', 'paragraph', 'divider', 'row', 'section', 'fieldset',
                'table', 'chart'
            ];

            expectedTypes.forEach(type => {
                expect(registry.components.has(type)).toBe(true);
            });
        });
    });

    describe('Component Creation', () => {
        test('should create component instances', () => {
            const registry = new ComponentRegistry();
            const component = registry.create('text', { label: 'Test' });

            expect(component).toBeTruthy();
            expect(component.getType()).toBe('text');
            expect(component.config.label).toBe('Test');
        });

        test('should create all component types', () => {
            const registry = new ComponentRegistry();

            const types = [
                'text', 'number', 'currency', 'date', 'slider',
                'select', 'radio', 'checkbox',
                'reset', 'save', 'print',
                'result', 'display',
                'heading', 'paragraph', 'divider', 'row', 'section', 'fieldset',
                'table', 'chart'
            ];

            types.forEach(type => {
                const component = registry.create(type, {});
                expect(component).toBeTruthy();
                expect(component.getType()).toBe(type);
            });
        });
    });

    describe('Category Organization (Production Flow)', () => {
        test('should getComponentsByCategory without errors', () => {
            const registry = new ComponentRegistry();
            const categories = registry.getComponentsByCategory();

            expect(categories).toBeTruthy();
            expect(categories.input).toBeDefined();
            expect(categories.display).toBeDefined();
            expect(categories.layout).toBeDefined();
            expect(categories.advanced).toBeDefined();
        });

        test('should have getDisplayName for all components', () => {
            const registry = new ComponentRegistry();
            const categories = registry.getComponentsByCategory();

            Object.entries(categories).forEach(([category, components]) => {
                components.forEach(comp => {
                    expect(comp.displayName).toBeTruthy();
                    expect(typeof comp.displayName).toBe('string');
                    expect(comp.displayName.length).toBeGreaterThan(0);
                });
            });
        });

        test('should have required metadata for all components', () => {
            const registry = new ComponentRegistry();
            const categories = registry.getComponentsByCategory();

            Object.entries(categories).forEach(([category, components]) => {
                components.forEach(comp => {
                    expect(comp.type).toBeTruthy();
                    expect(comp.displayName).toBeTruthy();
                    expect(comp.icon).toBeTruthy();
                    expect(comp.ComponentClass).toBeTruthy();
                });
            });
        });
    });

    describe('Drawer HTML Generation (Full Production Flow)', () => {
        test('should generate drawer HTML without errors', () => {
            const registry = new ComponentRegistry();
            const html = registry.generateDrawerHTML();

            expect(html).toBeTruthy();
            expect(typeof html).toBe('string');
            expect(html.length).toBeGreaterThan(0);
        });

        test('should contain all component types in drawer HTML', () => {
            const registry = new ComponentRegistry();
            const html = registry.generateDrawerHTML();

            const types = [
                'text', 'number', 'currency', 'date', 'slider',
                'select', 'radio', 'checkbox',
                'reset', 'save', 'print',
                'result', 'display',
                'heading', 'paragraph', 'divider', 'row', 'section', 'fieldset',
                'table', 'chart'
            ];

            types.forEach(type => {
                expect(html).toContain(`data-type="${type}"`);
            });
        });

        test('should organize drawer HTML by categories', () => {
            const registry = new ComponentRegistry();
            const html = registry.generateDrawerHTML();

            expect(html).toContain('Inputs');
            expect(html).toContain('Outputs');
            expect(html).toContain('Layout');
            expect(html).toContain('Advanced');
        });
    });

    describe('Serialization', () => {
        test('should serialize components', () => {
            const registry = new ComponentRegistry();
            const component = registry.create('text', { label: 'Test', name: 'test_field' });
            const json = component.toJSON();

            expect(json).toBeTruthy();
            expect(json.type).toBe('text');
            expect(json.id).toBeTruthy();
            expect(json.label).toBe('Test');
            expect(json.name).toBe('test_field');
        });

        test('should deserialize components', () => {
            const registry = new ComponentRegistry();

            const originalData = {
                type: 'text',
                label: 'Test Label',
                name: 'test_name'
            };

            const component = registry.createFromJSON(originalData);
            expect(component).toBeTruthy();
            expect(component.getType()).toBe('text');
            expect(component.config.label).toBe('Test Label');
            expect(component.config.name).toBe('test_name');
        });
    });
});

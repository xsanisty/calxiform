/**
 * BaseComponent Tests
 * Test base component functionality and lifecycle
 */

import { BaseComponent } from '../components/BaseComponent.js';

// Create a concrete implementation for testing
class TestComponent extends BaseComponent {
    getType() {
        return 'test';
    }

    getCategory() {
        return 'input';
    }

    getGroup() {
        return 'Test Group';
    }

    getDisplayName() {
        return 'Test Component';
    }

    getIcon() {
        return 'dashicons-admin-generic';
    }

    getCanvasComponent() {
        return `<div class="test-component">${this.config.label || 'Test'}</div>`;
    }

    getEditorFields() {
        return [
            {
                title: 'Basic Settings',
                fields: [
                    { type: 'text', name: 'label', label: 'Label', value: this.config.label || '' }
                ]
            }
        ];
    }

    getPreviewContent() {
        return `<div>${this.config.label || 'Test'}</div>`;
    }
}

describe('BaseComponent', () => {
    let component;

    beforeEach(() => {
        component = new TestComponent({ label: 'Test Label' });
    });

    describe('Component Creation', () => {
        test('should create component with config', () => {
            expect(component.config.label).toBe('Test Label');
        });

        test('should generate ID if not provided', () => {
            const comp = new TestComponent({});
            expect(comp.id).toBeDefined();
            expect(typeof comp.id).toBe('string');
        });

        test('should use provided ID', () => {
            const comp = new TestComponent({ id: 'custom-id' });
            expect(comp.id).toBe('custom-id');
        });

        test('should set type from getType()', () => {
            expect(component.type).toBe('test');
        });
    });

    describe('Component Metadata', () => {
        test('should return correct type', () => {
            expect(component.getType()).toBe('test');
        });

        test('should return correct category', () => {
            expect(component.getCategory()).toBe('input');
        });

        test('should return correct group', () => {
            expect(component.getGroup()).toBe('Test Group');
        });

        test('should return correct display name', () => {
            expect(component.getDisplayName()).toBe('Test Component');
        });

        test('should return icon class', () => {
            expect(component.getIcon()).toBe('dashicons-admin-generic');
        });

        test('should not be droppable by default', () => {
            expect(component.isDroppable()).toBe(false);
        });
    });

    describe('HTML Generation', () => {
        test('should generate drawer item HTML', () => {
            const html = component.getDrawerItem();
            expect(html).toContain('wpcalx-drawer-item');
            expect(html).toContain('draggable="true"');
            expect(html).toContain('data-component-type="test"');
            expect(html).toContain('Test Component');
        });

        test('should generate canvas component HTML', () => {
            const html = component.getCanvasComponent();
            expect(html).toContain('test-component');
            expect(html).toContain('Test Label');
        });

        test('should generate preview content', () => {
            const html = component.getPreviewContent();
            expect(html).toContain('Test Label');
        });
    });

    describe('Editor Fields', () => {
        test('should return editor field groups', () => {
            const fields = component.getEditorFields();
            expect(Array.isArray(fields)).toBe(true);
            expect(fields.length).toBeGreaterThan(0);
        });

        test('should have field group structure', () => {
            const fields = component.getEditorFields();
            expect(fields[0]).toHaveProperty('title');
            expect(fields[0]).toHaveProperty('fields');
        });
    });

    describe('Lifecycle Hooks', () => {
        test('onMount should be callable', () => {
            const element = document.createElement('div');
            expect(() => component.onMount(element)).not.toThrow();
        });

        test('onDrop should be callable', () => {
            const element = document.createElement('div');
            const droppedComponent = { type: 'text' };
            expect(() => component.onDrop(droppedComponent, element)).not.toThrow();
        });

        test('onUnmount should be callable', () => {
            const element = document.createElement('div');
            expect(() => component.onUnmount(element)).not.toThrow();
        });
    });

    describe('JSON Serialization', () => {
        test('should convert to JSON', () => {
            const json = component.toJSON();
            expect(json).toHaveProperty('type', 'test');
            expect(json).toHaveProperty('id');
            expect(json).toHaveProperty('config');
        });

        test('should include config in JSON', () => {
            const json = component.toJSON();
            expect(json.config.label).toBe('Test Label');
        });
    });

    describe('Validation', () => {
        test('should validate successfully by default', () => {
            const result = component.validate();
            expect(result.valid).toBe(true);
            expect(result.errors).toEqual([]);
        });
    });
});

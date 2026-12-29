/**
 * CalxBuilder Tests
 * Test main builder orchestration including empty state management
 */

import { jest } from '@jest/globals';
import { CalxBuilder } from '../core/CalxBuilder.js';
import { ComponentRegistry } from '../core/ComponentRegistry.js';

// Mock DOM
const createMockCanvasDOM = () => {
    const canvas = document.createElement('div');
    canvas.className = 'calxiform-canvas';

    const emptyState = document.createElement('div');
    emptyState.className = 'calxiform-canvas-empty';
    emptyState.innerHTML = '<p>Drop components here to start building</p>';
    canvas.appendChild(emptyState);

    document.body.appendChild(canvas);

    return canvas;
};

describe('CalxBuilder', () => {
    let builder;
    let mockCanvas;

    beforeEach(() => {
        // Clear document body
        document.body.innerHTML = '';

        // Create mock canvas
        mockCanvas = createMockCanvasDOM();

        // Mock querySelector
        const originalQuerySelector = document.querySelector.bind(document);
        document.querySelector = jest.fn((selector) => {
            if (selector === '.calxiform-canvas') return mockCanvas;
            return originalQuerySelector(selector);
        });

        // Create builder (without initializing drag/drop or editor)
        builder = {
            canvasSelector: '.calxiform-canvas',
            drawerSelector: '.calxiform-drawer',
            components: new Map(),
            componentCounter: 0,
            dragDropManager: null,
            editorModal: null
        };

        // Bind methods
        builder.updateEmptyState = CalxBuilder.prototype.updateEmptyState.bind(builder);
        builder.addComponent = CalxBuilder.prototype.addComponent.bind(builder);
        builder.renderComponent = CalxBuilder.prototype.renderComponent.bind(builder);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('Empty State Management', () => {
        test('should show empty state when canvas has no components', () => {
            const emptyState = mockCanvas.querySelector('.calxiform-canvas-empty');
            expect(emptyState).toBeDefined();
            expect(emptyState).not.toBeNull();
        });

        test('should remove empty state when first component is added', () => {
            // Add a component element to canvas
            const component = document.createElement('div');
            component.className = 'calxiform-component';
            component.dataset.componentId = 'comp-1';
            mockCanvas.appendChild(component);

            // Update empty state
            builder.updateEmptyState();

            // Empty state should be removed
            const emptyState = mockCanvas.querySelector('.calxiform-canvas-empty');
            expect(emptyState).toBeNull();
        });

        test('should not error when empty state already removed', () => {
            // Remove empty state
            const emptyState = mockCanvas.querySelector('.calxiform-canvas-empty');
            emptyState.remove();

            // Should not throw error
            expect(() => builder.updateEmptyState()).not.toThrow();
        });

        test('should keep empty state when canvas is still empty', () => {
            builder.updateEmptyState();

            const emptyState = mockCanvas.querySelector('.calxiform-canvas-empty');
            expect(emptyState).not.toBeNull();
        });
    });

    describe('Component Rendering', () => {
        test('should update empty state after rendering component', () => {
            const mockComponent = {
                id: 'comp-1',
                type: 'text',
                config: {},
                getCanvasComponent: jest.fn(() => '<div class="calxiform-component" data-component-id="comp-1"></div>'),
                onMount: jest.fn(),
                isDroppable: jest.fn(() => false)
            };

            // Spy on updateEmptyState
            const updateEmptyStateSpy = jest.spyOn(builder, 'updateEmptyState');

            // Render component
            builder.renderComponent(mockComponent);

            // updateEmptyState should be called after rendering
            expect(updateEmptyStateSpy).toHaveBeenCalled();
        });
    });

    describe('Component Count', () => {
        test('should correctly count components in canvas', () => {
            // Add two components
            const comp1 = document.createElement('div');
            comp1.className = 'calxiform-component';
            comp1.dataset.componentId = 'comp-1';
            mockCanvas.appendChild(comp1);

            const comp2 = document.createElement('div');
            comp2.className = 'calxiform-component';
            comp2.dataset.componentId = 'comp-2';
            mockCanvas.appendChild(comp2);

            const count = mockCanvas.querySelectorAll('.calxiform-component').length;
            expect(count).toBe(2);
        });

        test('should remove empty state only when components exist', () => {
            // Initially no components (except empty state)
            let components = mockCanvas.querySelectorAll('.calxiform-component');
            expect(components.length).toBe(0);

            // Add a component
            const comp = document.createElement('div');
            comp.className = 'calxiform-component';
            mockCanvas.appendChild(comp);

            builder.updateEmptyState();

            // Empty state should be removed
            const emptyState = mockCanvas.querySelector('.calxiform-canvas-empty');
            expect(emptyState).toBeNull();

            // Component should still be there
            components = mockCanvas.querySelectorAll('.calxiform-component');
            expect(components.length).toBe(1);
        });
    });
});

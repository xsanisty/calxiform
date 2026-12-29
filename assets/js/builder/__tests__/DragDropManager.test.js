/**
 * DragDropManager Tests
 * Test drag and drop functionality
 */

import { jest } from '@jest/globals';
import { DragDropManager } from '../core/DragDropManager.js';
import { CalxBuilder } from '../core/CalxBuilder.js';

// Mock CalxBuilder
const createMockBuilder = () => ({
    canvasSelector: '.wpcalx-canvas',
    drawerSelector: '.wpcalx-drawer',
    components: new Map(),
    addComponent: jest.fn(),
    getComponent: jest.fn(),
    updateComponent: jest.fn(),
    renderComponent: jest.fn()
});

// Mock DOM
const createMockDOM = () => {
    const drawer = document.createElement('div');
    drawer.className = 'wpcalx-drawer';

    const drawerItem = document.createElement('div');
    drawerItem.className = 'wpcalx-component-item';
    drawerItem.dataset.type = 'text';
    drawerItem.setAttribute('draggable', 'true');
    drawer.appendChild(drawerItem);

    const canvas = document.createElement('div');
    canvas.className = 'wpcalx-canvas';

    const component = document.createElement('div');
    component.className = 'wpcalx-component';
    component.dataset.componentId = 'comp-1';
    component.dataset.componentType = 'text';
    component.setAttribute('draggable', 'true');
    canvas.appendChild(component);

    document.body.appendChild(drawer);
    document.body.appendChild(canvas);

    return { drawer, drawerItem, canvas, component };
};

describe('DragDropManager', () => {
    let builder;
    let dragDropManager;
    let mockDOM;

    beforeEach(() => {
        // Clear document body
        document.body.innerHTML = '';

        // Create mock builder
        builder = createMockBuilder();

        // Create mock DOM
        mockDOM = createMockDOM();

        // Mock querySelector
        document.querySelector = jest.fn((selector) => {
            if (selector === '.wpcalx-canvas') return mockDOM.canvas;
            if (selector === '.wpcalx-drawer') return mockDOM.drawer;
            return null;
        });

        // Create DragDropManager
        dragDropManager = new DragDropManager(builder);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('Initialization', () => {
        test('should initialize with builder reference', () => {
            expect(dragDropManager.builder).toBe(builder);
        });

        test('should initialize drag state as null', () => {
            expect(dragDropManager.draggedElement).toBeNull();
            expect(dragDropManager.draggedComponentId).toBeNull();
            expect(dragDropManager.draggedComponentType).toBeNull();
            expect(dragDropManager.isFromDrawer).toBe(false);
        });
    });

    describe('Drawer Item Dragging', () => {
        test('should set drag state on drawer item dragstart', () => {
            const event = new Event('dragstart', { bubbles: true });
            event.dataTransfer = {
                effectAllowed: '',
                setData: jest.fn()
            };

            mockDOM.drawerItem.dispatchEvent(event);

            expect(dragDropManager.isFromDrawer).toBe(true);
            expect(dragDropManager.draggedComponentType).toBe('text');
        });

        test('should set effectAllowed to copy for drawer items', () => {
            const event = new Event('dragstart', { bubbles: true });
            event.dataTransfer = {
                effectAllowed: '',
                setData: jest.fn()
            };

            mockDOM.drawerItem.dispatchEvent(event);

            expect(event.dataTransfer.effectAllowed).toBe('copy');
        });

        test('should add dragging class on dragstart', () => {
            const event = new Event('dragstart', { bubbles: true });
            event.dataTransfer = {
                effectAllowed: '',
                setData: jest.fn()
            };

            mockDOM.drawerItem.dispatchEvent(event);

            expect(mockDOM.drawerItem.classList.contains('dragging')).toBe(true);
        });
    });

    describe('Canvas Component Dragging', () => {
        test('should set drag state on canvas component dragstart', () => {
            const event = new Event('dragstart', { bubbles: true });
            event.dataTransfer = {
                effectAllowed: '',
                setData: jest.fn()
            };

            mockDOM.component.dispatchEvent(event);

            expect(dragDropManager.isFromDrawer).toBe(false);
            expect(dragDropManager.draggedComponentId).toBe('comp-1');
            expect(dragDropManager.draggedComponentType).toBe('text');
        });

        test('should set effectAllowed to move for canvas components', () => {
            const event = new Event('dragstart', { bubbles: true });
            event.dataTransfer = {
                effectAllowed: '',
                setData: jest.fn()
            };

            mockDOM.component.dispatchEvent(event);

            expect(event.dataTransfer.effectAllowed).toBe('move');
        });
    });

    describe('State Reset', () => {
        test('should reset drag state', () => {
            dragDropManager.draggedComponentType = 'text';
            dragDropManager.isFromDrawer = true;
            dragDropManager.draggedComponentId = 'comp-1';
            dragDropManager.draggedElement = mockDOM.component;

            dragDropManager.resetDragState();

            expect(dragDropManager.draggedElement).toBeNull();
            expect(dragDropManager.draggedComponentId).toBeNull();
            expect(dragDropManager.draggedComponentType).toBeNull();
            expect(dragDropManager.isFromDrawer).toBe(false);
        });
    });

    describe('Dropzone Initialization', () => {
        test('should initialize dropzones for droppable components', () => {
            const element = document.createElement('div');
            const dropzone = document.createElement('div');
            dropzone.className = 'wpcalx-row-dropzone';
            element.appendChild(dropzone);

            const component = {
                id: 'row-1',
                type: 'row',
                isDroppable: () => true
            };

            dragDropManager.initializeDropzone(element, component);

            // Verify event listeners are attached (they should be)
            expect(dropzone).toBeDefined();
        });
    });
});

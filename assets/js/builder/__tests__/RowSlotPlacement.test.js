/**
 * Test for row component slot placement
 * Verifies that components dropped into row columns are added to correct slots
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { ComponentRegistry } from '../core/ComponentRegistry.js';
import { RowComponent } from '../components/LayoutComponents.js';
import { DragDropManager } from '../core/DragDropManager.js';
import { RootComponent } from '../components/RootComponent.js';

describe('Row Component Slot Placement', () => {
    let container;
    let registry;
    let dragDropManager;
    let rootComponent;

    beforeEach(() => {
        // Setup DOM container
        document.body.innerHTML = '<div id="canvas"></div>';
        container = document.getElementById('canvas');

        // Setup registry
        registry = new ComponentRegistry();

        // Mock CalxBuilder
        const mockBuilder = {
            componentRegistry: registry,
            renderComponent: jest.fn(),
            updateComponent: jest.fn(),
            deleteComponent: jest.fn()
        };

        dragDropManager = new DragDropManager(mockBuilder);

        // Create root component
        rootComponent = new RootComponent({ id: 'root' });
    });

    it('should render row dropzones with correct data-slot attributes', () => {
        // Create a 3-column row
        const rowComponent = registry.create('row', {
            id: 'row-1',
            columns: 3,
            layout: 'equal'
        });

        // Render the row component
        container.innerHTML = rowComponent.getCanvasComponent();

        // Find all dropzones
        const dropzones = container.querySelectorAll('.wpcalx-row-dropzone');

        // Verify we have 3 dropzones (one per column)
        expect(dropzones.length).toBe(3);

        // Verify each dropzone has the correct data-slot attribute (1-indexed)
        expect(dropzones[0].getAttribute('data-slot')).toBe('1');
        expect(dropzones[1].getAttribute('data-slot')).toBe('2');
        expect(dropzones[2].getAttribute('data-slot')).toBe('3');
    });

    it('should add component to correct slot when dropped in row column', () => {
        // Create a 2-column row
        const rowComponent = registry.create('row', {
            id: 'row-1',
            columns: 2,
            layout: '67-33'
        });

        // Create a text field component
        const textField = registry.create('text', {
            id: 'text-1',
            label: 'Test Field'
        });

        // Add component to slot 2 (second column)
        rowComponent.addChild(textField, 2);

        // Verify the component is in the correct slot
        const childrenInSlot2 = rowComponent.getChildrenInSlot(2);
        expect(childrenInSlot2.length).toBe(1);
        expect(childrenInSlot2[0].id).toBe('text-1');

        // Verify slot 1 is empty
        const childrenInSlot1 = rowComponent.getChildrenInSlot(1);
        expect(childrenInSlot1.length).toBe(0);
    });

    it('should read data-slot attribute and add component to correct slot via DragDropManager', () => {
        // Create a 3-column row
        const rowComponent = registry.create('row', {
            id: 'row-1',
            columns: 3,
            layout: 'equal'
        });

        rootComponent.addChild(rowComponent);

        // Render the row component in the canvas
        container.innerHTML = rowComponent.getCanvasComponent();

        // Get the middle column dropzone (slot 2)
        const dropzones = container.querySelectorAll('.wpcalx-row-dropzone');
        const slot2Dropzone = dropzones[1]; // Second dropzone

        // Verify it has data-slot="2"
        expect(slot2Dropzone.getAttribute('data-slot')).toBe('2');

        // Create a number field component
        const numberField = registry.create('number', {
            id: 'number-1',
            label: 'Amount'
        });

        // Simulate what DragDropManager does when a component is dropped
        // It reads the slot from dropzone.dataset.slot
        const slot = slot2Dropzone.dataset.slot;
        rowComponent.addChild(numberField, parseInt(slot));

        // Verify the component was added to slot 2
        const childrenInSlot2 = rowComponent.getChildrenInSlot(2);
        expect(childrenInSlot2.length).toBe(1);
        expect(childrenInSlot2[0].id).toBe('number-1');
    });

    it('should render preview with components in correct columns', () => {
        // Create a 2-column row
        const rowComponent = registry.create('row', {
            id: 'row-1',
            columns: 2,
            layout: '50-50'
        });

        // Add text field to column 1
        const textField1 = registry.create('text', {
            id: 'text-1',
            label: 'Field in Column 1'
        });
        rowComponent.addChild(textField1, 1);

        // Add text field to column 2
        const textField2 = registry.create('text', {
            id: 'text-2',
            label: 'Field in Column 2'
        });
        rowComponent.addChild(textField2, 2);

        // Add row to root
        rootComponent.addChild(rowComponent);

        // Get preview content
        const previewContent = rootComponent.getPreviewContent({});

        // Verify preview HTML structure
        expect(previewContent).toContain('wpcalx-preview-row');
        expect(previewContent).toContain('wpcalx-preview-column');

        // Verify both fields are in the preview
        expect(previewContent).toContain('Field in Column 1');
        expect(previewContent).toContain('Field in Column 2');

        // Parse the HTML to verify structure
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = previewContent;

        const rowElement = tempDiv.querySelector('.wpcalx-preview-row');
        expect(rowElement).not.toBeNull();

        const columns = rowElement.querySelectorAll('.wpcalx-preview-column');
        expect(columns.length).toBe(2);

        // Verify field 1 is in first column
        expect(columns[0].innerHTML).toContain('Field in Column 1');
        expect(columns[0].innerHTML).not.toContain('Field in Column 2');

        // Verify field 2 is in second column
        expect(columns[1].innerHTML).toContain('Field in Column 2');
        expect(columns[1].innerHTML).not.toContain('Field in Column 1');
    });

    it('should handle multiple components in same slot', () => {
        // Create a 2-column row
        const rowComponent = registry.create('row', {
            id: 'row-1',
            columns: 2
        });

        // Add multiple components to slot 1
        const field1 = registry.create('text', {
            id: 'field-1',
            label: 'Field 1'
        });
        const field2 = registry.create('text', {
            id: 'field-2',
            label: 'Field 2'
        });
        const field3 = registry.create('number', {
            id: 'field-3',
            label: 'Field 3'
        });

        rowComponent.addChild(field1, 1);
        rowComponent.addChild(field2, 1);
        rowComponent.addChild(field3, 1);

        // Verify all three are in slot 1
        const childrenInSlot1 = rowComponent.getChildrenInSlot(1);
        expect(childrenInSlot1.length).toBe(3);
        expect(childrenInSlot1[0].id).toBe('field-1');
        expect(childrenInSlot1[1].id).toBe('field-2');
        expect(childrenInSlot1[2].id).toBe('field-3');

        // Verify slot 2 is empty
        const childrenInSlot2 = rowComponent.getChildrenInSlot(2);
        expect(childrenInSlot2.length).toBe(0);
    });

    it('should maintain slot assignments after component removal', () => {
        // Create a 2-column row
        const rowComponent = registry.create('row', {
            id: 'row-1',
            columns: 2
        });

        // Add components to both slots
        const field1 = registry.create('text', { id: 'field-1' });
        const field2 = registry.create('text', { id: 'field-2' });
        const field3 = registry.create('text', { id: 'field-3' });

        rowComponent.addChild(field1, 1);
        rowComponent.addChild(field2, 2);
        rowComponent.addChild(field3, 1);

        // Verify initial state
        expect(rowComponent.getChildrenInSlot(1).length).toBe(2);
        expect(rowComponent.getChildrenInSlot(2).length).toBe(1);

        // Remove field1 from slot 1
        rowComponent.removeChild('field-1');

        // Verify slot 1 still has field3
        const slot1Children = rowComponent.getChildrenInSlot(1);
        expect(slot1Children.length).toBe(1);
        expect(slot1Children[0].id).toBe('field-3');

        // Verify slot 2 still has field2
        const slot2Children = rowComponent.getChildrenInSlot(2);
        expect(slot2Children.length).toBe(1);
        expect(slot2Children[0].id).toBe('field-2');
    });

    it('should work with 4-column layout', () => {
        // Create a 4-column row
        const rowComponent = registry.create('row', {
            id: 'row-1',
            columns: 4,
            layout: 'equal'
        });

        // Render the row
        container.innerHTML = rowComponent.getCanvasComponent();

        // Verify 4 dropzones with correct data-slot attributes
        const dropzones = container.querySelectorAll('.wpcalx-row-dropzone');
        expect(dropzones.length).toBe(4);
        expect(dropzones[0].dataset.slot).toBe('1');
        expect(dropzones[1].dataset.slot).toBe('2');
        expect(dropzones[2].dataset.slot).toBe('3');
        expect(dropzones[3].dataset.slot).toBe('4');

        // Add a component to each slot
        for (let i = 1; i <= 4; i++) {
            const field = registry.create('text', {
                id: `field-${i}`,
                label: `Field ${i}`
            });
            rowComponent.addChild(field, i);
        }

        // Verify each slot has exactly one component
        for (let i = 1; i <= 4; i++) {
            const children = rowComponent.getChildrenInSlot(i);
            expect(children.length).toBe(1);
            expect(children[0].id).toBe(`field-${i}`);
        }
    });

    it('should render nested rows with proper slot structure', () => {
        // Create outer row (2 columns)
        const outerRow = registry.create('row', {
            id: 'outer-row',
            columns: 2
        });

        // Create inner row (2 columns) and add to outer row's slot 1
        const innerRow = registry.create('row', {
            id: 'inner-row',
            columns: 2
        });
        outerRow.addChild(innerRow, 1);

        // Add field to inner row's slot 2
        const field = registry.create('text', {
            id: 'nested-field',
            label: 'Nested Field'
        });
        innerRow.addChild(field, 2);

        // Add field to outer row's slot 2
        const outerField = registry.create('text', {
            id: 'outer-field',
            label: 'Outer Field'
        });
        outerRow.addChild(outerField, 2);

        // Add to root and get preview
        rootComponent.addChild(outerRow);
        const previewContent = rootComponent.getPreviewContent({});

        // Verify nested structure is rendered
        expect(previewContent).toContain('Nested Field');
        expect(previewContent).toContain('Outer Field');

        // Parse and verify structure
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = previewContent;

        const rows = tempDiv.querySelectorAll('.wpcalx-preview-row');
        expect(rows.length).toBe(2); // Outer and inner row
    });

    it('should export getAllChildren correctly for JSON serialization', () => {
        // Create a 2-column row
        const rowComponent = registry.create('row', {
            id: 'row-1',
            columns: 2
        });

        // Add components to both slots
        const field1 = registry.create('text', { id: 'field-1', label: 'Field 1' });
        const field2 = registry.create('text', { id: 'field-2', label: 'Field 2' });
        const field3 = registry.create('text', { id: 'field-3', label: 'Field 3' });

        rowComponent.addChild(field1, 1);
        rowComponent.addChild(field2, 2);
        rowComponent.addChild(field3, 1);

        // getAllChildren should return all 3 children for export
        const allChildren = rowComponent.getAllChildren();
        expect(allChildren.length).toBe(3);
        expect(allChildren.map(c => c.id)).toContain('field-1');
        expect(allChildren.map(c => c.id)).toContain('field-2');
        expect(allChildren.map(c => c.id)).toContain('field-3');

        // Verify they're in the correct slots
        expect(rowComponent.getChildrenInSlot(1).length).toBe(2);
        expect(rowComponent.getChildrenInSlot(2).length).toBe(1);
    });
});

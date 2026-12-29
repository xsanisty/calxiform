/**
 * TableEditorModal Tests
 */

import { TableEditorModal } from '../editor/TableEditorModal.js';
import { TableComponent } from '../components/AdvancedComponents.js';

describe('TableEditorModal', () => {
    test('should create TableEditorModal instance', () => {
        const tableComponent = new TableComponent({
            id: 'table1',
            type: 'table',
            label: 'Test Table',
            rows: 3,
            cols: 3,
            tableId: 'T1'
        });

        const parentModal = { id: 'parent-modal' };
        const editor = new TableEditorModal(tableComponent, parentModal);

        expect(editor).toBeDefined();
        expect(editor.component).toBe(tableComponent);
        expect(editor.parentModal).toBe(parentModal);
        expect(editor.modal).toBeNull();
        expect(editor.currentCellEditor).toBeNull();
    });

    test('should save cell data correctly', () => {
        const tableComponent = new TableComponent({
            id: 'table1',
            type: 'table',
            label: 'Test Table',
            rows: 2,
            cols: 2,
            tableId: 'T1',
            cells: {}
        });

        const editor = new TableEditorModal(tableComponent, null);

        // Mock the cell editor elements
        const mockQuerySelector = (selector) => {
            const inputs = {
                '.calxiform-cell-text': { value: 'Test Value' },
                '.calxiform-cell-formula': { value: 'A1 + B1' },
                '.calxiform-cell-css-class': { value: 'custom-class' },
                '.calxiform-cell-bg-color': { value: '#ff0000' },
                '.calxiform-cell-text-color': { value: '#00ff00' },
                '.calxiform-cell-align': { value: 'center' },
                '.calxiform-cell-weight': { value: 'bold' },
                '.calxiform-cell-font-style': { value: 'italic' }
            };
            return inputs[selector] || { value: '' };
        };

        editor.currentCellEditor = {
            querySelectorAll: () => [],
            querySelector: mockQuerySelector
        };

        // Save cell data
        const cellRef = 'T1_A1';
        editor.saveCellData(cellRef);

        // Verify data was saved
        expect(tableComponent.config.cells[cellRef]).toBeDefined();
        expect(tableComponent.config.cells[cellRef].text).toBe('Test Value');
        expect(tableComponent.config.cells[cellRef].formula).toBe('A1 + B1');
        expect(tableComponent.config.cells[cellRef].cssClass).toBe('custom-class');
        expect(tableComponent.config.cells[cellRef].style.bgColor).toBe('#ff0000');
        expect(tableComponent.config.cells[cellRef].style.textColor).toBe('#00ff00');
        expect(tableComponent.config.cells[cellRef].style.align).toBe('center');
        expect(tableComponent.config.cells[cellRef].style.weight).toBe('bold');
        expect(tableComponent.config.cells[cellRef].style.fontStyle).toBe('italic');
    });

    test('should save header data correctly', () => {
        const tableComponent = new TableComponent({
            id: 'table1',
            type: 'table',
            label: 'Test Table',
            rows: 2,
            cols: 2,
            tableId: 'T1',
            headers: []
        });

        const editor = new TableEditorModal(tableComponent, null);

        // Mock the header editor elements
        const mockQuerySelector = (selector) => {
            const inputs = {
                '.calxiform-header-text': { value: 'Column Name' },
                '.calxiform-header-css-class': { value: 'header-class' },
                '.calxiform-header-bg-color': { value: '#0000ff' },
                '.calxiform-header-text-color': { value: '#ffffff' },
                '.calxiform-header-align': { value: 'right' },
                '.calxiform-header-weight': { value: '700' },
                '.calxiform-header-font-style': { value: 'italic' }
            };
            return inputs[selector] || { value: '' };
        };

        editor.currentCellEditor = {
            querySelector: mockQuerySelector
        };

        // Save header data
        const colIndex = 0;
        editor.saveHeaderData(colIndex);

        // Verify data was saved
        expect(tableComponent.config.headers[colIndex]).toBeDefined();
        expect(tableComponent.config.headers[colIndex].text).toBe('Column Name');
        expect(tableComponent.config.headers[colIndex].cssClass).toBe('header-class');
        expect(tableComponent.config.headers[colIndex].style.bgColor).toBe('#0000ff');
        expect(tableComponent.config.headers[colIndex].style.textColor).toBe('#ffffff');
        expect(tableComponent.config.headers[colIndex].style.align).toBe('right');
        expect(tableComponent.config.headers[colIndex].style.weight).toBe('700');
        expect(tableComponent.config.headers[colIndex].style.fontStyle).toBe('italic');
    });

    test('should clear cell data', () => {
        const cellRef = 'T1_A1';
        const cells = {};
        cells[cellRef] = {
            text: 'Existing Value',
            style: {}
        };

        const tableComponent = new TableComponent({
            id: 'table1',
            type: 'table',
            label: 'Test Table',
            rows: 2,
            cols: 2,
            tableId: 'T1',
            cells: cells
        });

        const editor = new TableEditorModal(tableComponent, null);

        // Verify cell exists initially
        expect(tableComponent.config.cells[cellRef]).toBeDefined();

        // Clear cell data
        editor.clearCellData(cellRef);

        // Cell should be removed
        expect(tableComponent.config.cells.hasOwnProperty(cellRef)).toBe(false);
    });

    test('should clear header data', () => {
        const tableComponent = new TableComponent({
            id: 'table1',
            type: 'table',
            label: 'Test Table',
            rows: 2,
            cols: 2,
            tableId: 'T1',
            headers: [
                { text: 'Column A', style: {} }
            ]
        });

        const editor = new TableEditorModal(tableComponent, null);

        // Verify header exists initially
        expect(tableComponent.config.headers[0]).toBeDefined();

        // Clear header data
        editor.clearHeaderData(0);

        // Header slot should be removed (array element deleted)
        expect(tableComponent.config.headers.hasOwnProperty('0')).toBe(false);
    });

    test('should build cell style string correctly', () => {
        const tableComponent = new TableComponent({
            id: 'table1',
            type: 'table',
            label: 'Test Table',
            rows: 2,
            cols: 2,
            tableId: 'T1'
        });

        const editor = new TableEditorModal(tableComponent, null);

        const styleObj = {
            bgColor: '#ff0000',
            textColor: '#ffffff',
            align: 'center',
            weight: 'bold',
            fontStyle: 'italic',
            fontSize: '16px'
        };

        const styleString = editor.buildCellStyle(styleObj);

        expect(styleString).toContain('background-color: #ff0000');
        expect(styleString).toContain('color: #ffffff');
        expect(styleString).toContain('text-align: center');
        expect(styleString).toContain('font-weight: bold');
        expect(styleString).toContain('font-style: italic');
        expect(styleString).toContain('font-size: 16px');
    });

    test('should handle empty style object', () => {
        const tableComponent = new TableComponent({
            id: 'table1',
            type: 'table',
            label: 'Test Table',
            rows: 2,
            cols: 2,
            tableId: 'T1'
        });

        const editor = new TableEditorModal(tableComponent, null);

        const styleString = editor.buildCellStyle(null);
        expect(styleString).toBe('');

        const emptyStyleString = editor.buildCellStyle({});
        expect(emptyStyleString).toBe('');
    });
});


/**
 * Utils Tests
 * Test utility functions that actually exist
 */

import { DOMUtils } from '../utils/DOMUtils.js';
import { ValidationUtils } from '../utils/ValidationUtils.js';
import { CellUtils } from '../utils/CellUtils.js';

describe('DOMUtils', () => {
    describe('generateId', () => {
        test('should generate unique IDs', () => {
            const id1 = DOMUtils.generateId();
            const id2 = DOMUtils.generateId();
            expect(id1).not.toBe(id2);
        });

        test('should generate IDs with comp- prefix', () => {
            const id = DOMUtils.generateId();
            expect(id).toMatch(/^comp-/);
        });
    });

    describe('escapeHtml', () => {
        test('should escape HTML special characters', () => {
            const escaped = DOMUtils.escapeHtml('<script>alert("xss")</script>');
            expect(escaped).not.toContain('<script>');
            expect(escaped).toContain('&lt;script&gt;');
        });

        test('should escape ampersands', () => {
            const escaped = DOMUtils.escapeHtml('A & B');
            expect(escaped).toContain('&amp;');
        });

        test('should return empty string for null/undefined', () => {
            expect(DOMUtils.escapeHtml(null)).toBe('');
            expect(DOMUtils.escapeHtml(undefined)).toBe('');
        });
    });

    describe('createElement', () => {
        test('should create element from HTML string', () => {
            const el = DOMUtils.createElement('<div class="test">Content</div>');
            expect(el.tagName).toBe('DIV');
            expect(el.className).toBe('test');
            expect(el.textContent).toBe('Content');
        });

        test('should create element with attributes', () => {
            const el = DOMUtils.createElement('<div data-id="123" data-type="test">Text</div>');
            expect(el.getAttribute('data-id')).toBe('123');
            expect(el.getAttribute('data-type')).toBe('test');
        });
    });
});

describe('ValidationUtils', () => {
    describe('validateComponent', () => {
        test('should reject component without type', () => {
            const result = ValidationUtils.validateComponent({ id: '123' });
            expect(result.valid).toBe(false);
            expect(result.errors).toContain('Component type is required');
        });

        test('should reject component without id', () => {
            const result = ValidationUtils.validateComponent({ type: 'text' });
            expect(result.valid).toBe(false);
            expect(result.errors).toContain('Component ID is required');
        });

        test('should validate input components require name', () => {
            const result = ValidationUtils.validateComponent({ type: 'text', id: '123' });
            expect(result.valid).toBe(false);
            expect(result.errors).toContain('Field name is required');
        });

        test('should validate result components require formula', () => {
            const result = ValidationUtils.validateComponent({ type: 'result', id: '123' });
            expect(result.valid).toBe(false);
            expect(result.errors).toContain('Formula is required');
        });

        test('should accept valid component', () => {
            const result = ValidationUtils.validateComponent({
                type: 'text',
                id: '123',
                name: 'field1'
            });
            expect(result.valid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });
    });
});

describe('CellUtils', () => {
    describe('getCellRef', () => {
        test('should calculate cell reference with offsets', () => {
            const result = CellUtils.getCellRef('A1', 1, 1);
            expect(result).toBe('B2');
        });

        test('should handle multi-letter columns', () => {
            const result = CellUtils.getCellRef('Z1', 1, 0);
            expect(result).toBe('AA1');
        });
    });

    describe('columnToIndex', () => {
        test('should convert single letter columns', () => {
            expect(CellUtils.columnToIndex('A')).toBe(0);
            expect(CellUtils.columnToIndex('B')).toBe(1);
            expect(CellUtils.columnToIndex('Z')).toBe(25);
        });

        test('should convert multi-letter columns', () => {
            expect(CellUtils.columnToIndex('AA')).toBe(26);
            expect(CellUtils.columnToIndex('AB')).toBe(27);
        });
    });

    describe('indexToColumn', () => {
        test('should convert index to single letter', () => {
            expect(CellUtils.indexToColumn(0)).toBe('A');
            expect(CellUtils.indexToColumn(1)).toBe('B');
            expect(CellUtils.indexToColumn(25)).toBe('Z');
        });

        test('should convert index to multi-letter', () => {
            expect(CellUtils.indexToColumn(26)).toBe('AA');
            expect(CellUtils.indexToColumn(27)).toBe('AB');
        });
    });

    describe('isValidCellRef', () => {
        test('should validate correct cell references', () => {
            expect(CellUtils.isValidCellRef('A1')).toBe(true);
            expect(CellUtils.isValidCellRef('Z99')).toBe(true);
            expect(CellUtils.isValidCellRef('AA100')).toBe(true);
        });

        test('should reject invalid cell references', () => {
            expect(CellUtils.isValidCellRef('1A')).toBe(false);
            expect(CellUtils.isValidCellRef('A')).toBe(false);
            expect(CellUtils.isValidCellRef('123')).toBe(false);
            expect(CellUtils.isValidCellRef('A-1')).toBe(false);
        });
    });

    describe('parseCellRef', () => {
        test('should parse valid cell reference', () => {
            const result = CellUtils.parseCellRef('B5');
            expect(result).toEqual({
                column: 'B',
                row: 5,
                columnIndex: 1
            });
        });

        test('should parse multi-letter column', () => {
            const result = CellUtils.parseCellRef('AA10');
            expect(result).toEqual({
                column: 'AA',
                row: 10,
                columnIndex: 26
            });
        });

        test('should return null for invalid reference', () => {
            const result = CellUtils.parseCellRef('invalid');
            expect(result).toBeNull();
        });
    });
});

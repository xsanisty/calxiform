/**
 * Utils Tests
 * Test utility functions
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

        test('should generate IDs with prefix', () => {
            const id = DOMUtils.generateId('test-');
            expect(id).toMatch(/^test-/);
        });
    });

    describe('escapeHtml', () => {
        test('should escape HTML special characters', () => {
            const escaped = DOMUtils.escapeHtml('<script>alert("xss")</script>');
            expect(escaped).not.toContain('<script>');
            expect(escaped).toContain('&lt;script&gt;');
        });

        test('should escape quotes', () => {
            const escaped = DOMUtils.escapeHtml('"test"');
            expect(escaped).toContain('&quot;');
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
        test('should create element with tag', () => {
            const el = DOMUtils.createElement('div');
            expect(el.tagName).toBe('DIV');
        });

        test('should set className', () => {
            const el = DOMUtils.createElement('div', { className: 'test-class' });
            expect(el.className).toBe('test-class');
        });

        test('should set attributes', () => {
            const el = DOMUtils.createElement('div', {
                attributes: { 'data-id': '123', 'data-type': 'test' }
            });
            expect(el.getAttribute('data-id')).toBe('123');
            expect(el.getAttribute('data-type')).toBe('test');
        });

        test('should set innerHTML', () => {
            const el = DOMUtils.createElement('div', { innerHTML: '<span>Test</span>' });
            expect(el.innerHTML).toBe('<span>Test</span>');
        });
    });
});

describe('ValidationUtils', () => {
    describe('isRequired', () => {
        test('should return true for empty required field', () => {
            const result = ValidationUtils.isRequired('', true);
            expect(result.valid).toBe(false);
        });

        test('should return true for non-empty required field', () => {
            const result = ValidationUtils.isRequired('value', true);
            expect(result.valid).toBe(true);
        });

        test('should return true for empty non-required field', () => {
            const result = ValidationUtils.isRequired('', false);
            expect(result.valid).toBe(true);
        });
    });

    describe('isNumber', () => {
        test('should validate numeric strings', () => {
            expect(ValidationUtils.isNumber('123').valid).toBe(true);
            expect(ValidationUtils.isNumber('123.45').valid).toBe(true);
            expect(ValidationUtils.isNumber('-123').valid).toBe(true);
        });

        test('should reject non-numeric strings', () => {
            expect(ValidationUtils.isNumber('abc').valid).toBe(false);
            expect(ValidationUtils.isNumber('12abc').valid).toBe(false);
        });

        test('should allow empty if not required', () => {
            expect(ValidationUtils.isNumber('', false).valid).toBe(true);
        });
    });

    describe('isEmail', () => {
        test('should validate email addresses', () => {
            expect(ValidationUtils.isEmail('test@example.com').valid).toBe(true);
            expect(ValidationUtils.isEmail('user.name@domain.co.uk').valid).toBe(true);
        });

        test('should reject invalid emails', () => {
            expect(ValidationUtils.isEmail('notanemail').valid).toBe(false);
            expect(ValidationUtils.isEmail('@example.com').valid).toBe(false);
            expect(ValidationUtils.isEmail('test@').valid).toBe(false);
        });
    });

    describe('minLength', () => {
        test('should validate minimum length', () => {
            expect(ValidationUtils.minLength('hello', 3).valid).toBe(true);
            expect(ValidationUtils.minLength('hi', 3).valid).toBe(false);
        });
    });

    describe('maxLength', () => {
        test('should validate maximum length', () => {
            expect(ValidationUtils.maxLength('hi', 5).valid).toBe(true);
            expect(ValidationUtils.maxLength('toolong', 5).valid).toBe(false);
        });
    });

    describe('inRange', () => {
        test('should validate numeric range', () => {
            expect(ValidationUtils.inRange(5, 0, 10).valid).toBe(true);
            expect(ValidationUtils.inRange(-5, 0, 10).valid).toBe(false);
            expect(ValidationUtils.inRange(15, 0, 10).valid).toBe(false);
        });
    });
});

describe('CellUtils', () => {
    describe('isValidCellName', () => {
        test('should validate cell names', () => {
            expect(CellUtils.isValidCellName('A1')).toBe(true);
            expect(CellUtils.isValidCellName('field_name')).toBe(true);
            expect(CellUtils.isValidCellName('myField123')).toBe(true);
        });

        test('should reject invalid cell names', () => {
            expect(CellUtils.isValidCellName('')).toBe(false);
            expect(CellUtils.isValidCellName('123field')).toBe(false);
            expect(CellUtils.isValidCellName('field-name')).toBe(false);
        });

        test('should reject reserved keywords', () => {
            expect(CellUtils.isValidCellName('function')).toBe(false);
            expect(CellUtils.isValidCellName('return')).toBe(false);
        });
    });

    describe('sanitizeCellName', () => {
        test('should sanitize cell names', () => {
            expect(CellUtils.sanitizeCellName('My Field')).toBe('my_field');
            expect(CellUtils.sanitizeCellName('Field-Name')).toBe('field_name');
            expect(CellUtils.sanitizeCellName('Field!@#Name')).toBe('field_name');
        });

        test('should remove leading numbers', () => {
            expect(CellUtils.sanitizeCellName('123field')).toBe('field');
        });

        test('should handle special characters', () => {
            expect(CellUtils.sanitizeCellName('field$name%test')).toBe('field_name_test');
        });
    });

    describe('generateCellName', () => {
        test('should generate cell name from label', () => {
            const name = CellUtils.generateCellName('First Name');
            expect(name).toBe('first_name');
        });

        test('should add suffix for uniqueness', () => {
            const name = CellUtils.generateCellName('Email', 2);
            expect(name).toBe('email_2');
        });
    });

    describe('parseCellReference', () => {
        test('should parse simple cell references', () => {
            const result = CellUtils.parseCellReference('A1');
            expect(result).toEqual({ isValid: true, cellName: 'A1' });
        });

        test('should parse field references', () => {
            const result = CellUtils.parseCellReference('field_name');
            expect(result).toEqual({ isValid: true, cellName: 'field_name' });
        });

        test('should reject invalid references', () => {
            const result = CellUtils.parseCellReference('invalid-ref');
            expect(result.isValid).toBe(false);
        });
    });
});

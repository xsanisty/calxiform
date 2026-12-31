/**
 * Validation utilities
 */

export const ValidationUtils = {
    NAME_RULE: 'Names start with a letter, and have only letters, numbers and _.',

    /**
     * Check if formulas can use a name
     * @param {string} name - Name to check
     * @returns {boolean} True if valid
     */
    isFormulaName(name) {
        return /^[a-z]\w*$/i.test(name) && !/^(true|false|null)$/i.test(name);
    },

    /**
     * Check if a field can have a cell address. Rows from 10000 are for tables without an address, see the renderer
     * @param {string} address - Address to check
     * @returns {boolean} True if valid
     */
    isAddress(address) {
        return /^[a-z]{1,3}[1-9]\d{0,3}$/i.test(address);
    },

    /**
     * Validate component configuration
     * @param {Object} component - Component to validate
     * @returns {Object} Validation result { valid: boolean, errors: string[] }
     */
    validateComponent(component) {
        const errors = [];

        if (!component.type) {
            errors.push('Component type is required');
        }

        if (!component.id) {
            errors.push('Component ID is required');
        }

        if (component.name && !this.isFormulaName(component.name)) {
            errors.push(`The name "${component.name}" can't be used in formulas. ${this.NAME_RULE}`);
        }

        if (component.address && !this.isAddress(component.address)) {
            errors.push(`"${component.address}" is not a cell address, such as A1 or B12`);
        }

        // Type-specific validation
        switch (component.type) {
            case 'text':
            case 'number':
            case 'currency':
            case 'date':
            case 'slider':
                if (!component.name && !component.address) {
                    errors.push('Field name is required');
                }
                if (component.step !== undefined && !(component.step > 0)) {
                    errors.push('The increment must be more than 0');
                }
                break;

            case 'result':
            case 'display':
                if (!component.formula) {
                    errors.push('Formula is required');
                }
                break;

            case 'divider':
                if (component.thickness !== undefined && !(component.thickness >= 1)) {
                    errors.push('The thickness must be at least 1');
                }
                if (component.width !== undefined && !(component.width >= 1 && component.width <= 100)) {
                    errors.push('The width must be from 1 to 100');
                }
                if (component.marginTop < 0 || component.marginBottom < 0) {
                    errors.push('A margin can\'t be less than 0');
                }
                break;

            case 'table':
                // A new table has no size yet and is shown as 3 by 3
                if (component.rows !== undefined && !(component.rows >= 1)) {
                    errors.push('Table must have at least 1 row');
                }
                if (component.cols !== undefined && !(component.cols >= 1)) {
                    errors.push('Table must have at least 1 column');
                }
                if (this.isAddress(component.address) && parseInt(component.address.match(/\d+/)[0]) + (component.rows || 3) > 10000) {
                    errors.push('The last row of the table must be at most 9999');
                }
                break;

            case 'chart':
                if (!component.chartType) {
                    errors.push('Chart type is required');
                }
                if (!component.dataSource || component.dataSource.length === 0) {
                    errors.push('Chart must have at least one data source');
                }
                break;
        }

        return {
            valid: errors.length === 0,
            errors
        };
    },

    /**
     * Validate formula syntax
     * @param {string} formula - Formula to validate
     * @returns {Object} Validation result { valid: boolean, error: string }
     */
    validateFormula(formula) {
        if (!formula || !formula.trim()) {
            return { valid: false, error: 'Formula cannot be empty' };
        }

        // Basic syntax check
        const balanced = this.checkBalancedParentheses(formula);
        if (!balanced) {
            return { valid: false, error: 'Unbalanced parentheses' };
        }

        return { valid: true, error: null };
    },

    /**
     * Check if parentheses are balanced
     * @param {string} str - String to check
     * @returns {boolean} True if balanced
     */
    checkBalancedParentheses(str) {
        let count = 0;
        for (let char of str) {
            if (char === '(') count++;
            if (char === ')') count--;
            if (count < 0) return false;
        }
        return count === 0;
    },

    /**
     * Validate field name (no spaces, valid JS identifier)
     * @param {string} name - Field name to validate
     * @returns {Object} Validation result { valid: boolean, error: string }
     */
    validateFieldName(name) {
        if (!name || !name.trim()) {
            return { valid: false, error: 'Field name cannot be empty' };
        }

        // Check if valid JavaScript identifier
        if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name)) {
            return {
                valid: false,
                error: 'Field name must start with a letter, underscore, or $ and contain only letters, numbers, underscores, or $'
            };
        }

        // Check reserved words
        const reserved = ['break', 'case', 'catch', 'class', 'const', 'continue', 'debugger',
                         'default', 'delete', 'do', 'else', 'export', 'extends', 'finally',
                         'for', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new',
                         'return', 'super', 'switch', 'this', 'throw', 'try', 'typeof', 'var',
                         'void', 'while', 'with', 'yield'];

        if (reserved.includes(name.toLowerCase())) {
            return { valid: false, error: 'Field name cannot be a JavaScript reserved word' };
        }

        return { valid: true, error: null };
    },

    /**
     * Validate number range
     * @param {number} value - Value to check
     * @param {number} min - Minimum value
     * @param {number} max - Maximum value
     * @returns {boolean} True if valid
     */
    isInRange(value, min, max) {
        if (min !== undefined && value < min) return false;
        if (max !== undefined && value > max) return false;
        return true;
    },

    /**
     * Sanitize text input
     * @param {string} text - Text to sanitize
     * @returns {string} Sanitized text
     */
    sanitizeText(text) {
        if (text === null || text === undefined) {
            return '';
        }
        return String(text).trim();
    }
};

/**
 * Base Component Abstract Class
 * All calculator components extend from this base
 */

import { DOMUtils } from '../utils/DOMUtils.js';
import { ValidationUtils } from '../utils/ValidationUtils.js';

export class BaseComponent {
    /**
     * Constructor
     * @param {Object} config - Component configuration
     */
    constructor(config = {}) {
        this.config = config;
        this.id = config.id || DOMUtils.generateId();
        this.type = this.getType();
    }

    /**
     * Get component type - must be overridden
     * @returns {string} Component type
     */
    getType() {
        throw new Error('getType() must be implemented by subclass');
    }

    /**
     * Get component category for drawer organization
     * @returns {string} Category (input, display, layout, advanced)
     */
    getCategory() {
        throw new Error('getCategory() must be implemented by subclass');
    }

    /**
     * Get component group within category for drawer organization
     * @returns {string} Group name for sub-categorization
     */
    getGroup() {
        return 'default'; // Override in subclasses for specific grouping
    }

    /**
     * Get component display name
     * @returns {string} Display name
     */
    getDisplayName() {
        throw new Error('getDisplayName() must be implemented by subclass');
    }

    /**
     * Get component description for drawer
     * @returns {string} Short description
     */
    getDescription() {
        return ''; // Override in subclasses
    }

    /**
     * Get component icon class
     * @returns {string} Icon class (dashicons)
     */
    getIcon() {
        return 'dashicons-admin-generic';
    }

    /**
     * Check if component can contain other components
     * @returns {boolean} True if droppable container
     */
    isDroppable() {
        return false;
    }

    /**
     * Lifecycle: Called when component is mounted to canvas
     * Override to initialize dropzones, event listeners, etc.
     * @param {HTMLElement} element - The component DOM element
     */
    onMount(element) {
        // Override in subclasses if needed
    }

    /**
     * Lifecycle: Called when another component is dropped onto this component
     * Only called if isDroppable() returns true
     * @param {Object} droppedComponent - The dropped component data
     * @param {HTMLElement} element - This component's DOM element
     */
    onDrop(droppedComponent, element) {
        // Override in subclasses if needed
    }

    /**
     * Lifecycle: Called before component is removed from canvas
     * Override to cleanup event listeners, etc.
     * @param {HTMLElement} element - The component DOM element
     */
    onUnmount(element) {
        // Override in subclasses if needed
    }

    /**
     * Generate drawer item HTML
     * @returns {string} Drawer item HTML
     */
    getDrawerItem() {
        return `
            <div class="wpcalx-component-item" draggable="true" data-type="${this.type}">
                <span class="dashicons ${this.getIcon()}"></span>
                <div class="wpcalx-component-info">
                    <strong>${DOMUtils.escapeHtml(this.getDisplayName())}</strong>
                    <small>${DOMUtils.escapeHtml(this.getDescription())}</small>
                </div>
            </div>
        `;
    }

    /**
     * Generate canvas component HTML
     * @returns {string} Canvas component HTML
     */
    getCanvasComponent() {
        throw new Error('getCanvasComponent() must be implemented by subclass');
    }

    /**
     * Generate editor modal content (field groups)
     * @returns {Array<Object>} Array of field group objects
     */
    getEditorFields() {
        throw new Error('getEditorFields() must be implemented by subclass');
    }

    /**
     * Generate preview HTML
     * @returns {string} Preview HTML
     */
    getPreviewContent() {
        throw new Error('getPreviewContent() must be implemented by subclass');
    }

    /**
     * Validate component configuration
     * @returns {Object} Validation result { valid: boolean, errors: string[] }
     */
    validate() {
        return ValidationUtils.validateComponent(this.config);
    }

    /**
     * Get default configuration for component type
     * @returns {Object} Default configuration
     */
    static getDefaultConfig() {
        return {
            label: '',
            name: '',
            placeholder: '',
            helpText: '',
            required: false
        };
    }

    /**
     * Helper: Build common label HTML
     * @param {string} label - Label text
     * @param {boolean} required - Is required field
     * @returns {string} Label HTML
     */
    buildLabel(label, required = false) {
        if (!label) return '';
        const requiredMark = required ? '<span class="wpcalx-required">*</span>' : '';
        return `<label>${DOMUtils.escapeHtml(label)}${requiredMark}</label>`;
    }

    /**
     * Helper: Build help text HTML
     * @param {string} helpText - Help text
     * @returns {string} Help text HTML
     */
    buildHelpText(helpText) {
        if (!helpText) return '';
        return `<div class="wpcalx-help-text">${DOMUtils.escapeHtml(helpText)}</div>`;
    }

    /**
     * Helper: Build wrapper with label and help text
     * @param {string} label - Label text
     * @param {string} content - Field HTML content
     * @param {string} helpText - Help text
     * @param {boolean} required - Is required
     * @returns {string} Complete field HTML
     */
    buildFieldWrapper(label, content, helpText = '', required = false) {
        return `
            <div class="wpcalx-field-wrapper">
                ${this.buildLabel(label, required)}
                ${content}
                ${this.buildHelpText(helpText)}
            </div>
        `;
    }

    /**
     * Get common editor fields (label, name, etc.)
     * @returns {Object} Common fields group
     */
    getCommonEditorFields() {
        return {
            title: 'Basic Settings',
            fields: [
                {
                    type: 'text',
                    name: 'label',
                    label: 'Label',
                    value: this.config.label || ''
                },
                {
                    type: 'text',
                    name: 'name',
                    label: 'Field Name',
                    value: this.config.name || '',
                    helpText: 'Unique identifier for calculations (no spaces)'
                },
                {
                    type: 'text',
                    name: 'placeholder',
                    label: 'Placeholder',
                    value: this.config.placeholder || ''
                },
                {
                    type: 'text',
                    name: 'helpText',
                    label: 'Help Text',
                    value: this.config.helpText || ''
                },
                {
                    type: 'checkbox',
                    name: 'required',
                    label: 'Required',
                    value: this.config.required || false
                }
            ]
        };
    }

    /**
     * Update configuration
     * @param {Object} newConfig - New configuration
     */
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }

    /**
     * Serialize to JSON
     * @returns {Object} JSON representation
     */
    toJSON() {
        return {
            id: this.id,
            type: this.type,
            ...this.config
        };
    }
}

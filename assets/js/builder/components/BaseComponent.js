/**
 * Base Component Abstract Class
 * All calculator components extend from this base
 */

import { DOMUtils } from '../utils/DOMUtils.js';
import { ValidationUtils } from '../utils/ValidationUtils.js';

// Where the label is shown. Styled in assets/css/frontend.css
export const LABEL_POSITIONS = [
    { value: 'top', label: 'Above' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
    { value: 'floating', label: 'Floating, inside the field' },
    { value: 'hidden', label: 'Hidden' }
];

export class BaseComponent {
    #element;

    /**
     * Constructor
     * @param {Object} config - Component configuration
     */
    constructor(config = {}) {
        this.config = config;
        this.id = config.id || DOMUtils.generateId();
        this.type = this.getType();
        this.#element = null;
        this.children = []; // For droppable components
    }

    set element(el) {
        if (el !== null && !(el instanceof HTMLElement)) {
            throw new Error('Element must be an instance of HTMLElement');
        }

        this.#element = el;
    }

    get element() {
        return this.#element;
    }

    /**
     * Add child component
     * @param {BaseComponent} component - Child component to add
     * @param {number|string} slot - Optional slot/column index for components with multiple drop zones
     */
    addChild(component, slot = null) {
        if (!this.isDroppable()) {
            throw new Error(`Component ${this.type} is not droppable`);
        }

        if (slot !== null) {
            // For components with multiple slots (like row columns)
            if (!this.childrenBySlot) {
                this.childrenBySlot = {};
            }
            if (!this.childrenBySlot[slot]) {
                this.childrenBySlot[slot] = [];
            }
            this.childrenBySlot[slot].push(component);
        } else {
            this.children.push(component);
        }
    }

    /**
     * Remove child component
     * @param {string} componentId - ID of child to remove
     */
    removeChild(componentId) {
        // Remove from main children array
        this.children = this.children.filter(c => c.id !== componentId);

        // Remove from slotted children
        if (this.childrenBySlot) {
            Object.keys(this.childrenBySlot).forEach(slot => {
                this.childrenBySlot[slot] = this.childrenBySlot[slot].filter(c => c.id !== componentId);
            });
        }
    }

    /**
     * Get children for a specific slot
     * @param {number|string} slot - Slot/column index
     * @returns {Array<BaseComponent>} Children in that slot
     */
    getChildrenInSlot(slot) {
        if (!this.childrenBySlot || !this.childrenBySlot[slot]) {
            return [];
        }
        return this.childrenBySlot[slot];
    }

    /**
     * Get all children (across all slots)
     * @returns {Array<BaseComponent>} All children
     */
    getAllChildren() {
        const allChildren = [...this.children];
        if (this.childrenBySlot) {
            Object.values(this.childrenBySlot).forEach(slotChildren => {
                allChildren.push(...slotChildren);
            });
        }
        return allChildren;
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
     * Get component section within category for drawer organization
     * @returns {string} Section name for sub-categorization
     */
    getSection() {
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
     * Lifecycle: Called when component is first dropped into canvas
     * Override to perform initialization that should only happen once on first drop
     * @param {HTMLElement} element - The component DOM element
     * @param {string} source - Where component was dropped from ('drawer', 'canvas', 'dropzone')
     */
    onFirstDrop(element, source) {
        // Override in subclasses
    }

    /**
     * Lifecycle: Called every time component is dropped (moved)
     * Override to handle drop events, update positions, etc.
     * @param {HTMLElement} element - The component DOM element
     * @param {string} source - Where component was dropped from ('drawer', 'canvas', 'dropzone')
     * @param {HTMLElement} target - Where component was dropped to
     */
    onDrop(element, source, target) {
        // Override in subclasses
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
     * Lifecycle: Called when component configuration is updated (before onUpdated)
     * Override to update the DOM element in place instead of full re-render
     * Return true to skip default update behavior
     * @param {HTMLElement} element - The component DOM element
     * @param {Object} oldConfig - The previous configuration
     * @param {Object} newConfig - The new configuration
     * @returns {boolean} True if component handled the update, false to use default
     */
    onUpdate(element, oldConfig, newConfig) {
        // Override in subclasses if needed
        return false;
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
     * Lifecycle: Called when the edit modal is opened for this component
     * Use this to initialize custom editors like WYSIWYG, CodeMirror, etc.
     * @param {HTMLElement} modal - The modal element
     * @param {HTMLElement} body - The modal body element
     */
    onEditorOpen(modal, body) {
        // Override in subclasses if needed
    }

    /**
     * Generate drawer item HTML
     * @returns {string} Drawer item HTML
     */
    getDrawerItem() {
        return `
            <div class="calxiform-component-item" draggable="true" data-type="${this.type}" data-tooltip="${DOMUtils.escapeHtml(this.getDisplayName())}">
                <span class="dashicons ${this.getIcon()}"></span>
                <div class="calxiform-component-info">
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
     * Validate component configuration
     * @returns {Object} Validation result { valid: boolean, errors: string[] }
     */
    validate() {
        return ValidationUtils.validateComponent({
            type: this.type,
            id: this.id,
            ...this.config
        });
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
     * How formulas can refer to the component, shown on the canvas
     * @param {Object} config - Configuration
     * @returns {string} Name and cell address
     */
    getReference({ name, address } = this.config) {
        return [name && `Name: ${name}`, address && `Cell: ${address.toUpperCase()}`].filter(Boolean).join(', ');
    }

    /**
     * Show the changed name and cell address on the canvas
     * @param {HTMLElement} element - Component on the canvas
     * @param {Object} newConfig - Changed configuration
     */
    updateReference(element, newConfig) {
        const reference = element.querySelector('.calxiform-field-name');
        if (reference) reference.textContent = this.getReference(newConfig);
    }

    /**
     * Editor field for the cell address
     * @returns {Object} Field
     */
    getAddressField() {
        return {
            type: 'text',
            name: 'address',
            label: 'Cell Address',
            value: this.config.address || '',
            helpText: 'Optional, lets formulas use a cell such as A1 or a range such as A1:A5'
        };
    }

    /**
     * Editor fields for the conditional formatting
     * @returns {Object} Fields group
     */
    getConditionFields() {
        return {
            title: 'Conditional Formatting',
            fields: [
                {
                    type: 'conditions',
                    name: 'conditions',
                    value: this.config.conditions,
                    helpText: 'The first condition that is met is used. A formula can compare with other fields, such as =income',
                    width: 'full'
                }
            ]
        };
    }

    /**
     * Editor field for the increment of a number
     * @param {number} standard - Increment if none is set
     * @returns {Object} Field
     */
    getStepField(standard = 1) {
        return {
            type: 'number',
            name: 'step',
            label: 'Increment',
            value: this.config.step || standard,
            helpText: 'How much one step of the arrows or slider changes the value, such as 0.5 or 100'
        };
    }

    /**
     * Editor field for the place of the label
     * @returns {Object} Field
     */
    getLabelPositionField() {
        return {
            type: 'select',
            name: 'labelPosition',
            label: 'Label Position',
            value: this.config.labelPosition || '',
            options: [{ value: '', label: 'Default' }, ...LABEL_POSITIONS],
            helpText: 'The default is set in Calculator Settings'
        };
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
                this.getLabelPositionField(),
                {
                    type: 'text',
                    name: 'name',
                    label: 'Field Name',
                    value: this.config.name || '',
                    helpText: 'Unique identifier for calculations (no spaces)'
                },
                this.getAddressField(),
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

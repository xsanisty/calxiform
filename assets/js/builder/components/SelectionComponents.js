/**
 * Selection Components (Select, Radio, Checkbox)
 */

import { BaseComponent } from './BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';

/**
 * Select Dropdown Component
 */
export class SelectComponent extends BaseComponent {
    getType() {
        return 'select';
    }

    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Selection';
    }

    getDisplayName() {
        return 'Select Dropdown';
    }

    getDescription() {
        return 'Select from options';
    }

    getIcon() {
        return 'dashicons-list-view';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Select Dropdown';
        const options = this.config.options || [];

        return `
            <div class="calxiform-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
                <div class="calxiform-component-header">
                    <span class="calxiform-component-drag-handle dashicons dashicons-move"></span>
                    <span class="calxiform-component-title">${DOMUtils.escapeHtml(label)}</span>
                    <div class="calxiform-component-actions">
                        <button class="calxiform-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="calxiform-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="calxiform-component-preview">
                    <select disabled class="calxiform-preview-input">
                        ${options.map(opt => `<option>${DOMUtils.escapeHtml(opt.label || opt.value)}</option>`).join('')}
                    </select>
                    <div class="calxiform-field-name">${DOMUtils.escapeHtml(this.getReference())}</div>
                    <div class="calxiform-field-info">${options.length} options</div>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields(),
            {
                title: 'Options',
                fields: [
                    {
                        type: 'options-list',
                        name: 'options',
                        label: 'Options',
                        value: this.config.options || [],
                        helpText: 'Add options with label and value'
                    },
                    {
                        type: 'text',
                        name: 'defaultValue',
                        label: 'Default Selected Value',
                        value: this.config.defaultValue || ''
                    }
                ]
            },
            this.getConditionFields()
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.calxiform-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Select Dropdown';
        }

        const preview = element.querySelector('.calxiform-component-preview');
        if (preview) {
            // Update select options
            const select = preview.querySelector('.calxiform-preview-input');
            if (select) {
                const options = newConfig.options || [];
                select.innerHTML = options.map(opt =>
                    `<option>${DOMUtils.escapeHtml(opt.label || opt.value)}</option>`
                ).join('');
            }

            this.updateReference(element, newConfig);

            // Update options count
            const infoDiv = preview.querySelector('.calxiform-field-info');
            if (infoDiv) {
                const options = newConfig.options || [];
                infoDiv.textContent = `${options.length} options`;
            }
        }

        return true; // Handled update
    }
}

/**
 * Radio Button Component
 */
export class RadioComponent extends BaseComponent {
    getType() {
        return 'radio';
    }

    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Selection';
    }

    getDisplayName() {
        return 'Radio Buttons';
    }

    getDescription() {
        return 'Single choice selection';
    }

    getIcon() {
        return 'dashicons-marker';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Radio Buttons';
        const options = this.config.options || [];

        return `
            <div class="calxiform-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
                <div class="calxiform-component-header">
                    <span class="calxiform-component-drag-handle dashicons dashicons-move"></span>
                    <span class="calxiform-component-title">${DOMUtils.escapeHtml(label)}</span>
                    <div class="calxiform-component-actions">
                        <button class="calxiform-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="calxiform-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="calxiform-component-preview">
                    <div class="calxiform-radio-group">
                        ${options.slice(0, 3).map(opt => `
                            <label>
                                <input type="radio" disabled>
                                ${DOMUtils.escapeHtml(opt.label || opt.value)}
                            </label>
                        `).join('')}
                    </div>
                    <div class="calxiform-field-name">${DOMUtils.escapeHtml(this.getReference())}</div>
                    <div class="calxiform-field-info">${options.length} options</div>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields(),
            {
                title: 'Options',
                fields: [
                    {
                        type: 'options-list',
                        name: 'options',
                        label: 'Options',
                        value: this.config.options || [],
                        helpText: 'Add radio button options'
                    },
                    {
                        type: 'text',
                        name: 'defaultValue',
                        label: 'Default Selected Value',
                        value: this.config.defaultValue || ''
                    },
                    {
                        type: 'select',
                        name: 'layout',
                        label: 'Layout',
                        value: this.config.layout || 'vertical',
                        options: [
                            { value: 'vertical', label: 'Vertical' },
                            { value: 'horizontal', label: 'Horizontal' }
                        ]
                    }
                ]
            },
            this.getConditionFields()
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.calxiform-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Radio Buttons';
        }

        const preview = element.querySelector('.calxiform-component-preview');
        if (preview) {
            // Update radio group
            const radioGroup = preview.querySelector('.calxiform-radio-group');
            if (radioGroup) {
                const options = newConfig.options || [];
                radioGroup.innerHTML = options.slice(0, 3).map(opt => `
                    <label>
                        <input type="radio" disabled>
                        ${DOMUtils.escapeHtml(opt.label || opt.value)}
                    </label>
                `).join('');
            }

            this.updateReference(element, newConfig);

            // Update options count
            const infoDiv = preview.querySelector('.calxiform-field-info');
            if (infoDiv) {
                const options = newConfig.options || [];
                infoDiv.textContent = `${options.length} options`;
            }
        }

        return true; // Handled update
    }
}

/**
 * Checkbox Component
 */
export class CheckboxComponent extends BaseComponent {
    getType() {
        return 'checkbox';
    }

    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Selection';
    }

    getDisplayName() {
        return 'Checkbox';
    }

    getDescription() {
        return 'Toggle option';
    }

    getIcon() {
        return 'dashicons-yes';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Checkbox';
        const options = this.config.options || [];
        const isSingle = !options || options.length === 0;

        return `
            <div class="calxiform-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="calxiform-component-header">
                    <span class="calxiform-component-drag-handle dashicons dashicons-move"></span>
                    <span class="calxiform-component-title">${DOMUtils.escapeHtml(label)}</span>
                    <div class="calxiform-component-actions">
                        <button class="calxiform-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="calxiform-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="calxiform-component-preview">
                    ${isSingle ? `
                        <label>
                            <input type="checkbox" disabled>
                            ${DOMUtils.escapeHtml(label)}
                        </label>
                    ` : `
                        <div class="calxiform-checkbox-group">
                            ${options.slice(0, 3).map(opt => `
                                <label>
                                    <input type="checkbox" disabled>
                                    ${DOMUtils.escapeHtml(opt.label || opt.value)}
                                </label>
                            `).join('')}
                        </div>
                    `}
                    <div class="calxiform-field-name">${DOMUtils.escapeHtml(this.getReference())}</div>
                    ${!isSingle ? `<div class="calxiform-field-info">${options.length} options</div>` : ''}
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields(),
            {
                title: 'Checkbox Settings',
                fields: [
                    {
                        type: 'select',
                        name: 'checkboxType',
                        label: 'Type',
                        value: this.config.checkboxType || 'single',
                        options: [
                            { value: 'single', label: 'Single Checkbox' },
                            { value: 'group', label: 'Checkbox Group' }
                        ],
                        helpText: 'Single checkbox or multiple checkboxes'
                    },
                    {
                        type: 'options-list',
                        name: 'options',
                        label: 'Options (for group)',
                        value: this.config.options || [],
                        helpText: 'Add checkbox options (only for group type)'
                    },
                    {
                        type: 'text',
                        name: 'checkedValue',
                        label: 'Checked Value',
                        value: this.config.checkedValue || '1',
                        helpText: 'Value when checked (for single checkbox)'
                    },
                    {
                        type: 'text',
                        name: 'uncheckedValue',
                        label: 'Unchecked Value',
                        value: this.config.uncheckedValue || '0',
                        helpText: 'Value when unchecked (for single checkbox)'
                    },
                    {
                        type: 'checkbox',
                        name: 'defaultChecked',
                        label: 'Default Checked',
                        value: this.config.defaultChecked || false
                    }
                ]
            },
            this.getConditionFields()
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.calxiform-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Checkbox';
        }

        const preview = element.querySelector('.calxiform-component-preview');
        if (preview) {
            const options = newConfig.options || [];
            const isSingle = !options || options.length === 0;

            // Rebuild preview content based on type
            if (isSingle) {
                // Single checkbox
                const existingLabel = preview.querySelector('label:not(.calxiform-checkbox-group label)');
                if (existingLabel) {
                    const labelText = existingLabel.querySelector('input + span, input');
                    if (labelText && labelText.tagName === 'SPAN') {
                        labelText.textContent = newConfig.label;
                    } else if (labelText) {
                        labelText.nextSibling.textContent = newConfig.label;
                    }
                } else {
                    // Recreate as single
                    preview.innerHTML = `
                        <label>
                            <input type="checkbox" disabled>
                            ${DOMUtils.escapeHtml(newConfig.label)}
                        </label>
                    `;
                }
            } else {
                // Checkbox group
                let checkboxGroup = preview.querySelector('.calxiform-checkbox-group');
                if (!checkboxGroup) {
                    checkboxGroup = document.createElement('div');
                    checkboxGroup.className = 'calxiform-checkbox-group';
                    preview.insertBefore(checkboxGroup, preview.firstChild);
                    // Remove single checkbox label if exists
                    const singleLabel = preview.querySelector('label:not(.calxiform-checkbox-group label)');
                    if (singleLabel) singleLabel.remove();
                }
                checkboxGroup.innerHTML = options.slice(0, 3).map(opt => `
                    <label>
                        <input type="checkbox" disabled>
                        ${DOMUtils.escapeHtml(opt.label || opt.value)}
                    </label>
                `).join('');
            }

            this.updateReference(element, newConfig);

            // Update options count for groups
            let infoDiv = preview.querySelector('.calxiform-field-info');
            if (!isSingle) {
                if (infoDiv) {
                    infoDiv.textContent = `${options.length} options`;
                } else {
                    infoDiv = document.createElement('div');
                    infoDiv.className = 'calxiform-field-info';
                    infoDiv.textContent = `${options.length} options`;
                    preview.appendChild(infoDiv);
                }
            } else if (infoDiv) {
                infoDiv.remove();
            }
        }

        return true; // Handled update
    }
}

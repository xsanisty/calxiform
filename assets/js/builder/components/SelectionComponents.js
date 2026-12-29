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
        const name = this.config.name || '';
        const options = this.config.options || [];

        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">${DOMUtils.escapeHtml(label)}</span>
                    <div class="wpcalx-component-actions">
                        <button class="wpcalx-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="wpcalx-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="wpcalx-component-preview">
                    <select disabled class="wpcalx-preview-input">
                        ${options.map(opt => `<option>${DOMUtils.escapeHtml(opt.label || opt.value)}</option>`).join('')}
                    </select>
                    ${name ? `<div class="wpcalx-field-name">Name: ${DOMUtils.escapeHtml(name)}</div>` : ''}
                    <div class="wpcalx-field-info">${options.length} options</div>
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
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Select Dropdown';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            // Update select options
            const select = preview.querySelector('.wpcalx-preview-input');
            if (select) {
                const options = newConfig.options || [];
                select.innerHTML = options.map(opt =>
                    `<option>${DOMUtils.escapeHtml(opt.label || opt.value)}</option>`
                ).join('');
            }

            // Update name display
            let nameDiv = preview.querySelector('.wpcalx-field-name');
            if (newConfig.name) {
                if (nameDiv) {
                    nameDiv.textContent = `Name: ${newConfig.name}`;
                } else {
                    nameDiv = document.createElement('div');
                    nameDiv.className = 'wpcalx-field-name';
                    nameDiv.textContent = `Name: ${newConfig.name}`;
                    preview.appendChild(nameDiv);
                }
            } else if (nameDiv) {
                nameDiv.remove();
            }

            // Update options count
            const infoDiv = preview.querySelector('.wpcalx-field-info');
            if (infoDiv) {
                const options = newConfig.options || [];
                infoDiv.textContent = `${options.length} options`;
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const name = this.config.name || this.id;
        const options = this.config.options || [];
        const defaultValue = this.config.defaultValue || '';

        const optionsHTML = options.map(opt => {
            const value = opt.value || opt.label;
            const selected = value === defaultValue ? 'selected' : '';
            return `<option value="${DOMUtils.escapeHtml(value)}" ${selected}>${DOMUtils.escapeHtml(opt.label)}</option>`;
        }).join('');

        const select = `<select name="${DOMUtils.escapeHtml(name)}"
                               data-cell="${DOMUtils.escapeHtml(name)}"
                               ${this.config.required ? 'required' : ''}
                               class="wpcalx-input">
                            ${optionsHTML}
                        </select>`;

        return this.buildFieldWrapper(this.config.label, select, this.config.helpText, this.config.required);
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
        const name = this.config.name || '';
        const options = this.config.options || [];

        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">${DOMUtils.escapeHtml(label)}</span>
                    <div class="wpcalx-component-actions">
                        <button class="wpcalx-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="wpcalx-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="wpcalx-component-preview">
                    <div class="wpcalx-radio-group">
                        ${options.slice(0, 3).map(opt => `
                            <label>
                                <input type="radio" disabled>
                                ${DOMUtils.escapeHtml(opt.label || opt.value)}
                            </label>
                        `).join('')}
                    </div>
                    ${name ? `<div class="wpcalx-field-name">Name: ${DOMUtils.escapeHtml(name)}</div>` : ''}
                    <div class="wpcalx-field-info">${options.length} options</div>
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
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Radio Buttons';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            // Update radio group
            const radioGroup = preview.querySelector('.wpcalx-radio-group');
            if (radioGroup) {
                const options = newConfig.options || [];
                radioGroup.innerHTML = options.slice(0, 3).map(opt => `
                    <label>
                        <input type="radio" disabled>
                        ${DOMUtils.escapeHtml(opt.label || opt.value)}
                    </label>
                `).join('');
            }

            // Update name display
            let nameDiv = preview.querySelector('.wpcalx-field-name');
            if (newConfig.name) {
                if (nameDiv) {
                    nameDiv.textContent = `Name: ${newConfig.name}`;
                } else {
                    nameDiv = document.createElement('div');
                    nameDiv.className = 'wpcalx-field-name';
                    nameDiv.textContent = `Name: ${newConfig.name}`;
                    preview.appendChild(nameDiv);
                }
            } else if (nameDiv) {
                nameDiv.remove();
            }

            // Update options count
            const infoDiv = preview.querySelector('.wpcalx-field-info');
            if (infoDiv) {
                const options = newConfig.options || [];
                infoDiv.textContent = `${options.length} options`;
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const name = this.config.name || this.id;
        const options = this.config.options || [];
        const defaultValue = this.config.defaultValue || '';
        const layout = this.config.layout || 'vertical';

        const optionsHTML = options.map((opt, index) => {
            const value = opt.value || opt.label;
            const checked = value === defaultValue ? 'checked' : '';
            const radioId = `${name}_${index}`;
            return `
                <label for="${radioId}" class="wpcalx-radio-label">
                    <input type="radio"
                           id="${radioId}"
                           name="${DOMUtils.escapeHtml(name)}"
                           data-cell="${DOMUtils.escapeHtml(name)}"
                           value="${DOMUtils.escapeHtml(value)}"
                           ${checked}
                           ${this.config.required ? 'required' : ''}
                           class="wpcalx-radio">
                    <span>${DOMUtils.escapeHtml(opt.label)}</span>
                </label>
            `;
        }).join('');

        const radioGroup = `<div class="wpcalx-radio-group wpcalx-radio-${layout}">${optionsHTML}</div>`;

        return this.buildFieldWrapper(this.config.label, radioGroup, this.config.helpText, this.config.required);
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
        const name = this.config.name || '';
        const options = this.config.options || [];
        const isSingle = !options || options.length === 0;

        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">${DOMUtils.escapeHtml(label)}</span>
                    <div class="wpcalx-component-actions">
                        <button class="wpcalx-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="wpcalx-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="wpcalx-component-preview">
                    ${isSingle ? `
                        <label>
                            <input type="checkbox" disabled>
                            ${DOMUtils.escapeHtml(label)}
                        </label>
                    ` : `
                        <div class="wpcalx-checkbox-group">
                            ${options.slice(0, 3).map(opt => `
                                <label>
                                    <input type="checkbox" disabled>
                                    ${DOMUtils.escapeHtml(opt.label || opt.value)}
                                </label>
                            `).join('')}
                        </div>
                    `}
                    ${name ? `<div class="wpcalx-field-name">Name: ${DOMUtils.escapeHtml(name)}</div>` : ''}
                    ${!isSingle ? `<div class="wpcalx-field-info">${options.length} options</div>` : ''}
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
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Checkbox';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            const options = newConfig.options || [];
            const isSingle = !options || options.length === 0;

            // Rebuild preview content based on type
            if (isSingle) {
                // Single checkbox
                const existingLabel = preview.querySelector('label:not(.wpcalx-checkbox-group label)');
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
                let checkboxGroup = preview.querySelector('.wpcalx-checkbox-group');
                if (!checkboxGroup) {
                    checkboxGroup = document.createElement('div');
                    checkboxGroup.className = 'wpcalx-checkbox-group';
                    preview.insertBefore(checkboxGroup, preview.firstChild);
                    // Remove single checkbox label if exists
                    const singleLabel = preview.querySelector('label:not(.wpcalx-checkbox-group label)');
                    if (singleLabel) singleLabel.remove();
                }
                checkboxGroup.innerHTML = options.slice(0, 3).map(opt => `
                    <label>
                        <input type="checkbox" disabled>
                        ${DOMUtils.escapeHtml(opt.label || opt.value)}
                    </label>
                `).join('');
            }

            // Update name display
            let nameDiv = preview.querySelector('.wpcalx-field-name');
            if (newConfig.name) {
                if (nameDiv) {
                    nameDiv.textContent = `Name: ${newConfig.name}`;
                } else {
                    nameDiv = document.createElement('div');
                    nameDiv.className = 'wpcalx-field-name';
                    nameDiv.textContent = `Name: ${newConfig.name}`;
                    preview.appendChild(nameDiv);
                }
            } else if (nameDiv) {
                nameDiv.remove();
            }

            // Update options count for groups
            let infoDiv = preview.querySelector('.wpcalx-field-info');
            if (!isSingle) {
                if (infoDiv) {
                    infoDiv.textContent = `${options.length} options`;
                } else {
                    infoDiv = document.createElement('div');
                    infoDiv.className = 'wpcalx-field-info';
                    infoDiv.textContent = `${options.length} options`;
                    preview.appendChild(infoDiv);
                }
            } else if (infoDiv) {
                infoDiv.remove();
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const name = this.config.name || this.id;
        const checkboxType = this.config.checkboxType || 'single';
        const options = this.config.options || [];
        const checkedValue = this.config.checkedValue || '1';
        const uncheckedValue = this.config.uncheckedValue || '0';
        const defaultChecked = this.config.defaultChecked || false;

        if (checkboxType === 'single') {
            const checked = defaultChecked ? 'checked' : '';
            const checkbox = `
                <label class="wpcalx-checkbox-label">
                    <input type="checkbox"
                           name="${DOMUtils.escapeHtml(name)}"
                           data-cell="${DOMUtils.escapeHtml(name)}"
                           data-checked-value="${DOMUtils.escapeHtml(checkedValue)}"
                           data-unchecked-value="${DOMUtils.escapeHtml(uncheckedValue)}"
                           ${checked}
                           ${this.config.required ? 'required' : ''}
                           class="wpcalx-checkbox">
                    <span>${DOMUtils.escapeHtml(this.config.label)}</span>
                </label>
            `;
            return this.buildFieldWrapper('', checkbox, this.config.helpText, this.config.required);
        } else {
            const optionsHTML = options.map((opt, index) => {
                const value = opt.value || opt.label;
                const checkboxId = `${name}_${index}`;
                return `
                    <label for="${checkboxId}" class="wpcalx-checkbox-label">
                        <input type="checkbox"
                               id="${checkboxId}"
                               name="${DOMUtils.escapeHtml(name)}[]"
                               data-cell="${DOMUtils.escapeHtml(name)}"
                               value="${DOMUtils.escapeHtml(value)}"
                               ${this.config.required ? 'required' : ''}
                               class="wpcalx-checkbox">
                        <span>${DOMUtils.escapeHtml(opt.label)}</span>
                    </label>
                `;
            }).join('');

            const checkboxGroup = `<div class="wpcalx-checkbox-group">${optionsHTML}</div>`;
            return this.buildFieldWrapper(this.config.label, checkboxGroup, this.config.helpText, this.config.required);
        }
    }
}

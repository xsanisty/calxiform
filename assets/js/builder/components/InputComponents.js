/**
 * Input Components (Text, Number, Currency, Date, Slider)
 */

import { BaseComponent } from './BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';

/**
 * Text Input Component
 */
export class TextComponent extends BaseComponent {
    getType() {
        return 'text';
    }

    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Text & Number';
    }

    getDisplayName() {
        return 'Text Input';
    }

    getDescription() {
        return 'Single line text field';
    }

    getIcon() {
        return 'dashicons-text';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Text Input';
        const name = this.config.name || '';
        const placeholder = this.config.placeholder || '';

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
                    <input type="text"
                           placeholder="${DOMUtils.escapeHtml(placeholder)}"
                           disabled
                           class="wpcalx-preview-input">
                    ${name ? `<div class="wpcalx-field-name">Name: ${DOMUtils.escapeHtml(name)}</div>` : ''}
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields()
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Text Input';
        }

        // Update placeholder
        const input = element.querySelector('.wpcalx-preview-input');
        if (input) {
            input.placeholder = newConfig.placeholder || '';
        }

        // Update name display
        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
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
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const label = this.buildLabel(this.config.label, this.config.required);
        const placeholder = this.config.placeholder || '';
        const helpText = this.buildHelpText(this.config.helpText);
        const name = this.config.name || this.id;

        const input = `<input type="text"
                              name="${DOMUtils.escapeHtml(name)}"
                              data-cell="${DOMUtils.escapeHtml(name)}"
                              placeholder="${DOMUtils.escapeHtml(placeholder)}"
                              ${this.config.required ? 'required' : ''}
                              class="wpcalx-input">`;

        return this.buildFieldWrapper(this.config.label, input, this.config.helpText, this.config.required);
    }
}

/**
 * Number Input Component
 */
export class NumberComponent extends BaseComponent {
    getType() {
        return 'number';
    }

    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Text & Number';
    }

    getDisplayName() {
        return 'Number Input';
    }

    getDescription() {
        return 'Numeric input field';
    }

    getIcon() {
        return 'dashicons-calculator';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Number Input';
        const name = this.config.name || '';
        const min = this.config.min !== undefined ? this.config.min : '';
        const max = this.config.max !== undefined ? this.config.max : '';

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
                    <input type="number" disabled class="wpcalx-preview-input">
                    ${name ? `<div class="wpcalx-field-name">Name: ${DOMUtils.escapeHtml(name)}</div>` : ''}
                    ${min !== '' || max !== '' ? `<div class="wpcalx-field-range">Range: ${min} to ${max}</div>` : ''}
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields(),
            {
                title: 'Number Settings',
                fields: [
                    {
                        type: 'number',
                        name: 'min',
                        label: 'Minimum Value',
                        value: this.config.min !== undefined ? this.config.min : ''
                    },
                    {
                        type: 'number',
                        name: 'max',
                        label: 'Maximum Value',
                        value: this.config.max !== undefined ? this.config.max : ''
                    },
                    {
                        type: 'number',
                        name: 'step',
                        label: 'Step',
                        value: this.config.step || '1'
                    },
                    {
                        type: 'number',
                        name: 'defaultValue',
                        label: 'Default Value',
                        value: this.config.defaultValue !== undefined ? this.config.defaultValue : ''
                    }
                ]
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Number Input';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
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

            // Update range display
            const min = newConfig.min !== undefined ? newConfig.min : '';
            const max = newConfig.max !== undefined ? newConfig.max : '';
            let rangeDiv = preview.querySelector('.wpcalx-field-range');
            if (min !== '' || max !== '') {
                if (rangeDiv) {
                    rangeDiv.textContent = `Range: ${min} to ${max}`;
                } else {
                    rangeDiv = document.createElement('div');
                    rangeDiv.className = 'wpcalx-field-range';
                    rangeDiv.textContent = `Range: ${min} to ${max}`;
                    preview.appendChild(rangeDiv);
                }
            } else if (rangeDiv) {
                rangeDiv.remove();
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const name = this.config.name || this.id;
        const min = this.config.min !== undefined ? `min="${this.config.min}"` : '';
        const max = this.config.max !== undefined ? `max="${this.config.max}"` : '';
        const step = this.config.step || '1';
        const defaultValue = this.config.defaultValue !== undefined ? this.config.defaultValue : '';

        const input = `<input type="number"
                              name="${DOMUtils.escapeHtml(name)}"
                              data-cell="${DOMUtils.escapeHtml(name)}"
                              ${min}
                              ${max}
                              step="${step}"
                              value="${defaultValue}"
                              ${this.config.required ? 'required' : ''}
                              class="wpcalx-input">`;

        return this.buildFieldWrapper(this.config.label, input, this.config.helpText, this.config.required);
    }
}

/**
 * Currency Input Component
 */
export class CurrencyComponent extends BaseComponent {
    getType() {
        return 'currency';
    }

    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Text & Number';
    }

    getDisplayName() {
        return 'Currency Input';
    }

    getDescription() {
        return 'Formatted currency field';
    }

    getIcon() {
        return 'dashicons-money-alt';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Currency Input';
        const name = this.config.name || '';
        const currency = this.config.currency || '$';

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
                    <div class="wpcalx-currency-wrapper">
                        <span class="wpcalx-currency-symbol">${DOMUtils.escapeHtml(currency)}</span>
                        <input type="number" disabled class="wpcalx-preview-input">
                    </div>
                    ${name ? `<div class="wpcalx-field-name">Name: ${DOMUtils.escapeHtml(name)}</div>` : ''}
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields(),
            {
                title: 'Currency Settings',
                fields: [
                    {
                        type: 'text',
                        name: 'currency',
                        label: 'Currency Symbol',
                        value: this.config.currency || '$'
                    },
                    {
                        type: 'select',
                        name: 'position',
                        label: 'Symbol Position',
                        value: this.config.position || 'before',
                        options: [
                            { value: 'before', label: 'Before' },
                            { value: 'after', label: 'After' }
                        ]
                    },
                    {
                        type: 'number',
                        name: 'min',
                        label: 'Minimum Value',
                        value: this.config.min !== undefined ? this.config.min : ''
                    },
                    {
                        type: 'number',
                        name: 'max',
                        label: 'Maximum Value',
                        value: this.config.max !== undefined ? this.config.max : ''
                    },
                    {
                        type: 'number',
                        name: 'defaultValue',
                        label: 'Default Value',
                        value: this.config.defaultValue !== undefined ? this.config.defaultValue : ''
                    }
                ]
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Currency Input';
        }

        // Update currency symbol
        const currencySymbol = element.querySelector('.wpcalx-currency-symbol');
        if (currencySymbol) {
            currencySymbol.textContent = newConfig.currency || '$';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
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
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const name = this.config.name || this.id;
        const currency = this.config.currency || '$';
        const position = this.config.position || 'before';
        const min = this.config.min !== undefined ? `min="${this.config.min}"` : '';
        const max = this.config.max !== undefined ? `max="${this.config.max}"` : '';
        const defaultValue = this.config.defaultValue !== undefined ? this.config.defaultValue : '';

        const input = `<input type="number"
                              name="${DOMUtils.escapeHtml(name)}"
                              data-cell="${DOMUtils.escapeHtml(name)}"
                              ${min}
                              ${max}
                              step="0.01"
                              value="${defaultValue}"
                              ${this.config.required ? 'required' : ''}
                              class="wpcalx-input">`;

        const currencyWrapper = position === 'before'
            ? `<div class="wpcalx-currency-wrapper">
                   <span class="wpcalx-currency-symbol">${DOMUtils.escapeHtml(currency)}</span>
                   ${input}
               </div>`
            : `<div class="wpcalx-currency-wrapper">
                   ${input}
                   <span class="wpcalx-currency-symbol">${DOMUtils.escapeHtml(currency)}</span>
               </div>`;

        return this.buildFieldWrapper(this.config.label, currencyWrapper, this.config.helpText, this.config.required);
    }
}

/**
 * Date Input Component
 */
export class DateComponent extends BaseComponent {
    getType() {
        return 'date';
    }

    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Text & Number';
    }

    getDisplayName() {
        return 'Date Input';
    }

    getDescription() {
        return 'Date picker field';
    }

    getIcon() {
        return 'dashicons-calendar-alt';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Date Input';
        const name = this.config.name || '';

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
                    <input type="date" disabled class="wpcalx-preview-input">
                    ${name ? `<div class="wpcalx-field-name">Name: ${DOMUtils.escapeHtml(name)}</div>` : ''}
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields(),
            {
                title: 'Date Settings',
                fields: [
                    {
                        type: 'date',
                        name: 'minDate',
                        label: 'Minimum Date',
                        value: this.config.minDate || ''
                    },
                    {
                        type: 'date',
                        name: 'maxDate',
                        label: 'Maximum Date',
                        value: this.config.maxDate || ''
                    },
                    {
                        type: 'date',
                        name: 'defaultValue',
                        label: 'Default Date',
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
            title.textContent = newConfig.label || 'Date Input';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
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
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const name = this.config.name || this.id;
        const minDate = this.config.minDate ? `min="${this.config.minDate}"` : '';
        const maxDate = this.config.maxDate ? `max="${this.config.maxDate}"` : '';
        const defaultValue = this.config.defaultValue || '';

        const input = `<input type="date"
                              name="${DOMUtils.escapeHtml(name)}"
                              data-cell="${DOMUtils.escapeHtml(name)}"
                              ${minDate}
                              ${maxDate}
                              value="${defaultValue}"
                              ${this.config.required ? 'required' : ''}
                              class="wpcalx-input">`;

        return this.buildFieldWrapper(this.config.label, input, this.config.helpText, this.config.required);
    }
}

/**
 * Slider Component
 */
export class SliderComponent extends BaseComponent {
    getType() {
        return 'slider';
    }

    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Text & Number';
    }

    getDisplayName() {
        return 'Slider';
    }

    getDescription() {
        return 'Range slider input';
    }

    getIcon() {
        return 'dashicons-leftright';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Slider';
        const name = this.config.name || '';
        const min = this.config.min !== undefined ? this.config.min : 0;
        const max = this.config.max !== undefined ? this.config.max : 100;
        const step = this.config.step || 1;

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
                    <input type="range"
                           min="${min}"
                           max="${max}"
                           step="${step}"
                           disabled
                           class="wpcalx-preview-slider">
                    ${name ? `<div class="wpcalx-field-name">Name: ${DOMUtils.escapeHtml(name)}</div>` : ''}
                    <div class="wpcalx-field-range">Range: ${min} to ${max} (step: ${step})</div>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields(),
            {
                title: 'Slider Settings',
                fields: [
                    {
                        type: 'number',
                        name: 'min',
                        label: 'Minimum Value',
                        value: this.config.min !== undefined ? this.config.min : 0
                    },
                    {
                        type: 'number',
                        name: 'max',
                        label: 'Maximum Value',
                        value: this.config.max !== undefined ? this.config.max : 100
                    },
                    {
                        type: 'number',
                        name: 'step',
                        label: 'Step',
                        value: this.config.step || 1
                    },
                    {
                        type: 'number',
                        name: 'defaultValue',
                        label: 'Default Value',
                        value: this.config.defaultValue !== undefined ? this.config.defaultValue : ''
                    },
                    {
                        type: 'checkbox',
                        name: 'showValue',
                        label: 'Show Value',
                        value: this.config.showValue !== false
                    }
                ]
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Slider';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            // Update slider attributes
            const slider = preview.querySelector('.wpcalx-preview-slider');
            if (slider) {
                const min = newConfig.min !== undefined ? newConfig.min : 0;
                const max = newConfig.max !== undefined ? newConfig.max : 100;
                const step = newConfig.step || 1;
                slider.min = min;
                slider.max = max;
                slider.step = step;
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

            // Update range display
            const rangeDiv = preview.querySelector('.wpcalx-field-range');
            if (rangeDiv) {
                const min = newConfig.min !== undefined ? newConfig.min : 0;
                const max = newConfig.max !== undefined ? newConfig.max : 100;
                const step = newConfig.step || 1;
                rangeDiv.textContent = `Range: ${min} to ${max} (step: ${step})`;
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const name = this.config.name || this.id;
        const min = this.config.min !== undefined ? this.config.min : 0;
        const max = this.config.max !== undefined ? this.config.max : 100;
        const step = this.config.step || 1;
        const defaultValue = this.config.defaultValue !== undefined ? this.config.defaultValue : min;
        const showValue = this.config.showValue !== false;

        const slider = `
            <div class="wpcalx-slider-wrapper">
                <input type="range"
                       name="${DOMUtils.escapeHtml(name)}"
                       data-cell="${DOMUtils.escapeHtml(name)}"
                       min="${min}"
                       max="${max}"
                       step="${step}"
                       value="${defaultValue}"
                       ${this.config.required ? 'required' : ''}
                       class="wpcalx-slider">
                ${showValue ? `<span class="wpcalx-slider-value">${defaultValue}</span>` : ''}
            </div>
        `;

        return this.buildFieldWrapper(this.config.label, slider, this.config.helpText, this.config.required);
    }
}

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
        const placeholder = this.config.placeholder || '';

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
                    <input type="text"
                           placeholder="${DOMUtils.escapeHtml(placeholder)}"
                           disabled
                           class="calxiform-preview-input">
                    <div class="calxiform-field-name">${DOMUtils.escapeHtml(this.getReference())}</div>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            this.getCommonEditorFields(),
            this.getConditionFields()
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.calxiform-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Text Input';
        }

        // Update placeholder
        const input = element.querySelector('.calxiform-preview-input');
        if (input) {
            input.placeholder = newConfig.placeholder || '';
        }

        this.updateReference(element, newConfig);

        return true; // Handled update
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
        const min = this.config.min !== undefined ? this.config.min : '';
        const max = this.config.max !== undefined ? this.config.max : '';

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
                    <input type="number" disabled class="calxiform-preview-input">
                    <div class="calxiform-field-name">${DOMUtils.escapeHtml(this.getReference())}</div>
                    ${min !== '' || max !== '' ? `<div class="calxiform-field-range">Range: ${min} to ${max}</div>` : ''}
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
                    this.getStepField(),
                    {
                        type: 'number',
                        name: 'defaultValue',
                        label: 'Default Value',
                        value: this.config.defaultValue !== undefined ? this.config.defaultValue : ''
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
            title.textContent = newConfig.label || 'Number Input';
        }

        const preview = element.querySelector('.calxiform-component-preview');
        if (preview) {
            this.updateReference(element, newConfig);

            // Update range display
            const min = newConfig.min !== undefined ? newConfig.min : '';
            const max = newConfig.max !== undefined ? newConfig.max : '';
            let rangeDiv = preview.querySelector('.calxiform-field-range');
            if (min !== '' || max !== '') {
                if (rangeDiv) {
                    rangeDiv.textContent = `Range: ${min} to ${max}`;
                } else {
                    rangeDiv = document.createElement('div');
                    rangeDiv.className = 'calxiform-field-range';
                    rangeDiv.textContent = `Range: ${min} to ${max}`;
                    preview.appendChild(rangeDiv);
                }
            } else if (rangeDiv) {
                rangeDiv.remove();
            }
        }

        return true; // Handled update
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
        const currency = this.config.currency || '$';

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
                    <div class="calxiform-currency-wrapper">
                        <span class="calxiform-currency-symbol">${DOMUtils.escapeHtml(currency)}</span>
                        <input type="number" disabled class="calxiform-preview-input">
                    </div>
                    <div class="calxiform-field-name">${DOMUtils.escapeHtml(this.getReference())}</div>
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
                    this.getStepField(0.01),
                    {
                        type: 'number',
                        name: 'defaultValue',
                        label: 'Default Value',
                        value: this.config.defaultValue !== undefined ? this.config.defaultValue : ''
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
            title.textContent = newConfig.label || 'Currency Input';
        }

        // Update currency symbol
        const currencySymbol = element.querySelector('.calxiform-currency-symbol');
        if (currencySymbol) {
            currencySymbol.textContent = newConfig.currency || '$';
        }

        const preview = element.querySelector('.calxiform-component-preview');
        if (preview) {
            this.updateReference(element, newConfig);
        }

        return true; // Handled update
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
                    <input type="date" disabled class="calxiform-preview-input">
                    <div class="calxiform-field-name">${DOMUtils.escapeHtml(this.getReference())}</div>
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
            },
            this.getConditionFields()
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.calxiform-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Date Input';
        }

        const preview = element.querySelector('.calxiform-component-preview');
        if (preview) {
            this.updateReference(element, newConfig);
        }

        return true; // Handled update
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
        const min = this.config.min !== undefined ? this.config.min : 0;
        const max = this.config.max !== undefined ? this.config.max : 100;
        const step = this.config.step || 1;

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
                    <input type="range"
                           min="${min}"
                           max="${max}"
                           step="${step}"
                           disabled
                           class="calxiform-preview-slider">
                    <div class="calxiform-field-name">${DOMUtils.escapeHtml(this.getReference())}</div>
                    <div class="calxiform-field-range">Range: ${min} to ${max} (increment: ${step})</div>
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
                    this.getStepField(),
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
            },
            this.getConditionFields()
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.calxiform-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Slider';
        }

        const preview = element.querySelector('.calxiform-component-preview');
        if (preview) {
            // Update slider attributes
            const slider = preview.querySelector('.calxiform-preview-slider');
            if (slider) {
                const min = newConfig.min !== undefined ? newConfig.min : 0;
                const max = newConfig.max !== undefined ? newConfig.max : 100;
                const step = newConfig.step || 1;
                slider.min = min;
                slider.max = max;
                slider.step = step;
            }

            this.updateReference(element, newConfig);

            // Update range display
            const rangeDiv = preview.querySelector('.calxiform-field-range');
            if (rangeDiv) {
                const min = newConfig.min !== undefined ? newConfig.min : 0;
                const max = newConfig.max !== undefined ? newConfig.max : 100;
                const step = newConfig.step || 1;
                rangeDiv.textContent = `Range: ${min} to ${max} (increment: ${step})`;
            }
        }

        return true; // Handled update
    }
}

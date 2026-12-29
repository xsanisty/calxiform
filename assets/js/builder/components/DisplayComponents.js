/**
 * Display Components (Result, Display)
 */

import { BaseComponent } from './BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';

/**
 * Result Component (displays calculated value)
 */
export class ResultComponent extends BaseComponent {
    getType() {
        return 'result';
    }

    getCategory() {
        return 'display';
    }

    getSection() {
        return 'Results';
    }

    getDisplayName() {
        return 'Result';
    }

    getDescription() {
        return 'Display calculation result';
    }

    getIcon() {
        return 'dashicons-calculator';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Result';
        const formula = this.config.formula || '';
        const format = this.config.format || 'number';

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
                    <div class="wpcalx-result-preview">
                        <strong>Formula:</strong> ${DOMUtils.escapeHtml(formula || 'Not set')}
                    </div>
                    <div class="wpcalx-field-info">Format: ${format}</div>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            {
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
                        name: 'helpText',
                        label: 'Help Text',
                        value: this.config.helpText || ''
                    }
                ]
            },
            {
                title: 'Formula',
                fields: [
                    {
                        type: 'formula',
                        name: 'formula',
                        label: 'Formula',
                        value: this.config.formula || '',
                        helpText: 'Use field names and operators (e.g., price * quantity)',
                        rows: 4
                    },
                    {
                        type: 'select',
                        name: 'format',
                        label: 'Display Format',
                        value: this.config.format || 'number',
                        options: [
                            { value: 'number', label: 'Number' },
                            { value: 'currency', label: 'Currency' },
                            { value: 'percentage', label: 'Percentage' },
                            { value: 'text', label: 'Text' }
                        ]
                    },
                    {
                        type: 'text',
                        name: 'currencySymbol',
                        label: 'Currency Symbol',
                        value: this.config.currencySymbol || '$',
                        helpText: 'Only used for currency format'
                    },
                    {
                        type: 'number',
                        name: 'decimals',
                        label: 'Decimal Places',
                        value: this.config.decimals !== undefined ? this.config.decimals : 2
                    }
                ]
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Result';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            // Update formula display
            const resultPreview = preview.querySelector('.wpcalx-result-preview');
            if (resultPreview) {
                const formula = newConfig.formula || '';
                resultPreview.innerHTML = `<strong>Formula:</strong> ${DOMUtils.escapeHtml(formula || 'Not set')}`;
            }

            // Update format info
            const infoDiv = preview.querySelector('.wpcalx-field-info');
            if (infoDiv) {
                const format = newConfig.format || 'number';
                infoDiv.textContent = `Format: ${format}`;
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const label = this.buildLabel(this.config.label);
        const formula = this.config.formula || '';
        const format = this.config.format || 'number';
        const currencySymbol = this.config.currencySymbol || '$';
        const decimals = this.config.decimals !== undefined ? this.config.decimals : 2;
        const helpText = this.buildHelpText(this.config.helpText);

        // Build data attributes for formatting
        let dataAttrs = `data-formula="${DOMUtils.escapeHtml(formula)}"`;
        if (format === 'currency') {
            dataAttrs += ` data-format="${currencySymbol}0,0.${decimals === 0 ? '0' : '0'.repeat(decimals)}"`;
        } else if (format === 'percentage') {
            dataAttrs += ` data-format="0.${decimals === 0 ? '0' : '0'.repeat(decimals)}%"`;
        } else {
            dataAttrs += ` data-format="0,0.${decimals === 0 ? '0' : '0'.repeat(decimals)}"`;
        }

        const result = `<div class="wpcalx-result" ${dataAttrs}>0</div>`;

        return this.buildFieldWrapper(this.config.label, result, this.config.helpText);
    }
}

/**
 * Display Component (displays calculated value without label)
 */
export class DisplayComponent extends BaseComponent {
    getType() {
        return 'display';
    }

    getCategory() {
        return 'display';
    }

    getSection() {
        return 'Results';
    }

    getDisplayName() {
        return 'Display';
    }

    getDescription() {
        return 'Show computed value';
    }

    getIcon() {
        return 'dashicons-visibility';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Display';
        const formula = this.config.formula || '';
        const format = this.config.format || 'number';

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
                    <div class="wpcalx-result-preview">
                        <strong>Formula:</strong> ${DOMUtils.escapeHtml(formula || 'Not set')}
                    </div>
                    <div class="wpcalx-field-info">Format: ${format} (inline display)</div>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            {
                title: 'Display Settings',
                fields: [
                    {
                        type: 'text',
                        name: 'label',
                        label: 'Label (for builder)',
                        value: this.config.label || '',
                        helpText: 'Internal label, not shown to users'
                    },
                    {
                        type: 'formula',
                        name: 'formula',
                        label: 'Formula',
                        value: this.config.formula || '',
                        helpText: 'Use field names and operators',
                        rows: 4
                    },
                    {
                        type: 'select',
                        name: 'format',
                        label: 'Display Format',
                        value: this.config.format || 'number',
                        options: [
                            { value: 'number', label: 'Number' },
                            { value: 'currency', label: 'Currency' },
                            { value: 'percentage', label: 'Percentage' },
                            { value: 'text', label: 'Text' }
                        ]
                    },
                    {
                        type: 'text',
                        name: 'currencySymbol',
                        label: 'Currency Symbol',
                        value: this.config.currencySymbol || '$',
                        helpText: 'Only used for currency format'
                    },
                    {
                        type: 'number',
                        name: 'decimals',
                        label: 'Decimal Places',
                        value: this.config.decimals !== undefined ? this.config.decimals : 2
                    },
                    {
                        type: 'text',
                        name: 'cssClass',
                        label: 'CSS Class',
                        value: this.config.cssClass || '',
                        helpText: 'Custom CSS class for styling'
                    }
                ]
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Display';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            // Update formula display
            const resultPreview = preview.querySelector('.wpcalx-result-preview');
            if (resultPreview) {
                const formula = newConfig.formula || '';
                resultPreview.innerHTML = `<strong>Formula:</strong> ${DOMUtils.escapeHtml(formula || 'Not set')}`;
            }

            // Update format info
            const infoDiv = preview.querySelector('.wpcalx-field-info');
            if (infoDiv) {
                const format = newConfig.format || 'number';
                infoDiv.textContent = `Format: ${format} (inline display)`;
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const formula = this.config.formula || '';
        const format = this.config.format || 'number';
        const currencySymbol = this.config.currencySymbol || '$';
        const decimals = this.config.decimals !== undefined ? this.config.decimals : 2;
        const cssClass = this.config.cssClass || '';

        // Build data attributes for formatting
        let dataAttrs = `data-formula="${DOMUtils.escapeHtml(formula)}"`;
        if (format === 'currency') {
            dataAttrs += ` data-format="${currencySymbol}0,0.${decimals === 0 ? '0' : '0'.repeat(decimals)}"`;
        } else if (format === 'percentage') {
            dataAttrs += ` data-format="0.${decimals === 0 ? '0' : '0'.repeat(decimals)}%"`;
        } else {
            dataAttrs += ` data-format="0,0.${decimals === 0 ? '0' : '0'.repeat(decimals)}"`;
        }

        return `<span class="wpcalx-display ${cssClass}" ${dataAttrs}>0</span>`;
    }
}

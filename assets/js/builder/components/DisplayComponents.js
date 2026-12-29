/**
 * Display Components (Result, Display)
 */

import { BaseComponent } from './BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';

/**
 * What the result and the display have in common
 */
class CalculatedComponent extends BaseComponent {
    getInfo(format) {
        const { conditions } = this.config;
        return [
            DOMUtils.escapeHtml(this.getReference()),
            format,
            conditions?.length && 'conditional formatting'
        ].filter(Boolean).join(', ');
    }
}

/**
 * Result Component (displays calculated value)
 */
export class ResultComponent extends CalculatedComponent {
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
                    <div class="wpcalx-field-info">${this.getInfo(`Format: ${format}`)}</div>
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
                    this.getLabelPositionField(),
                    {
                        type: 'text',
                        name: 'name',
                        label: 'Name',
                        value: this.config.name || '',
                        helpText: 'Optional, lets other formulas use this result'
                    },
                    this.getAddressField(),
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
            },
            {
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
            }
        ];
    }

    onUpdate() {
        return false; // Draw it again with all settings
    }
}

/**
 * Display Component (displays calculated value without label)
 */
export class DisplayComponent extends CalculatedComponent {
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
                    <div class="wpcalx-field-info">${this.getInfo(`Format: ${format} (inline display)`)}</div>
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
                        type: 'text',
                        name: 'name',
                        label: 'Name',
                        value: this.config.name || '',
                        helpText: 'Optional, lets other formulas use this result'
                    },
                    this.getAddressField(),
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
            },
            {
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
            }
        ];
    }

    onUpdate() {
        return false; // Draw it again with all settings
    }
}

/**
 * Button Components (Reset, Save, Print)
 *
 * What they do is in assets/js/buttons.js
 */

import { BaseComponent } from './BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';

/**
 * What the buttons have in common
 */
class ButtonComponent extends BaseComponent {
    getCategory() {
        return 'input';
    }

    getSection() {
        return 'Buttons';
    }

    /**
     * Style of a button without a setting, as in includes/class-wpcalx-form-renderer.php
     * @returns {string} 'primary' or 'secondary'
     */
    getDefaultStyle() {
        return 'primary';
    }

    getCanvasComponent() {
        const name = this.getDisplayName();

        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">${name}</span>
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
                    <span class="wpcalx-button-preview wpcalx-button-preview-${this.config.style || this.getDefaultStyle()}">
                        ${DOMUtils.escapeHtml(this.config.label || this.getDefaultLabel())}
                    </span>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            {
                title: 'Button Settings',
                fields: [
                    {
                        type: 'text',
                        name: 'label',
                        label: 'Text',
                        value: this.config.label || this.getDefaultLabel()
                    },
                    {
                        type: 'select',
                        name: 'style',
                        label: 'Style',
                        value: this.config.style || this.getDefaultStyle(),
                        options: [
                            { value: 'primary', label: 'Filled' },
                            { value: 'secondary', label: 'Outline' }
                        ]
                    },
                    {
                        type: 'select',
                        name: 'align',
                        label: 'Alignment',
                        value: this.config.align || 'left',
                        options: [
                            { value: 'left', label: 'Left' },
                            { value: 'center', label: 'Center' },
                            { value: 'right', label: 'Right' }
                        ],
                        helpText: 'Buttons that follow each other are on one line, the first one sets the alignment'
                    },
                    {
                        type: 'text',
                        name: 'cssClass',
                        label: 'CSS Class',
                        value: this.config.cssClass || ''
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
 * Reset Component (puts the first values back)
 */
export class ResetComponent extends ButtonComponent {
    getType() {
        return 'reset';
    }

    getDisplayName() {
        return 'Reset Button';
    }

    getDescription() {
        return 'Puts the first values back';
    }

    getIcon() {
        return 'dashicons-image-rotate';
    }

    getDefaultLabel() {
        return 'Reset';
    }

    getDefaultStyle() {
        return 'secondary';
    }
}

/**
 * Save Component (keeps the values for the user)
 */
export class SaveComponent extends ButtonComponent {
    getType() {
        return 'save';
    }

    getDisplayName() {
        return 'Save Button';
    }

    getDescription() {
        return 'Lets users save their values';
    }

    getIcon() {
        return 'dashicons-saved';
    }

    getDefaultLabel() {
        return 'Save';
    }
}

/**
 * Print Component (makes a PDF)
 */
export class PrintComponent extends ButtonComponent {
    getType() {
        return 'print';
    }

    getDisplayName() {
        return 'Print Button';
    }

    getDescription() {
        return 'Downloads a PDF';
    }

    getIcon() {
        return 'dashicons-printer';
    }

    getDefaultLabel() {
        return 'Print';
    }

    getEditorFields() {
        return [
            ...super.getEditorFields(),
            {
                title: 'PDF',
                fields: [
                    {
                        type: 'text',
                        name: 'title',
                        label: 'Title',
                        value: this.config.title || '',
                        helpText: 'Above the calculator and in the file name. Empty for the name of the calculator'
                    },
                    {
                        type: 'select',
                        name: 'paper',
                        label: 'Paper Size',
                        value: this.config.paper || 'a4',
                        options: [
                            { value: 'a4', label: 'A4' },
                            { value: 'letter', label: 'Letter' }
                        ]
                    },
                    {
                        type: 'select',
                        name: 'orientation',
                        label: 'Orientation',
                        value: this.config.orientation || 'portrait',
                        options: [
                            { value: 'portrait', label: 'Portrait' },
                            { value: 'landscape', label: 'Landscape' }
                        ]
                    }
                ]
            }
        ];
    }
}

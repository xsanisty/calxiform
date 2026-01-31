/**
 * Layout Components (Heading, Paragraph, Divider, Row, Section)
 */

import { BaseComponent } from './BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';

/**
 * Heading Component
 */
export class HeadingComponent extends BaseComponent {
    getType() {
        return 'heading';
    }

    getCategory() {
        return 'layout';
    }

    getGroup() {
        return 'Content';
    }

    getDisplayName() {
        return 'Heading';
    }

    getDescription() {
        return 'Section title';
    }

    getIcon() {
        return 'dashicons-editor-textcolor';
    }

    getCanvasComponent() {
        const text = this.config.text || 'Heading';
        const level = this.config.level || 'h2';

        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">Heading (${level.toUpperCase()})</span>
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
                    <${level}>${DOMUtils.escapeHtml(text)}</${level}>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            {
                title: 'Heading Settings',
                fields: [
                    {
                        type: 'text',
                        name: 'text',
                        label: 'Text',
                        value: this.config.text || ''
                    },
                    {
                        type: 'select',
                        name: 'level',
                        label: 'Heading Level',
                        value: this.config.level || 'h2',
                        options: [
                            { value: 'h1', label: 'H1' },
                            { value: 'h2', label: 'H2' },
                            { value: 'h3', label: 'H3' },
                            { value: 'h4', label: 'H4' },
                            { value: 'h5', label: 'H5' },
                            { value: 'h6', label: 'H6' }
                        ]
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

    getPreviewContent() {
        const text = this.config.text || 'Heading';
        const level = this.config.level || 'h2';
        const cssClass = this.config.cssClass || '';

        return `<${level} class="wpcalx-heading ${cssClass}">${DOMUtils.escapeHtml(text)}</${level}>`;
    }
}

/**
 * Paragraph Component
 */
export class ParagraphComponent extends BaseComponent {
    getType() {
        return 'paragraph';
    }

    getCategory() {
        return 'layout';
    }

    getGroup() {
        return 'Content';
    }

    getDisplayName() {
        return 'Paragraph';
    }

    getDescription() {
        return 'Descriptive text';
    }

    getIcon() {
        return 'dashicons-editor-paragraph';
    }

    getCanvasComponent() {
        const text = this.config.text || 'Paragraph text...';

        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">Paragraph</span>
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
                    <p>${DOMUtils.escapeHtml(text.substring(0, 100))}${text.length > 100 ? '...' : ''}</p>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            {
                title: 'Paragraph Settings',
                fields: [
                    {
                        type: 'textarea',
                        name: 'text',
                        label: 'Text',
                        value: this.config.text || '',
                        rows: 5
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

    getPreviewContent() {
        const text = this.config.text || '';
        const cssClass = this.config.cssClass || '';

        return `<p class="wpcalx-paragraph ${cssClass}">${DOMUtils.escapeHtml(text)}</p>`;
    }
}

/**
 * Divider Component
 */
export class DividerComponent extends BaseComponent {
    getType() {
        return 'divider';
    }

    getCategory() {
        return 'layout';
    }

    getGroup() {
        return 'Content';
    }

    getDisplayName() {
        return 'Divider';
    }

    getDescription() {
        return 'Visual separator';
    }

    getIcon() {
        return 'dashicons-minus';
    }

    getCanvasComponent() {
        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">Divider</span>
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
                    <hr>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            {
                title: 'Divider Settings',
                fields: [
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

    getPreviewContent() {
        const cssClass = this.config.cssClass || '';
        return `<hr class="wpcalx-divider ${cssClass}">`;
    }
}

/**
 * Row Component (droppable container)
 */
export class RowComponent extends BaseComponent {
    getType() {
        return 'row';
    }

    getCategory() {
        return 'layout';
    }

    getGroup() {
        return 'Structure';
    }

    getDisplayName() {
        return 'Row';
    }

    getIcon() {
        return 'dashicons-columns';
    }

    isDroppable() {
        return true;
    }

    getCanvasComponent() {
        const columns = this.config.columns || 2;
        const components = this.config.components || [];

        let columnsHTML = '';
        for (let i = 0; i < columns; i++) {
            const colComponents = components.filter(c => c.column === i);
            columnsHTML += `
                <div class="wpcalx-row-column" data-column="${i}">
                    <div class="wpcalx-row-column-label">Column ${i + 1}</div>
                    <div class="wpcalx-row-dropzone" data-column="${i}">
                        ${colComponents.length === 0 ? '<div class="wpcalx-dropzone-placeholder">Drop components here</div>' : ''}
                    </div>
                </div>
            `;
        }

        return `
            <div class="wpcalx-component wpcalx-row-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">Row (${columns} columns)</span>
                    <div class="wpcalx-component-actions">
                        <button class="wpcalx-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="wpcalx-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="wpcalx-row-columns">
                    ${columnsHTML}
                </div>
            </div>
        `;
    }

    /**
     * Initialize dropzones when row is mounted
     */
    onMount(element) {
        // This will be called by the DragDropManager
        // Dropzones need to accept dragged components
        const dropzones = element.querySelectorAll('.wpcalx-row-dropzone');

        dropzones.forEach(dropzone => {
            dropzone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = 'move';
                dropzone.classList.add('wpcalx-dragover');
            });

            dropzone.addEventListener('dragleave', (e) => {
                e.stopPropagation();
                dropzone.classList.remove('wpcalx-dragover');
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.remove('wpcalx-dragover');
                // Drop handling will be done by DragDropManager
            });
        });
    }

    getEditorFields() {
        return [
            {
                title: 'Row Settings',
                fields: [
                    {
                        type: 'select',
                        name: 'columns',
                        label: 'Number of Columns',
                        value: this.config.columns || 2,
                        options: [
                            { value: '1', label: '1 Column' },
                            { value: '2', label: '2 Columns' },
                            { value: '3', label: '3 Columns' },
                            { value: '4', label: '4 Columns' }
                        ]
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

    getPreviewContent() {
        const columns = this.config.columns || 2;
        const components = this.config.components || [];
        const cssClass = this.config.cssClass || '';

        let columnsHTML = '';
        for (let i = 0; i < columns; i++) {
            const colComponents = components.filter(c => c.column === i);
            // TODO: Render components in each column
            columnsHTML += `<div class="wpcalx-preview-column"></div>`;
        }

        return `<div class="wpcalx-row ${cssClass}">${columnsHTML}</div>`;
    }
}

/**
 * Section Component (droppable container with styling)
 */
export class SectionComponent extends BaseComponent {
    getType() {
        return 'section';
    }

    getCategory() {
        return 'layout';
    }

    getGroup() {
        return 'Structure';
    }

    getDisplayName() {
        return 'Section';
    }

    getDescription() {
        return 'Group related fields';
    }

    getIcon() {
        return 'dashicons-welcome-widgets-menus';
    }

    isDroppable() {
        return true;
    }

    getCanvasComponent() {
        const title = this.config.title || 'Section';
        const components = this.config.components || [];

        return `
            <div class="wpcalx-component wpcalx-section-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">${DOMUtils.escapeHtml(title)}</span>
                    <div class="wpcalx-component-actions">
                        <button class="wpcalx-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="wpcalx-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="wpcalx-section-content">
                    <div class="wpcalx-section-dropzone">
                        ${components.length === 0 ? '<div class="wpcalx-dropzone-placeholder">Drop components here</div>' : ''}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Initialize dropzone when section is mounted
     */
    onMount(element) {
        const dropzone = element.querySelector('.wpcalx-section-dropzone');

        if (dropzone) {
            dropzone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = 'move';
                dropzone.classList.add('wpcalx-dragover');
            });

            dropzone.addEventListener('dragleave', (e) => {
                e.stopPropagation();
                dropzone.classList.remove('wpcalx-dragover');
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.remove('wpcalx-dragover');
                // Drop handling will be done by DragDropManager
            });
        }
    }

    getEditorFields() {
        return [
            {
                title: 'Section Settings',
                fields: [
                    {
                        type: 'text',
                        name: 'title',
                        label: 'Section Title',
                        value: this.config.title || ''
                    },
                    {
                        type: 'checkbox',
                        name: 'collapsible',
                        label: 'Collapsible',
                        value: this.config.collapsible || false
                    },
                    {
                        type: 'checkbox',
                        name: 'defaultCollapsed',
                        label: 'Default Collapsed',
                        value: this.config.defaultCollapsed || false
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

    getPreviewContent() {
        const title = this.config.title || '';
        const cssClass = this.config.cssClass || '';
        const collapsible = this.config.collapsible || false;
        const defaultCollapsed = this.config.defaultCollapsed || false;
        const components = this.config.components || [];

        let sectionHTML = '';
        if (title) {
            sectionHTML += `<h3 class="wpcalx-section-title${collapsible ? ' wpcalx-collapsible' : ''}">${DOMUtils.escapeHtml(title)}</h3>`;
        }

        const contentClass = defaultCollapsed ? 'wpcalx-section-content wpcalx-collapsed' : 'wpcalx-section-content';
        sectionHTML += `<div class="${contentClass}">`;
        // TODO: Render components in section
        sectionHTML += `</div>`;

        return `<div class="wpcalx-section ${cssClass}">${sectionHTML}</div>`;
    }
}

/**
 * Fieldset Component (droppable container with legend)
 */
export class FieldsetComponent extends BaseComponent {
    getType() {
        return 'fieldset';
    }

    getCategory() {
        return 'layout';
    }

    getGroup() {
        return 'Structure';
    }

    getDisplayName() {
        return 'Fieldset';
    }

    getDescription() {
        return 'Group with legend';
    }

    getIcon() {
        return 'dashicons-forms';
    }

    isDroppable() {
        return true;
    }

    getCanvasComponent() {
        const legend = this.config.legend || 'Fieldset';
        const components = this.config.components || [];

        return `
            <div class="wpcalx-component wpcalx-fieldset-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">${DOMUtils.escapeHtml(legend)}</span>
                    <div class="wpcalx-component-actions">
                        <button class="wpcalx-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="wpcalx-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="wpcalx-fieldset-content">
                    <div class="wpcalx-fieldset-dropzone">
                        ${components.length === 0 ? '<div class="wpcalx-dropzone-placeholder">Drop components here</div>' : ''}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Initialize dropzone when fieldset is mounted
     */
    onMount(element) {
        const dropzone = element.querySelector('.wpcalx-fieldset-dropzone');

        if (dropzone) {
            dropzone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = 'move';
                dropzone.classList.add('wpcalx-dragover');
            });

            dropzone.addEventListener('dragleave', (e) => {
                e.stopPropagation();
                dropzone.classList.remove('wpcalx-dragover');
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.remove('wpcalx-dragover');
                // Drop handling will be done by DragDropManager
            });
        }
    }

    getEditorFields() {
        return [
            {
                title: 'Fieldset Settings',
                fields: [
                    {
                        type: 'text',
                        name: 'legend',
                        label: 'Legend',
                        value: this.config.legend || '',
                        helpText: 'Title displayed at the top of the fieldset'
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

    getPreviewContent() {
        const legend = this.config.legend || '';
        const cssClass = this.config.cssClass || '';
        const components = this.config.components || [];

        let fieldsetHTML = '<fieldset class="wpcalx-fieldset ' + cssClass + '">';

        if (legend) {
            fieldsetHTML += `<legend class="wpcalx-fieldset-legend">${DOMUtils.escapeHtml(legend)}</legend>`;
        }

        fieldsetHTML += '<div class="wpcalx-fieldset-inner">';
        // TODO: Render components in fieldset
        fieldsetHTML += '</div>';

        fieldsetHTML += '</fieldset>';

        return fieldsetHTML;
    }
}

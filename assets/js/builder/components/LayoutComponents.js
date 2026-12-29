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

    getSection() {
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
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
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

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            const level = newConfig.level || 'h2';
            title.textContent = `Heading (${level.toUpperCase()})`;
        }

        // Update heading element in preview
        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            const level = newConfig.level || 'h2';
            const text = newConfig.text || 'Heading';
            preview.innerHTML = `<${level}>${DOMUtils.escapeHtml(text)}</${level}>`;
        }

        return true; // Handled update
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

    getSection() {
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
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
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
                        type: 'wysiwyg',
                        name: 'text',
                        label: 'Text',
                        value: this.config.text || '',
                        width: 'full'
                    },
                    {
                        type: 'text',
                        name: 'cssClass',
                        label: 'CSS Class',
                        value: this.config.cssClass || '',
                        helpText: 'Optional CSS class for custom styling'
                    }
                ]
            }
        ];
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update preview
        const preview = element.querySelector('.wpcalx-component-preview p');
        if (preview) {
            const text = newConfig.text || 'Paragraph text...';
            // Strip HTML tags for preview
            const strippedText = text.replace(/<[^>]*>/g, '');
            preview.textContent = strippedText.substring(0, 100) + (strippedText.length > 100 ? '...' : '');
        }

        return true; // Handled update
    }

    /**
     * Initialize WYSIWYG editor when modal opens
     */
    onEditorOpen(modal, body) {
        const textarea = body.querySelector('textarea[name="text"]');
        if (!textarea) {
            console.warn('ParagraphComponent: textarea not found');
            return;
        }

        if (!textarea.id) {
            console.warn('ParagraphComponent: textarea has no id');
            return;
        }

        const editorId = textarea.id;
        console.log('ParagraphComponent: Initializing WYSIWYG for', editorId);
        console.log('wp.editor available:', typeof wp !== 'undefined' && wp.editor);

        // Check if wp.editor is available (WordPress 4.8+)
        if (typeof wp !== 'undefined' && wp.editor && wp.editor.initialize) {
            // Small delay to ensure DOM is ready
            setTimeout(() => {
                console.log('ParagraphComponent: Calling wp.editor.initialize');
                try {
                    wp.editor.initialize(editorId, {
                        tinymce: {
                            wpautop: true,
                            plugins: 'lists,link,textcolor,wordpress,wplink',
                            toolbar1: 'formatselect,bold,italic,bullist,numlist,link,forecolor,removeformat',
                            height: 250
                        },
                        quicktags: true,
                        mediaButtons: false
                    });
                    console.log('ParagraphComponent: wp.editor.initialize called successfully');
                } catch (error) {
                    console.error('ParagraphComponent: Error initializing wp.editor:', error);
                }
            }, 100);
        } else {
            console.warn('ParagraphComponent: wp.editor not available, using fallback');
            // Fallback: enhanced textarea
            textarea.style.minHeight = '250px';
            textarea.style.fontFamily = 'monospace';
        }
    }

    /**
     * Clean up WYSIWYG editor when modal closes
     */
    onEditorClose(modal, body) {
        const textarea = body.querySelector('textarea[name="text"]');
        if (!textarea || !textarea.id) return;

        const editorId = textarea.id;

        // Save content before removing editor
        if (typeof wp !== 'undefined' && wp.editor && wp.editor.remove) {
            wp.editor.remove(editorId);
        }
    }

    getPreviewContent() {
        const text = this.config.text || '';
        const cssClass = this.config.cssClass || '';

        // Render HTML content (already sanitized by WordPress editor)
        return `<div class="wpcalx-paragraph ${cssClass}">${text}</div>`;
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

    getSection() {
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

    onUpdate(element, oldConfig, newConfig) {
        // Divider doesn't have visual updates, but return true anyway
        return true; // Handled update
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

    getSection() {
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
        const columns = parseInt(this.config.columns) || 2;
        const layout = this.config.layout || 'equal';
        const components = this.config.components || [];

        // Get layout preset
        const preset = this.getLayoutPreset(layout, columns);
        const widths = preset ? preset.widths : this.getEqualWidths(columns);

        let columnsHTML = '';
        for (let i = 0; i < columns; i++) {
            const colComponents = components.filter(c => c.column === i);
            const width = widths[i] || Math.floor(100 / columns);
            columnsHTML += `
                <div class="wpcalx-row-column" data-column="${i}" style="width: ${width}%;">
                    <div class="wpcalx-row-column-label">Column ${i + 1}</div>
                    <div class="wpcalx-row-dropzone" data-slot="${i + 1}">
                        ${colComponents.length === 0 ? '<div class="wpcalx-dropzone-placeholder">Drop components here</div>' : ''}
                    </div>
                </div>
            `;
        }

        return `
            <div class="wpcalx-component wpcalx-row-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">Row (${preset ? preset.label : columns + ' columns'})</span>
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
     * Get layout preset by value and columns
     */
    getLayoutPreset(layout, columns) {
        const presets = this.getLayoutPresets();
        return presets.find(p => p.value === layout && p.columns === columns);
    }

    /**
     * Get layout presets
     */
    getLayoutPresets() {
        return [
            { value: 'equal', label: 'Equal Width', columns: 1, widths: [100] },
            { value: 'equal', label: 'Equal Width', columns: 2, widths: [50, 50] },
            { value: '67-33', label: '67% - 33%', columns: 2, widths: [67, 33] },
            { value: '33-67', label: '33% - 67%', columns: 2, widths: [33, 67] },
            { value: '75-25', label: '75% - 25%', columns: 2, widths: [75, 25] },
            { value: '25-75', label: '25% - 75%', columns: 2, widths: [25, 75] },
            { value: 'equal', label: 'Equal Width', columns: 3, widths: [33, 34, 33] },
            { value: '50-25-25', label: '50% - 25% - 25%', columns: 3, widths: [50, 25, 25] },
            { value: '25-50-25', label: '25% - 50% - 25%', columns: 3, widths: [25, 50, 25] },
            { value: '25-25-50', label: '25% - 25% - 50%', columns: 3, widths: [25, 25, 50] },
            { value: 'equal', label: 'Equal Width', columns: 4, widths: [25, 25, 25, 25] }
        ];
    }

    /**
     * Get equal widths for columns
     */
    getEqualWidths(columns) {
        const width = Math.floor(100 / columns);
        const widths = Array(columns).fill(width);
        // Adjust last column to make total 100%
        widths[widths.length - 1] = 100 - (width * (columns - 1));
        return widths;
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
        const columns = parseInt(this.config.columns) || 2;
        const layout = this.config.layout || 'equal';

        // Generate layout options based on selected columns
        let layoutOptions = [
            { value: 'equal', label: 'Equal Width' }
        ];

        if (columns === 2) {
            layoutOptions.push(
                { value: '67-33', label: '67% - 33%' },
                { value: '33-67', label: '33% - 67%' },
                { value: '75-25', label: '75% - 25%' },
                { value: '25-75', label: '25% - 75%' }
            );
        } else if (columns === 3) {
            layoutOptions.push(
                { value: '50-25-25', label: '50% - 25% - 25%' },
                { value: '25-50-25', label: '25% - 50% - 25%' },
                { value: '25-25-50', label: '25% - 25% - 50%' }
            );
        }

        layoutOptions.push({ value: 'custom', label: 'Custom Widths' });

        return [
            {
                title: 'Row Settings',
                fields: [
                    {
                        type: 'select',
                        name: 'columns',
                        label: 'Number of Columns',
                        value: columns,
                        options: [
                            { value: '1', label: '1 Column' },
                            { value: '2', label: '2 Columns' },
                            { value: '3', label: '3 Columns' },
                            { value: '4', label: '4 Columns' }
                        ]
                    },
                    {
                        type: 'select',
                        name: 'layout',
                        label: 'Layout Preset',
                        value: layout,
                        options: layoutOptions
                    },
                    {
                        type: 'text',
                        name: 'customWidths',
                        label: 'Custom Column Widths',
                        value: this.config.customWidths || '',
                        helpText: 'Enter widths separated by commas (e.g., "50, 30, 20"). Total should be 100%.',
                        width: 'full',
                        conditional: {
                            field: 'layout',
                            value: 'custom'
                        }
                    },
                    {
                        type: 'text',
                        name: 'cssClass',
                        label: 'CSS Class',
                        value: this.config.cssClass || '',
                        helpText: 'Optional CSS class for custom styling',
                        width: 'full'
                    }
                ]
            }
        ];
    }

    getCanvasComponent() {
        const columns = parseInt(this.config.columns) || 2;
        const layout = this.config.layout || 'equal';
        const customWidths = this.config.customWidths || '';

        // Calculate column widths
        let widths = [];
        if (layout === 'custom' && customWidths) {
            widths = customWidths.split(',').map(w => w.trim() + '%');
        } else if (layout === '67-33') {
            widths = ['67%', '33%'];
        } else if (layout === '33-67') {
            widths = ['33%', '67%'];
        } else if (layout === '75-25') {
            widths = ['75%', '25%'];
        } else if (layout === '25-75') {
            widths = ['25%', '75%'];
        } else if (layout === '50-25-25') {
            widths = ['50%', '25%', '25%'];
        } else if (layout === '25-50-25') {
            widths = ['25%', '50%', '25%'];
        } else if (layout === '25-25-50') {
            widths = ['25%', '25%', '50%'];
        } else {
            // Equal width
            const width = Math.floor(100 / columns);
            widths = Array(columns).fill(width + '%');
        }

        // Generate column HTML
        let columnsHTML = '';
        for (let i = 0; i < columns; i++) {
            const width = widths[i] || (100 / columns) + '%';
            const colComponents = this.config[`column${i + 1}`] || [];

            columnsHTML += `
                <div class="wpcalx-row-column" data-column="${i + 1}" style="width: ${width}">
                    <div class="wpcalx-row-dropzone" data-slot="${i + 1}">
                        ${colComponents.length === 0 ? '<div class="wpcalx-dropzone-placeholder">Drop components here</div>' : ''}
                    </div>
                </div>
            `;
        }

        return `
            <div class="wpcalx-component wpcalx-row-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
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

    isDroppable() {
        return true;
    }

    onUpdate(element, oldConfig, newConfig) {
        const oldColumns = parseInt(oldConfig.columns) || 2;
        const newColumns = parseInt(newConfig.columns) || 2;

        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = `Row (${newColumns} columns)`;
        }

        // If column count changed, need full rebuild (return false)
        if (oldColumns !== newColumns) {
            return false; // Let builder handle full re-render
        }

        // Update column widths if layout changed
        const layout = newConfig.layout || 'equal';
        const customWidths = newConfig.customWidths || '';

        let widths = [];
        if (layout === 'custom' && customWidths) {
            widths = customWidths.split(',').map(w => w.trim() + '%');
        } else if (layout === '67-33') {
            widths = ['67%', '33%'];
        } else if (layout === '33-67') {
            widths = ['33%', '67%'];
        } else if (layout === '75-25') {
            widths = ['75%', '25%'];
        } else if (layout === '25-75') {
            widths = ['25%', '75%'];
        } else if (layout === '50-25-25') {
            widths = ['50%', '25%', '25%'];
        } else if (layout === '25-50-25') {
            widths = ['25%', '50%', '25%'];
        } else if (layout === '25-25-50') {
            widths = ['25%', '25%', '50%'];
        } else {
            const width = Math.floor(100 / newColumns);
            widths = Array(newColumns).fill(width + '%');
        }

        // Update column styles
        const columns = element.querySelectorAll('.wpcalx-row-column');
        columns.forEach((col, index) => {
            if (widths[index]) {
                col.style.width = widths[index];
            }
        });

        return true; // Handled update
    }

    getCanvasComponent() {
        const columns = parseInt(this.config.columns) || 2;
        const layout = this.config.layout || 'equal';
        const customWidths = this.config.customWidths || '';

        // Calculate column widths
        let widths = [];
        if (layout === 'custom' && customWidths) {
            widths = customWidths.split(',').map(w => w.trim() + '%');
        } else if (layout === '67-33') {
            widths = ['67%', '33%'];
        } else if (layout === '33-67') {
            widths = ['33%', '67%'];
        } else if (layout === '75-25') {
            widths = ['75%', '25%'];
        } else if (layout === '25-75') {
            widths = ['25%', '75%'];
        } else if (layout === '50-25-25') {
            widths = ['50%', '25%', '25%'];
        } else if (layout === '25-50-25') {
            widths = ['25%', '50%', '25%'];
        } else if (layout === '25-25-50') {
            widths = ['25%', '25%', '50%'];
        } else {
            // Equal width
            const width = Math.floor(100 / columns);
            widths = Array(columns).fill(width + '%');
        }

        // Generate column HTML
        let columnsHTML = '';
        for (let i = 0; i < columns; i++) {
            const width = widths[i] || (100 / columns) + '%';
            const colComponents = this.config[`column${i + 1}`] || [];

            columnsHTML += `
                <div class="wpcalx-row-column" data-column="${i + 1}" style="width: ${width}">
                    <div class="wpcalx-row-dropzone" data-slot="${i + 1}">
                        ${colComponents.length === 0 ? '<div class="wpcalx-dropzone-placeholder">Drop components here</div>' : ''}
                    </div>
                </div>
            `;
        }

        return `
            <div class="wpcalx-component wpcalx-row-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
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

    getPreviewContent(context = {}) {
        const columns = parseInt(this.config.columns) || 2;
        const layout = this.config.layout || 'equal';
        const renderComponent = context.renderComponent || ((comp) => comp.getPreviewContent ? comp.getPreviewContent(context) : '');

        // Get width configuration
        let widths = [];
        if (layout === 'custom' && this.config.customWidths) {
            widths = this.config.customWidths.split(',').map(w => w.trim() + '%');
        } else if (layout === '67-33') {
            widths = ['67%', '33%'];
        } else if (layout === '33-67') {
            widths = ['33%', '67%'];
        } else if (layout === '75-25') {
            widths = ['75%', '25%'];
        } else if (layout === '25-75') {
            widths = ['25%', '75%'];
        } else if (layout === '50-25-25') {
            widths = ['50%', '25%', '25%'];
        } else if (layout === '25-50-25') {
            widths = ['25%', '50%', '25%'];
        } else if (layout === '25-25-50') {
            widths = ['25%', '25%', '50%'];
        } else {
            const width = Math.floor(100 / columns);
            widths = Array(columns).fill(width + '%');
        }

        // Render each column with its child components
        const columnsHTML = Array(columns).fill(0).map((_, i) => {
            const width = widths[i] || (100 / columns) + '%';
            const colChildren = this.getChildrenInSlot(i + 1); // Columns are 1-indexed

            // Render child components for this column
            let childHTML = '';
            if (colChildren.length > 0) {
                childHTML = colChildren.map(child => renderComponent(child)).join('');
            }

            // If no children, show placeholder
            if (!childHTML) {
                childHTML = '<div style="color: #999; font-style: italic; padding: 10px;">Empty column</div>';
            }

            return `
                <div class="wpcalx-preview-column" style="flex: 0 0 ${width}; padding: 10px; background: #f9f9f9; border: 1px dashed #ddd;">
                    ${childHTML}
                </div>
            `;
        }).join('');

        return `
            <div class="wpcalx-preview-row" style="display: flex; gap: 10px; margin: 10px 0; padding: 10px; border: 1px solid #e0e0e0; background: #fff;">
                ${columnsHTML}
            </div>
        `;
    }

    isDroppable() {
        return true;
    }
}

/**
 * Section Component (droppable container)
 */
export class SectionComponent extends BaseComponent {

    getType() {
        return 'section';
    }

    getCategory() {
        return 'layout';
    }

    getSection() {
        return 'Structure';
    }

    getDisplayName() {
        return 'Section';
    }

    getIcon() {
        return 'dashicons-editor-table';
    }

    getDescription() {
        return 'Collapsible section container';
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

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.title || 'Section';
        }

        return true; // Handled update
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

    isDroppable() {
        return true;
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

    getSection() {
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

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.legend || 'Fieldset';
        }

        return true; // Handled update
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

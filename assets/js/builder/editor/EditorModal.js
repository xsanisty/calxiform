/**
 * EditorModal - Manages component editing modal
 */

import { DOMUtils } from '../utils/DOMUtils.js';import { ValidationUtils } from '../utils/ValidationUtils.js';
export class EditorModal {
    constructor() {
        this.modal = null;
        this.currentComponent = null;
        this.saveCallback = null;

        this.init();
    }

    /**
     * Initialize modal
     */
    init() {
        this.createModal();
        this.attachEventListeners();
    }

    /**
     * Create modal HTML
     */
    createModal() {
        const modalHTML = `
            <div id="wpcalx-edit-modal" class="wpcalx-edit-modal" style="display: none;">
                <div class="wpcalx-edit-modal-content">
                    <div class="wpcalx-edit-modal-header">
                        <h3>Edit Component</h3>
                        <button class="wpcalx-edit-modal-close" aria-label="Close">
                            <span class="dashicons dashicons-no-alt"></span>
                        </button>
                    </div>
                    <div class="wpcalx-edit-modal-body">
                        <!-- Fields will be generated here -->
                    </div>
                    <div class="wpcalx-edit-modal-footer">
                        <button class="button button-secondary wpcalx-modal-cancel">Cancel</button>
                        <button class="button button-primary wpcalx-modal-save">Save Changes</button>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existing = document.getElementById('wpcalx-edit-modal');
        if (existing) {
            existing.remove();
        }

        // Append to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modal = document.getElementById('wpcalx-edit-modal');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        if (!this.modal) return;

        // Close button
        const closeBtn = this.modal.querySelector('.wpcalx-edit-modal-close');
        closeBtn?.addEventListener('click', () => this.close());

        // Cancel button
        const cancelBtn = this.modal.querySelector('.wpcalx-modal-cancel');
        cancelBtn?.addEventListener('click', () => this.close());

        // Save button
        const saveBtn = this.modal.querySelector('.wpcalx-modal-save');
        saveBtn?.addEventListener('click', () => this.save());

        // Click outside to close
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        // ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen() && !this.hasOpenSubModal()) {
                this.close();
            }
        });
    }

    /**
     * Open modal for component editing
     * @param {BaseComponent} component - Component to edit
     * @param {Function} onSave - Callback when saved
     */
    open(component, onSave) {
        // Edit a copy, as the table and chart editors change the config at once.
        // Without Save the component stays as it was.
        const copy = new component.constructor(JSON.parse(JSON.stringify(component.config)));
        copy.id = component.id;

        this.currentComponent = copy;
        this.saveCallback = onSave;

        // Update title
        const title = this.modal.querySelector('.wpcalx-edit-modal-header h3');
        if (title) {
            title.textContent = `Edit ${component.getDisplayName()}`;
        }

        // Show the modal first, as CodeMirror stays blank when it is created while hidden
        this.modal.style.display = 'block';
        document.body.classList.add('wpcalx-modal-open');

        // Generate and render fields
        this.renderFields();
    }

    /**
     * Close modal
     */
    close() {
        // Lets the component remove its visual editor
        this.currentComponent?.onEditorClose?.(this.modal, this.modal.querySelector('.wpcalx-edit-modal-body'));

        this.modal.style.display = 'none';
        document.body.classList.remove('wpcalx-modal-open');

        this.currentComponent = null;
        this.saveCallback = null;
    }

    /**
     * Check if modal is open
     * @returns {boolean} True if open
     */
    isOpen() {
        return this.modal && this.modal.style.display === 'block';
    }

    /**
     * Check if a cell or a series is being edited on top of this modal
     * @returns {boolean} True if open
     */
    hasOpenSubModal() {
        return Array.from(document.querySelectorAll('.wpcalx-cell-editor-modal, .wpcalx-chart-editor-modal'))
            .some(modal => modal.style.display !== 'none');
    }

    /**
     * Render form fields
     * @param {BaseComponent} component - Component to render fields for
     */
    renderFields() {
        const body = this.modal.querySelector('.wpcalx-edit-modal-body');
        if (!body || !this.currentComponent) return;

        const fieldGroups = this.currentComponent.getEditorFields();

        let html = '<form class="wpcalx-edit-form">';

        fieldGroups.forEach(group => {
            html += `<div class="wpcalx-field-group">`;

            if (group.title) {
                html += `<h3 class="wpcalx-field-group-title">${DOMUtils.escapeHtml(group.title)}</h3>`;
            }

            // Start grid container
            html += '<div class="wpcalx-fields-grid">';

            group.fields.forEach(field => {
                html += this.renderField(field);
            });

            // Close grid container
            html += '</div>';

            html += `</div>`;
        });

        html += '</form>';

        body.innerHTML = html;

        // Attach field event handlers
        this.attachFieldHandlers();

        // Initialize CodeMirror for formula fields
        this.initializeCodeMirror();

        // Call component's custom initializer if it exists
        if (this.currentComponent.onEditorOpen) {
            this.currentComponent.onEditorOpen(this.modal, body);
        }
    }

    /**
     * Attach field event handlers
     */
    attachFieldHandlers() {
        const body = this.modal.querySelector('.wpcalx-edit-modal-body');
        if (!body) return;

        // Handle conditional field visibility
        body.querySelectorAll('[data-conditional-field]').forEach(field => {
            const targetFieldName = field.dataset.conditionalField;
            // Can be more than one value, as "left|center"
            const targetValues = field.dataset.conditionalValue.split('|');
            const targetInput = body.querySelector(`[name="${targetFieldName}"]`);

            if (targetInput) {
                // Check initial state
                const checkVisibility = () => {
                    if (targetValues.includes(targetInput.value)) {
                        field.style.display = '';
                    } else {
                        field.style.display = 'none';
                    }
                };

                checkVisibility();

                // Listen for changes
                targetInput.addEventListener('change', checkVisibility);
            }
        });

        // Handle columns field change to update layout options
        const columnsField = body.querySelector('[name="columns"]');
        const layoutField = body.querySelector('[name="layout"]');

        if (columnsField && layoutField && this.currentComponent.type === 'row') {
            // Store original layout value from component config to restore if user returns to original column count
            const originalLayout = this.currentComponent.config.layout || 'equal';
            const originalColumns = parseInt(this.currentComponent.config.columns) || 2;
            layoutField.dataset.originalLayout = originalLayout;
            layoutField.dataset.originalColumns = originalColumns;

            columnsField.addEventListener('change', (e) => {
                this.updateLayoutOptions(layoutField, parseInt(e.target.value));
            });
        }

        // Handle formula button clicks
        body.querySelectorAll('.wpcalx-formula-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const textToInsert = btn.dataset.insert;
                const wrapper = btn.closest('.wpcalx-formula-editor-wrapper');
                if (wrapper) {
                    const textarea = wrapper.querySelector('.wpcalx-formula-textarea');
                    const cmInstance = textarea.nextSibling?.CodeMirror;

                    if (cmInstance) {
                        // Insert into CodeMirror
                        const doc = cmInstance.getDoc();
                        const cursor = doc.getCursor();
                        doc.replaceRange(textToInsert, cursor);
                        cmInstance.focus();
                    } else {
                        // Fallback to textarea
                        const cursorPos = textarea.selectionStart;
                        const textBefore = textarea.value.substring(0, cursorPos);
                        const textAfter = textarea.value.substring(textarea.selectionEnd);
                        textarea.value = textBefore + textToInsert + textAfter;
                        textarea.selectionStart = textarea.selectionEnd = cursorPos + textToInsert.length;
                        textarea.focus();
                    }
                }
            });
        });

        // Handle custom button field clicks (e.g., editTable)
        body.querySelectorAll('.wpcalx-field-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const actionName = btn.dataset.action;

                // Check if component has a custom button handler
                if (this.currentComponent && typeof this.currentComponent[`on${actionName.charAt(0).toUpperCase()}${actionName.slice(1)}`] === 'function') {
                    this.currentComponent[`on${actionName.charAt(0).toUpperCase()}${actionName.slice(1)}`](this.modal, body);
                }
            });
        });
    }

    /**
     * Update layout options based on column count
     */
    updateLayoutOptions(layoutSelect, columns) {
        const currentValue = layoutSelect.value;
        const originalLayout = layoutSelect.dataset.originalLayout;
        const originalColumns = parseInt(layoutSelect.dataset.originalColumns);

        let options = '<option value="equal">Equal Width</option>';

        if (columns === 2) {
            options += `
                <option value="67-33">67% - 33%</option>
                <option value="33-67">33% - 67%</option>
                <option value="75-25">75% - 25%</option>
                <option value="25-75">25% - 75%</option>
            `;
        } else if (columns === 3) {
            options += `
                <option value="50-25-25">50% - 25% - 25%</option>
                <option value="25-50-25">25% - 50% - 25%</option>
                <option value="25-25-50">25% - 25% - 50%</option>
            `;
        }

        options += '<option value="custom">Custom Widths</option>';
        layoutSelect.innerHTML = options;

        // Determine which value to set
        let valueToSet = 'equal';

        // First priority: if returning to original column count, try to restore original layout
        if (columns === originalColumns && originalLayout) {
            const hasOriginalOption = Array.from(layoutSelect.options).some(opt => opt.value === originalLayout);
            if (hasOriginalOption) {
                valueToSet = originalLayout;
            }
        }

        // Second priority: try to maintain the current value if it's still valid
        if (valueToSet === 'equal' && currentValue) {
            const hasCurrentOption = Array.from(layoutSelect.options).some(opt => opt.value === currentValue);
            if (hasCurrentOption) {
                valueToSet = currentValue;
            }
        }

        layoutSelect.value = valueToSet;
    }

    /**
     * Initialize CodeMirror for formula fields
     */
    initializeCodeMirror() {
        // Check if CodeMirror is available
        if (typeof CodeMirror === 'undefined') {
            console.warn('CodeMirror not loaded - formula fields will use plain textarea');
            return;
        }

        const body = this.modal.querySelector('.wpcalx-edit-modal-body');
        if (!body) return;

        // Initialize CodeMirror for all formula textareas
        body.querySelectorAll('.wpcalx-formula-textarea').forEach(textarea => {
            const cm = CodeMirror.fromTextArea(textarea, {
                mode: 'javascript',
                lineNumbers: true,
                lineWrapping: true,
                theme: 'default',
                indentUnit: 2,
                tabSize: 2,
                matchBrackets: true,
                autoCloseBrackets: true,
                viewportMargin: Infinity,
                extraKeys: {
                    'Ctrl-Space': 'autocomplete'
                }
            });

            // Store CodeMirror instance for later access
            textarea.nextSibling.CodeMirror = cm;

            // Update textarea on change
            cm.on('change', () => {
                cm.save();
            });
        });
    }

    /**
     * Render single field
     * @param {Object} field - Field configuration
     * @returns {string} Field HTML
     */
    renderField(field) {
        const { type, name, label, value, helpText, options, rows, conditional, width } = field;

        let fieldHTML = '';
        let inputHTML = '';

        // Compute width class for CSS Grid layout
        const widthClass = width === 'full' ? ' wpcalx-field-full' : '';

        // Handle conditional visibility
        let conditionalAttr = '';
        let conditionalStyle = '';
        if (conditional) {
            conditionalAttr = `data-conditional-field="${conditional.field}" data-conditional-value="${conditional.value}"`;
            // Initially hide if condition not met
            conditionalStyle = ' style="display:none;"';
        }

        // Check if component can render custom field first
        if (this.currentComponent && typeof this.currentComponent.renderCustomField === 'function') {
            const customHTML = this.currentComponent.renderCustomField(field);
            if (customHTML) {
                inputHTML = customHTML;
            }
        }

        // If not handled by component, use default field types
        if (!inputHTML) {
            switch (type) {
            case 'text':
                inputHTML = `<input type="text"
                                   name="${name}"
                                   value="${DOMUtils.escapeHtml(value || '')}"
                                   class="wpcalx-field-input">`;
                break;

            case 'number':
                inputHTML = `<input type="number"
                                   name="${name}"
                                   value="${value !== undefined ? value : ''}"
                                   class="wpcalx-field-input">`;
                break;

            case 'date':
                inputHTML = `<input type="date"
                                   name="${name}"
                                   value="${DOMUtils.escapeHtml(value || '')}"
                                   class="wpcalx-field-input">`;
                break;

            case 'textarea':
                inputHTML = `<textarea name="${name}"
                                      rows="${rows || 3}"
                                      class="wpcalx-field-input">${DOMUtils.escapeHtml(value || '')}</textarea>`;
                break;

            case 'wysiwyg':
                // Generate unique ID for the textarea (required by wp.editor)
                const textareaId = `wpcalx-wysiwyg-${name}-${Date.now()}`;
                inputHTML = `<textarea id="${textareaId}"
                                      name="${name}"
                                      rows="${rows || 10}"
                                      class="wpcalx-field-input wpcalx-wysiwyg-textarea">${DOMUtils.escapeHtml(value || '')}</textarea>`;
                break;

            case 'formula':
                // Formula field with CodeMirror support
                inputHTML = `<div class="wpcalx-formula-editor-wrapper">
                                <textarea name="${name}"
                                          rows="${rows || 4}"
                                          class="wpcalx-field-input wpcalx-formula-textarea">${DOMUtils.escapeHtml(value || '')}</textarea>
                                <div class="wpcalx-formula-buttons">
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="+">+</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="-">-</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="*">×</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="/">÷</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="(">(</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert=")">)</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="SUM()">SUM</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="AVERAGE()">AVERAGE</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="MIN()">MIN</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="MAX()">MAX</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="IF()">IF</button>
                                    <button type="button" class="button wpcalx-formula-btn" data-insert="ROUND()">ROUND</button>
                                </div>
                            </div>`;
                break;

            case 'select':
                const opts = options || [];
                inputHTML = `<select name="${name}" class="wpcalx-field-input">`;
                opts.forEach(opt => {
                    const selected = opt.value == value ? 'selected' : '';
                    inputHTML += `<option value="${DOMUtils.escapeHtml(opt.value)}" ${selected}>${DOMUtils.escapeHtml(opt.label)}</option>`;
                });
                inputHTML += `</select>`;
                break;

            case 'checkbox':
                const checked = value ? 'checked' : '';
                inputHTML = `<label class="wpcalx-checkbox-label">
                                <input type="checkbox"
                                       name="${name}"
                                       ${checked}
                                       class="wpcalx-field-checkbox">
                                <span>${DOMUtils.escapeHtml(label)}</span>
                             </label>`;
                break;

            case 'button':
                inputHTML = `<button type="button"
                                    class="button button-secondary wpcalx-field-button"
                                    data-action="${name}">
                                ${DOMUtils.escapeHtml(field.buttonText || 'Click')}
                             </button>`;
                break;

            case 'options-list':
                inputHTML = this.renderOptionsListField(name, value);
                break;

            default:
                // Fallback for unknown types: create container for component to populate via onEditorOpen
                inputHTML = `<div class="wpcalx-custom-field-container" data-field-name="${name}" data-field-type="${type}">
                                <!-- Custom field content will be rendered here by component -->
                             </div>`;
        }
        }

        if (type === 'checkbox') {
            fieldHTML = `
                <div class="wpcalx-field${widthClass}"${conditionalAttr}${conditionalStyle}>
                    ${inputHTML}
                    ${helpText ? `<p class="wpcalx-field-help">${DOMUtils.escapeHtml(helpText)}</p>` : ''}
                </div>
            `;
        } else {
            fieldHTML = `
                <div class="wpcalx-field${widthClass}"${conditionalAttr}${conditionalStyle}>
                    ${label && type !== 'button' ? `<label class="wpcalx-field-label">${DOMUtils.escapeHtml(label)}</label>` : ''}
                    ${inputHTML}
                    ${helpText ? `<p class="wpcalx-field-help">${DOMUtils.escapeHtml(helpText)}</p>` : ''}
                </div>
            `;
        }

        return fieldHTML;
    }

    /**
     * Render options list field (for select, radio, checkbox)
     * @param {string} name - Field name
     * @param {Array} options - Current options
     * @returns {string} Field HTML
     */
    renderOptionsListField(name, options = []) {
        let html = `
            <div class="wpcalx-options-list" data-field-name="${name}">
                <div class="wpcalx-options-items">
        `;

        options.forEach((opt, index) => {
            html += `
                <div class="wpcalx-option-item" data-index="${index}">
                    <input type="text"
                           name="${name}[${index}][label]"
                           value="${DOMUtils.escapeHtml(opt.label || '')}"
                           placeholder="Label"
                           class="wpcalx-option-label">
                    <input type="text"
                           name="${name}[${index}][value]"
                           value="${DOMUtils.escapeHtml(opt.value || opt.label || '')}"
                           placeholder="Value"
                           class="wpcalx-option-value">
                    <button type="button" class="button button-small wpcalx-option-remove" title="Remove">
                        <span class="dashicons dashicons-trash"></span>
                    </button>
                </div>
            `;
        });

        html += `
                </div>
                <button type="button" class="button button-secondary wpcalx-option-add">Add Option</button>
            </div>
        `;

        return html;
    }

    /**
     * Render data series field (for charts)
     * @param {string} name - Field name
     * @param {Array} series - Current series
     * @returns {string} Field HTML
     */
    renderDataSeriesField(name, series = []) {
        let html = `
            <div class="wpcalx-data-series" data-field-name="${name}">
                <div class="wpcalx-series-items">
        `;

        series.forEach((item, index) => {
            html += `
                <div class="wpcalx-series-item" data-index="${index}">
                    <input type="text"
                           name="${name}[${index}][label]"
                           value="${DOMUtils.escapeHtml(item.label || '')}"
                           placeholder="Label"
                           class="wpcalx-series-label">
                    <input type="text"
                           name="${name}[${index}][formula]"
                           value="${DOMUtils.escapeHtml(item.formula || item.value || '')}"
                           placeholder="Value/Formula"
                           class="wpcalx-series-formula">
                    <input type="color"
                           name="${name}[${index}][color]"
                           value="${item.color || '#3498db'}"
                           class="wpcalx-series-color">
                    <button type="button" class="button button-small wpcalx-series-remove" title="Remove">
                        <span class="dashicons dashicons-trash"></span>
                    </button>
                </div>
            `;
        });

        html += `
                </div>
                <button type="button" class="button button-secondary wpcalx-series-add">Add Series</button>
            </div>
        `;

        return html;
    }

    /**
     * Save changes
     */
    save() {
        if (!this.currentComponent || !this.saveCallback) return;

        // Copy the text of the visual editor to its field
        window.tinymce?.triggerSave();

        const formData = this.getFormData();

        // Clear previous validation errors
        document.querySelectorAll('.wpcalx-field-error').forEach(el => {
            el.classList.remove('wpcalx-field-error');
        });
        document.querySelectorAll('.wpcalx-error-message').forEach(el => {
            el.remove();
        });

        // Validate using ValidationUtils
        const componentData = {
            type: this.currentComponent.type,
            id: this.currentComponent.id,
            // Settings outside the form, such as the series of a chart
            ...this.currentComponent.config,
            ...formData
        };
        const validation = ValidationUtils.validateComponent(componentData);

        if (!validation.valid) {
            // Show notification with error count
            DOMUtils.showNotification(`Validation failed: ${validation.errors.join(', ')}`, 'error');

            // Highlight fields with errors
            validation.errors.forEach(error => {
                // Find the field that has the error
                const errorLower = error.toLowerCase();
                let fieldName = null;

                if (errorLower.includes('name')) fieldName = 'name';
                else if (errorLower.includes('formula')) fieldName = 'formula';
                else if (errorLower.includes('row')) fieldName = 'rows';
                else if (errorLower.includes('column')) fieldName = 'cols';

                if (fieldName) {
                    const field = document.querySelector(`[name="${fieldName}"]`);
                    if (field) {
                        field.classList.add('wpcalx-field-error');
                        const errorMsg = document.createElement('div');
                        errorMsg.className = 'wpcalx-error-message';
                        errorMsg.textContent = error;
                        field.parentElement.appendChild(errorMsg);
                    }
                }
            });

            return;
        }

        // Call save callback
        this.saveCallback({ ...this.currentComponent.config, ...formData });

        // Close modal
        this.close();

        DOMUtils.showNotification('Component updated', 'success');
    }

    /**
     * Get form data
     * @returns {Object} Form data
     */
    getFormData() {
        const form = this.modal.querySelector('.wpcalx-edit-form');
        if (!form) return {};

        const data = {};

        // Get all inputs
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            const name = input.name;
            if (!name) return;

            if (input.type === 'checkbox') {
                data[name] = input.checked;
            } else if (input.type === 'number') {
                data[name] = input.value !== '' ? parseFloat(input.value) : undefined;
            } else {
                data[name] = input.value;
            }
        });

        // Handle options lists
        const optionLists = form.querySelectorAll('.wpcalx-options-list');
        optionLists.forEach(list => {
            const fieldName = list.dataset.fieldName;
            const options = [];

            list.querySelectorAll('.wpcalx-option-item').forEach(item => {
                const label = item.querySelector('.wpcalx-option-label')?.value;
                const value = item.querySelector('.wpcalx-option-value')?.value;

                if (label || value) {
                    options.push({ label, value: value || label });
                }
            });

            data[fieldName] = options;
        });

        // Handle data series
        const dataSeries = form.querySelectorAll('.wpcalx-data-series');
        dataSeries.forEach(series => {
            const fieldName = series.dataset.fieldName;
            const items = [];

            series.querySelectorAll('.wpcalx-series-item').forEach(item => {
                const label = item.querySelector('.wpcalx-series-label')?.value;
                const formula = item.querySelector('.wpcalx-series-formula')?.value;
                const color = item.querySelector('.wpcalx-series-color')?.value;

                if (label || formula) {
                    items.push({ label, formula: formula || label, color });
                }
            });

            data[fieldName] = items;
        });

        return data;
    }
}

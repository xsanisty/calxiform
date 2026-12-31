/**
 * EditorModal - Manages component editing modal
 */

import { DOMUtils } from '../utils/DOMUtils.js';
import { ValidationUtils } from '../utils/ValidationUtils.js';
import { createCodeEditor } from '../utils/CodeEditor.js';
import { OPTION_COLUMNS, CONDITION_COLUMNS, conditionsWithHide, renderList, attachLists, readLists } from '../utils/ListField.js';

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
            <div id="calxiform-edit-modal" class="calxiform-edit-modal" style="display: none;">
                <div class="calxiform-edit-modal-content">
                    <div class="calxiform-edit-modal-header">
                        <h3>Edit Component</h3>
                        <button class="calxiform-edit-modal-close" aria-label="Close">
                            <span class="dashicons dashicons-no-alt"></span>
                        </button>
                    </div>
                    <div class="calxiform-edit-modal-body">
                        <!-- Fields will be generated here -->
                    </div>
                    <div class="calxiform-edit-modal-footer">
                        <button class="button button-secondary calxiform-modal-cancel">Cancel</button>
                        <button class="button button-primary calxiform-modal-save">Save Changes</button>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existing = document.getElementById('calxiform-edit-modal');
        if (existing) {
            existing.remove();
        }

        // Append to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modal = document.getElementById('calxiform-edit-modal');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        if (!this.modal) return;

        // Close button
        const closeBtn = this.modal.querySelector('.calxiform-edit-modal-close');
        closeBtn?.addEventListener('click', () => this.close());

        // Cancel button
        const cancelBtn = this.modal.querySelector('.calxiform-modal-cancel');
        cancelBtn?.addEventListener('click', () => this.close());

        // Save button
        const saveBtn = this.modal.querySelector('.calxiform-modal-save');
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
        const title = this.modal.querySelector('.calxiform-edit-modal-header h3');
        if (title) {
            title.textContent = `Edit ${component.getDisplayName()}`;
        }

        // Show the modal first, as CodeMirror stays blank when it is created while hidden
        this.modal.style.display = 'block';
        document.body.classList.add('calxiform-modal-open');

        // Generate and render fields
        this.renderFields();
    }

    /**
     * Close modal
     */
    close() {
        // Lets the component remove its visual editor
        this.currentComponent?.onEditorClose?.(this.modal, this.modal.querySelector('.calxiform-edit-modal-body'));

        this.modal.style.display = 'none';
        document.body.classList.remove('calxiform-modal-open');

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
        return Array.from(document.querySelectorAll('.calxiform-cell-editor-modal, .calxiform-chart-editor-modal'))
            .some(modal => modal.style.display !== 'none');
    }

    /**
     * Render form fields
     * @param {BaseComponent} component - Component to render fields for
     */
    renderFields() {
        const body = this.modal.querySelector('.calxiform-edit-modal-body');
        if (!body || !this.currentComponent) return;

        const fieldGroups = this.currentComponent.getEditorFields();

        let html = '<form class="calxiform-edit-form">';

        fieldGroups.forEach(group => {
            html += `<div class="calxiform-field-group">`;

            if (group.title) {
                html += `<h3 class="calxiform-field-group-title">${DOMUtils.escapeHtml(group.title)}</h3>`;
            }

            // Start grid container
            html += '<div class="calxiform-fields-grid">';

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
        const body = this.modal.querySelector('.calxiform-edit-modal-body');
        if (!body) return;

        attachLists(body);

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
        body.querySelectorAll('.calxiform-formula-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const textToInsert = btn.dataset.insert;
                const wrapper = btn.closest('.calxiform-formula-editor-wrapper');
                if (wrapper) {
                    const textarea = wrapper.querySelector('.calxiform-formula-textarea');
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
        body.querySelectorAll('.calxiform-field-button').forEach(btn => {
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
        this.modal.querySelectorAll('.calxiform-edit-modal-body .calxiform-formula-textarea')
            .forEach(textarea => createCodeEditor(textarea));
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
        const widthClass = width === 'full' ? ' calxiform-field-full' : '';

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
                                   class="calxiform-field-input">`;
                break;

            case 'number':
                inputHTML = `<input type="number"
                                   name="${name}"
                                   value="${value !== undefined ? value : ''}"
                                   class="calxiform-field-input">`;
                break;

            case 'color':
                inputHTML = `<input type="color"
                                   name="${name}"
                                   value="${DOMUtils.escapeHtml(value || '')}"
                                   class="calxiform-field-color">`;
                break;

            case 'date':
                inputHTML = `<input type="date"
                                   name="${name}"
                                   value="${DOMUtils.escapeHtml(value || '')}"
                                   class="calxiform-field-input">`;
                break;

            case 'textarea':
                inputHTML = `<textarea name="${name}"
                                      rows="${rows || 3}"
                                      class="calxiform-field-input">${DOMUtils.escapeHtml(value || '')}</textarea>`;
                break;

            case 'wysiwyg':
                // Generate unique ID for the textarea (required by wp.editor)
                const textareaId = `calxiform-wysiwyg-${name}-${Date.now()}`;
                inputHTML = `<textarea id="${textareaId}"
                                      name="${name}"
                                      rows="${rows || 10}"
                                      class="calxiform-field-input calxiform-wysiwyg-textarea">${DOMUtils.escapeHtml(value || '')}</textarea>`;
                break;

            case 'formula':
                // Formula field with CodeMirror support
                inputHTML = `<div class="calxiform-formula-editor-wrapper">
                                <textarea name="${name}"
                                          rows="${rows || 4}"
                                          class="calxiform-field-input calxiform-formula-textarea">${DOMUtils.escapeHtml(value || '')}</textarea>
                                <div class="calxiform-formula-buttons">
                                    <button type="button" class="button calxiform-formula-btn" data-insert="+">+</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="-">-</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="*">×</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="/">÷</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="(">(</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert=")">)</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="SUM()">SUM</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="AVERAGE()">AVERAGE</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="MIN()">MIN</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="MAX()">MAX</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="IF()">IF</button>
                                    <button type="button" class="button calxiform-formula-btn" data-insert="ROUND()">ROUND</button>
                                </div>
                            </div>`;
                break;

            case 'select':
                const opts = options || [];
                inputHTML = `<select name="${name}" class="calxiform-field-input">`;
                opts.forEach(opt => {
                    const selected = opt.value == value ? 'selected' : '';
                    inputHTML += `<option value="${DOMUtils.escapeHtml(opt.value)}" ${selected}>${DOMUtils.escapeHtml(opt.label)}</option>`;
                });
                inputHTML += `</select>`;
                break;

            case 'checkbox':
                const checked = value ? 'checked' : '';
                inputHTML = `<label class="calxiform-checkbox-label">
                                <input type="checkbox"
                                       name="${name}"
                                       ${checked}
                                       class="calxiform-field-checkbox">
                                <span>${DOMUtils.escapeHtml(label)}</span>
                             </label>`;
                break;

            case 'button':
                inputHTML = `<button type="button"
                                    class="button button-secondary calxiform-field-button"
                                    data-action="${name}">
                                ${DOMUtils.escapeHtml(field.buttonText || 'Click')}
                             </button>`;
                break;

            case 'options-list':
                inputHTML = renderList(name, OPTION_COLUMNS, value, 'Add Option');
                break;

            case 'conditions': {
                // A field that hides itself could not be changed back by the visitor
                const canHide = ['result', 'display'].includes(this.currentComponent?.type);
                inputHTML = renderList(name, canHide ? conditionsWithHide('Hide') : CONDITION_COLUMNS, value, 'Add Condition');
                break;
            }

            default:
                // Fallback for unknown types: create container for component to populate via onEditorOpen
                inputHTML = `<div class="calxiform-custom-field-container" data-field-name="${name}" data-field-type="${type}">
                                <!-- Custom field content will be rendered here by component -->
                             </div>`;
        }
        }

        if (type === 'checkbox') {
            fieldHTML = `
                <div class="calxiform-field${widthClass}"${conditionalAttr}${conditionalStyle}>
                    ${inputHTML}
                    ${helpText ? `<p class="calxiform-field-help">${DOMUtils.escapeHtml(helpText)}</p>` : ''}
                </div>
            `;
        } else {
            fieldHTML = `
                <div class="calxiform-field${widthClass}"${conditionalAttr}${conditionalStyle}>
                    ${label && type !== 'button' ? `<label class="calxiform-field-label">${DOMUtils.escapeHtml(label)}</label>` : ''}
                    ${inputHTML}
                    ${helpText ? `<p class="calxiform-field-help">${DOMUtils.escapeHtml(helpText)}</p>` : ''}
                </div>
            `;
        }

        return fieldHTML;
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
        document.querySelectorAll('.calxiform-field-error').forEach(el => {
            el.classList.remove('calxiform-field-error');
        });
        document.querySelectorAll('.calxiform-error-message').forEach(el => {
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
                        field.classList.add('calxiform-field-error');
                        const errorMsg = document.createElement('div');
                        errorMsg.className = 'calxiform-error-message';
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
        const form = this.modal.querySelector('.calxiform-edit-form');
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

        const lists = readLists(form);

        // An option without a value uses its label
        lists.options?.forEach(option => {
            option.value = option.value || option.label;
        });

        return { ...data, ...lists };
    }
}

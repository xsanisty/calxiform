/**
 * EditorModal - Manages component editing modal
 */

import { DOMUtils } from '../utils/DOMUtils.js';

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
            <div id="wpcalx-edit-modal" class="wpcalx-modal" style="display: none;">
                <div class="wpcalx-modal-overlay"></div>
                <div class="wpcalx-modal-content">
                    <div class="wpcalx-modal-header">
                        <h2 class="wpcalx-modal-title">Edit Component</h2>
                        <button class="wpcalx-modal-close" aria-label="Close">
                            <span class="dashicons dashicons-no-alt"></span>
                        </button>
                    </div>
                    <div class="wpcalx-modal-body">
                        <!-- Fields will be generated here -->
                    </div>
                    <div class="wpcalx-modal-footer">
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
        const closeBtn = this.modal.querySelector('.wpcalx-modal-close');
        closeBtn?.addEventListener('click', () => this.close());

        // Cancel button
        const cancelBtn = this.modal.querySelector('.wpcalx-modal-cancel');
        cancelBtn?.addEventListener('click', () => this.close());

        // Save button
        const saveBtn = this.modal.querySelector('.wpcalx-modal-save');
        saveBtn?.addEventListener('click', () => this.save());

        // Overlay click
        const overlay = this.modal.querySelector('.wpcalx-modal-overlay');
        overlay?.addEventListener('click', () => this.close());

        // ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) {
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
        this.currentComponent = component;
        this.saveCallback = onSave;

        // Update title
        const title = this.modal.querySelector('.wpcalx-modal-title');
        if (title) {
            title.textContent = `Edit ${component.getDisplayName()}`;
        }

        // Generate form fields
        this.renderFields(component);

        // Show modal
        this.modal.style.display = 'block';
        document.body.classList.add('wpcalx-modal-open');
    }

    /**
     * Close modal
     */
    close() {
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
     * Render form fields
     * @param {BaseComponent} component - Component to render fields for
     */
    renderFields(component) {
        const body = this.modal.querySelector('.wpcalx-modal-body');
        if (!body) return;

        const fieldGroups = component.getEditorFields();

        let html = '<form class="wpcalx-edit-form">';

        fieldGroups.forEach(group => {
            html += `<div class="wpcalx-field-group">`;

            if (group.title) {
                html += `<h3 class="wpcalx-field-group-title">${DOMUtils.escapeHtml(group.title)}</h3>`;
            }

            group.fields.forEach(field => {
                html += this.renderField(field);
            });

            html += `</div>`;
        });

        html += '</form>';

        body.innerHTML = html;
    }

    /**
     * Render single field
     * @param {Object} field - Field configuration
     * @returns {string} Field HTML
     */
    renderField(field) {
        const { type, name, label, value, helpText, options, rows } = field;

        let fieldHTML = '';
        let inputHTML = '';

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

            case 'data-series':
                inputHTML = this.renderDataSeriesField(name, value);
                break;

            default:
                inputHTML = `<input type="text"
                                   name="${name}"
                                   value="${DOMUtils.escapeHtml(value || '')}"
                                   class="wpcalx-field-input">`;
        }

        if (type === 'checkbox') {
            fieldHTML = `
                <div class="wpcalx-field-row">
                    ${inputHTML}
                    ${helpText ? `<p class="wpcalx-field-help">${DOMUtils.escapeHtml(helpText)}</p>` : ''}
                </div>
            `;
        } else {
            fieldHTML = `
                <div class="wpcalx-field-row">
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

        const formData = this.getFormData();

        // Validate
        const validation = this.currentComponent.validate();
        if (!validation.valid) {
            DOMUtils.showNotification('Please fix validation errors: ' + validation.errors.join(', '), 'error');
            return;
        }

        // Call save callback
        this.saveCallback(formData);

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

import { DOMUtils } from '../utils/DOMUtils.js';

/**
 * ChartEditorModal - Modal for editing individual chart series
 */
export class ChartEditorModal {
    constructor() {
        this.modal = null;
        this.series = null;
        this.seriesIndex = -1;
        this.saveCallback = null;
        this.createModal();
    }

    /**
     * Create modal HTML
     */
    createModal() {
        const modalHTML = `
            <div class="calxiform-chart-editor-modal" style="display: none;">
                <div class="calxiform-chart-editor-content">
                    <div class="calxiform-chart-editor-header">
                        <h3>Edit Series</h3>
                        <button class="calxiform-chart-editor-close" aria-label="Close">×</button>
                    </div>
                    <div class="calxiform-chart-editor-body">
                        <form class="calxiform-series-form">
                            <div class="calxiform-field">
                                <label class="calxiform-field-label">Series Label</label>
                                <input type="text"
                                       name="label"
                                       class="calxiform-field-input"
                                       placeholder="e.g., Sales 2024"
                                       required>
                                <p class="calxiform-field-help">Descriptive name for this data series</p>
                            </div>

                            <div class="calxiform-field">
                                <label class="calxiform-field-label">Value/Formula</label>
                                <input type="text"
                                       name="formula"
                                       class="calxiform-field-input"
                                       placeholder="e.g., 100 or =A1+B2"
                                       required>
                                <p class="calxiform-field-help">Static value or formula (supports cell references)</p>
                            </div>

                            <div class="calxiform-field">
                                <label class="calxiform-field-label">Color</label>
                                <div class="calxiform-color-picker-wrapper">
                                    <input type="color"
                                           name="color"
                                           class="calxiform-color-input"
                                           value="#3498db">
                                    <input type="text"
                                           name="colorText"
                                           class="calxiform-color-text"
                                           placeholder="#3498db">
                                </div>
                                <p class="calxiform-field-help">Display color for this series</p>
                            </div>

                            <div class="calxiform-field">
                                <label class="calxiform-field-label">Border Color (Optional)</label>
                                <div class="calxiform-color-picker-wrapper">
                                    <input type="color"
                                           name="borderColor"
                                           class="calxiform-color-input"
                                           value="#2980b9">
                                    <input type="text"
                                           name="borderColorText"
                                           class="calxiform-color-text"
                                           placeholder="#2980b9">
                                </div>
                                <p class="calxiform-field-help">Border/line color (defaults to main color)</p>
                            </div>
                        </form>
                    </div>
                    <div class="calxiform-chart-editor-footer">
                        <button type="button" class="button button-secondary calxiform-chart-editor-cancel">Cancel</button>
                        <button type="button" class="button button-primary calxiform-chart-editor-save">Save Series</button>
                    </div>
                </div>
            </div>
        `;

        // Remove the one of the series edited before
        document.querySelector('.calxiform-chart-editor-modal')?.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modal = document.querySelector('.calxiform-chart-editor-modal');
        this.attachEventListeners();
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Close buttons
        this.modal.querySelectorAll('.calxiform-chart-editor-close, .calxiform-chart-editor-cancel').forEach(btn => {
            btn.addEventListener('click', () => this.close());
        });

        // Backdrop click
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        // ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.style.display === 'block') {
                this.close();
            }
        });

        // Save button
        const saveBtn = this.modal.querySelector('.calxiform-chart-editor-save');
        saveBtn.addEventListener('click', () => this.save());

        // Color picker sync
        this.syncColorPickers();
    }

    /**
     * Sync color pickers with text inputs
     */
    syncColorPickers() {
        const colorInput = this.modal.querySelector('[name="color"]');
        const colorText = this.modal.querySelector('[name="colorText"]');
        const borderColorInput = this.modal.querySelector('[name="borderColor"]');
        const borderColorText = this.modal.querySelector('[name="borderColorText"]');

        // Main color sync
        if (colorInput && colorText) {
            colorInput.addEventListener('input', () => {
                colorText.value = colorInput.value;
            });
            colorText.addEventListener('input', () => {
                if (/^#[0-9A-F]{6}$/i.test(colorText.value)) {
                    colorInput.value = colorText.value;
                }
            });
        }

        // Border color sync
        if (borderColorInput && borderColorText) {
            borderColorInput.addEventListener('input', () => {
                borderColorText.value = borderColorInput.value;
            });
            borderColorText.addEventListener('input', () => {
                if (/^#[0-9A-F]{6}$/i.test(borderColorText.value)) {
                    borderColorInput.value = borderColorText.value;
                }
            });
        }
    }

    /**
     * Open editor modal
     * @param {Object} series - Series data to edit (null for new)
     * @param {number} index - Series index (-1 for new)
     * @param {Function} saveCallback - Callback when saved
     */
    open(series, index, saveCallback) {
        this.series = series;
        this.seriesIndex = index;
        this.saveCallback = saveCallback;

        // Update title
        const title = this.modal.querySelector('.calxiform-chart-editor-header h3');
        title.textContent = index === -1 ? 'Add Series' : 'Edit Series';

        // Populate form
        const form = this.modal.querySelector('.calxiform-series-form');
        if (series) {
            form.querySelector('[name="label"]').value = series.label || '';
            form.querySelector('[name="formula"]').value = series.formula || series.value || '';
            form.querySelector('[name="color"]').value = series.color || '#3498db';
            form.querySelector('[name="colorText"]').value = series.color || '#3498db';
            form.querySelector('[name="borderColor"]').value = series.borderColor || series.color || '#2980b9';
            form.querySelector('[name="borderColorText"]').value = series.borderColor || series.color || '#2980b9';
        } else {
            form.reset();
            form.querySelector('[name="color"]').value = '#3498db';
            form.querySelector('[name="colorText"]').value = '#3498db';
            form.querySelector('[name="borderColor"]').value = '#2980b9';
            form.querySelector('[name="borderColorText"]').value = '#2980b9';
        }

        // Show modal
        this.modal.style.display = 'block';
        document.body.classList.add('calxiform-modal-open');

        // Focus first field
        setTimeout(() => {
            form.querySelector('[name="label"]').focus();
        }, 100);
    }

    /**
     * Close modal
     */
    close() {
        this.modal.style.display = 'none';
        document.body.classList.remove('calxiform-modal-open');
        this.series = null;
        this.seriesIndex = -1;
        this.saveCallback = null;
    }

    /**
     * Save series
     */
    save() {
        const form = this.modal.querySelector('.calxiform-series-form');

        // Get values
        const label = form.querySelector('[name="label"]').value.trim();
        const formula = form.querySelector('[name="formula"]').value.trim();
        const color = form.querySelector('[name="color"]').value;
        const borderColor = form.querySelector('[name="borderColor"]').value;

        // Validate
        if (!label) {
            DOMUtils.showNotification('Series label is required', 'error');
            form.querySelector('[name="label"]').focus();
            return;
        }

        if (!formula) {
            DOMUtils.showNotification('Value/Formula is required', 'error');
            form.querySelector('[name="formula"]').focus();
            return;
        }

        // Create series object
        const seriesData = {
            label,
            formula,
            value: formula, // Keep for backward compatibility
            color,
            borderColor
        };

        // Call save callback
        if (this.saveCallback) {
            this.saveCallback(seriesData);
        }

        // Close modal
        this.close();

        DOMUtils.showNotification(
            this.seriesIndex === -1 ? 'Series added' : 'Series updated',
            'success'
        );
    }
}

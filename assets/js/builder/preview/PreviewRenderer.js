/**
 * PreviewRenderer - Renders calculator preview with CalxJS
 */

import { DOMUtils } from '../utils/DOMUtils.js';

export class PreviewRenderer {
    constructor() {
        this.modal = null;
        this.calxInstance = null;

        this.init();
    }

    /**
     * Initialize preview modal
     */
    init() {
        this.createModal();
        this.attachEventListeners();
    }

    /**
     * Create preview modal HTML
     */
    createModal() {
        const modalHTML = `
            <div id="wpcalx-preview-modal" class="wpcalx-modal wpcalx-preview-modal" style="display: none;">
                <div class="wpcalx-modal-overlay"></div>
                <div class="wpcalx-preview-modal-content">
                    <div class="wpcalx-modal-header">
                        <h2 class="wpcalx-modal-title">Preview Calculator</h2>
                        <button class="wpcalx-modal-close" aria-label="Close">
                            <span class="dashicons dashicons-no-alt"></span>
                        </button>
                    </div>
                    <div class="wpcalx-modal-body">
                        <div id="wpcalx-preview-form" class="wpcalx-preview-form">
                            <!-- Preview form will be rendered here -->
                        </div>
                    </div>
                    <div class="wpcalx-modal-footer">
                        <button class="button button-secondary wpcalx-modal-close">Close</button>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existing = document.getElementById('wpcalx-preview-modal');
        if (existing) {
            existing.remove();
        }

        // Append to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modal = document.getElementById('wpcalx-preview-modal');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        if (!this.modal) return;

        // Close buttons
        const closeBtns = this.modal.querySelectorAll('.wpcalx-modal-close');
        closeBtns.forEach(btn => {
            btn.addEventListener('click', () => this.close());
        });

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
     * Open preview modal
     * @param {Array<BaseComponent>} components - Components to preview
     */
    open(components) {
        // Render preview
        this.renderPreview(components);

        // Show modal
        this.modal.style.display = 'block';
        document.body.classList.add('wpcalx-modal-open');

        // Initialize CalxJS after a short delay
        setTimeout(() => {
            this.initializeCalx();
        }, 100);
    }

    /**
     * Close preview modal
     */
    close() {
        // Destroy CalxJS instance
        if (this.calxInstance) {
            try {
                this.calxInstance.destroy();
            } catch (e) {
                console.warn('Error destroying CalxJS instance:', e);
            }
            this.calxInstance = null;
        }

        // Hide modal
        this.modal.style.display = 'none';
        document.body.classList.remove('wpcalx-modal-open');

        // Clear content
        const previewForm = this.modal.querySelector('#wpcalx-preview-form');
        if (previewForm) {
            previewForm.innerHTML = '';
        }
    }

    /**
     * Check if modal is open
     * @returns {boolean} True if open
     */
    isOpen() {
        return this.modal && this.modal.style.display === 'block';
    }

    /**
     * Render preview
     * @param {Array<BaseComponent>} components - Components to render
     */
    renderPreview(components) {
        const previewForm = this.modal.querySelector('#wpcalx-preview-form');
        if (!previewForm) return;

        let html = '';

        components.forEach(component => {
            html += this.renderComponent(component);
        });

        previewForm.innerHTML = html;

        // Setup slider value display
        this.setupSliderHandlers(previewForm);
    }

    /**
     * Render single component
     * @param {BaseComponent} component - Component to render
     * @returns {string} Component HTML
     */
    renderComponent(component) {
        return component.getPreviewContent();
    }

    /**
     * Initialize CalxJS on preview form
     */
    initializeCalx() {
        const previewForm = this.modal.querySelector('#wpcalx-preview-form');
        if (!previewForm || typeof jQuery === 'undefined' || typeof jQuery.fn.calx === 'undefined') {
            console.warn('CalxJS not available');
            return;
        }

        try {
            // Initialize CalxJS
            this.calxInstance = jQuery(previewForm).calx();

            // Trigger initial calculation
            jQuery(previewForm).find('input, select, textarea').first().trigger('change');

            console.log('CalxJS initialized for preview');
        } catch (error) {
            console.error('Error initializing CalxJS:', error);
            DOMUtils.showNotification('Error initializing calculator preview', 'error');
        }
    }

    /**
     * Setup slider value display handlers
     * @param {HTMLElement} container - Container element
     */
    setupSliderHandlers(container) {
        const sliders = container.querySelectorAll('.wpcalx-slider');

        sliders.forEach(slider => {
            const valueDisplay = slider.nextElementSibling;

            if (valueDisplay && valueDisplay.classList.contains('wpcalx-slider-value')) {
                // Update display on input
                slider.addEventListener('input', () => {
                    valueDisplay.textContent = slider.value;
                });

                // Set initial value
                valueDisplay.textContent = slider.value;
            }
        });
    }

    /**
     * Get preview HTML for components (without modal)
     * @param {Array<BaseComponent>} components - Components to render
     * @returns {string} HTML string
     */
    static getPreviewHTML(components) {
        let html = '<div class="wpcalx-preview-form">';

        components.forEach(component => {
            html += component.getPreviewContent();
        });

        html += '</div>';

        return html;
    }
}

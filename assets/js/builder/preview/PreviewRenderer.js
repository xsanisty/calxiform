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
            <div id="wpcalx-preview-modal" class="wpcalx-preview-modal" style="display: none;">
                <div class="wpcalx-preview-modal-content">
                    <div class="wpcalx-preview-modal-header">
                        <h3>Preview Calculator</h3>
                        <button class="wpcalx-preview-modal-close" aria-label="Close">×</button>
                    </div>
                    <div class="wpcalx-preview-modal-body">
                        <div id="wpcalx-preview-form" class="wpcalx-preview-form">
                            <!-- Preview form will be rendered here -->
                        </div>
                    </div>
                    <div class="wpcalx-preview-modal-footer">
                        <button class="button button-secondary wpcalx-preview-close-btn">Close</button>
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

        // Close buttons (header and footer)
        const closeBtns = this.modal.querySelectorAll('.wpcalx-preview-modal-close, .wpcalx-preview-close-btn');
        closeBtns.forEach(btn => {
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
            if (e.key === 'Escape' && this.isOpen()) {
                this.close();
            }
        });
    }

    /**
     * Open preview modal
     * @param {BaseComponent|Array<BaseComponent>} rootOrComponents - Root component or array of components to preview
     */
    open(rootOrComponents) {
        // Allow null/undefined but not empty arrays that are deliberately empty
        if (!rootOrComponents || (Array.isArray(rootOrComponents) && rootOrComponents.length === 0)) {
            DOMUtils.showNotification('No components to preview', 'warning');
            return;
        }

        try {
            // Render preview - accept both RootComponent or array of components
            this.renderPreview(rootOrComponents);

            // Show modal
            this.modal.style.display = 'block';
            document.body.classList.add('wpcalx-modal-open');

            // Initialize CalxJS after a short delay
            setTimeout(() => {
                this.initializeCalx();
            }, 100);
        } catch (error) {
            console.error('Error generating preview:', error);
            this.showError(error);

            // Still show the modal to display the error
            this.modal.style.display = 'block';
            document.body.classList.add('wpcalx-modal-open');
        }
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
     * @param {BaseComponent|Array<BaseComponent>} rootOrComponents - Root component or array of components to render
     */
    renderPreview(rootOrComponents) {
        const previewForm = this.modal.querySelector('#wpcalx-preview-form');
        if (!previewForm) return;

        let html = '';

        try {
            // Check if we have a RootComponent with children
            if (rootOrComponents && typeof rootOrComponents.getType === 'function' && rootOrComponents.getType() === 'root') {
                // RootComponent - render its tree
                html = this.renderComponent(rootOrComponents);
            } else if (Array.isArray(rootOrComponents)) {
                // Array of components - render each one
                rootOrComponents.forEach((component, index) => {
                    try {
                        html += this.renderComponent(component);
                    } catch (error) {
                        console.error(`Error rendering component ${index} (${component.type}):`, error);
                        html += `
                            <div class="wpcalx-preview-error-component">
                                <strong>Error in ${component.type} component:</strong>
                                <p>${error.message}</p>
                            </div>
                        `;
                    }
                });
            } else {
                // Single component
                html = this.renderComponent(rootOrComponents);
            }

            previewForm.innerHTML = html;

            // Setup slider value display
            this.setupSliderHandlers(previewForm);
        } catch (error) {
            throw new Error(`Failed to render preview: ${error.message}`);
        }
    }

    /**
     * Render single component
     * @param {BaseComponent} component - Component to render
     * @param {Object} context - Rendering context
     * @returns {string} Component HTML
     */
    renderComponent(component, context = {}) {
        try {
            if (!component || typeof component.getPreviewContent !== 'function') {
                throw new Error('Invalid component: missing getPreviewContent method');
            }

            // Pass renderer context to component for nested rendering
            return component.getPreviewContent({
                renderComponent: (comp) => this.renderComponent(comp, context),
                ...context
            });
        } catch (error) {
            console.error('Error in renderComponent:', error);
            throw error;
        }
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
     * Display error in preview modal
     * @param {Error} error - Error object
     */
    showError(error) {
        const previewForm = this.modal.querySelector('#wpcalx-preview-form');
        if (!previewForm) return;

        const errorHTML = `
            <div class="wpcalx-preview-error">
                <div class="wpcalx-preview-error-icon">
                    <span class="dashicons dashicons-warning"></span>
                </div>
                <div class="wpcalx-preview-error-content">
                    <h3>Preview Generation Error</h3>
                    <p><strong>Error:</strong> ${this.escapeHtml(error.message)}</p>
                    ${error.stack ? `<details>
                        <summary>Stack Trace</summary>
                        <pre>${this.escapeHtml(error.stack)}</pre>
                    </details>` : ''}
                    <p class="wpcalx-preview-error-help">
                        <strong>Suggestions:</strong>
                    </p>
                    <ul class="wpcalx-preview-error-list">
                        <li>Check that all components have valid configurations</li>
                        <li>Verify that formulas use correct syntax</li>
                        <li>Ensure all field names are unique</li>
                        <li>Check the browser console for more details</li>
                    </ul>
                </div>
            </div>
        `;

        previewForm.innerHTML = errorHTML;
        DOMUtils.showNotification('Error generating preview - see preview window for details', 'error');
    }

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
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

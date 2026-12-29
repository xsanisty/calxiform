/**
 * PreviewRenderer - Shows the calculator as it looks on the site
 *
 * The page comes from ajax_preview_calculator() in admin/class-wpcalx-admin.php, which uses
 * the renderer, script and styles of the site. The frame keeps the admin styles out.
 */

import { DOMUtils } from '../utils/DOMUtils.js';

export class PreviewRenderer {
    /**
     * @param {ConfigurationManager} configManager - Sends the request to WordPress
     */
    constructor(configManager) {
        this.configManager = configManager;
        this.modal = null;

        this.createModal();
        this.attachEventListeners();
    }

    /**
     * Create the preview window
     */
    createModal() {
        document.getElementById('wpcalx-preview-modal')?.remove();

        document.body.insertAdjacentHTML('beforeend', `
            <div id="wpcalx-preview-modal" class="wpcalx-preview-modal" style="display: none;">
                <div class="wpcalx-preview-modal-content">
                    <div class="wpcalx-preview-modal-header">
                        <h3>Preview Calculator</h3>
                        <button class="wpcalx-preview-modal-close" aria-label="Close">×</button>
                    </div>
                    <div class="wpcalx-preview-modal-body">
                        <iframe class="wpcalx-preview-frame" title="Preview"></iframe>
                    </div>
                    <div class="wpcalx-preview-modal-footer">
                        <button class="button button-secondary wpcalx-preview-close-btn">Close</button>
                    </div>
                </div>
            </div>
        `);

        this.modal = document.getElementById('wpcalx-preview-modal');
        this.frame = this.modal.querySelector('iframe');
    }

    /**
     * Close with the buttons, the backdrop or Escape
     */
    attachEventListeners() {
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal || e.target.closest('.wpcalx-preview-modal-close, .wpcalx-preview-close-btn')) {
                this.close();
            }
        });

        const closeOnEscape = (e) => {
            if (e.key === 'Escape' && this.isOpen()) {
                this.close();
            }
        };

        document.addEventListener('keydown', closeOnEscape);

        // Keys pressed inside the frame don't reach this page
        this.frame.addEventListener('load', () => {
            this.frame.contentDocument?.addEventListener('keydown', closeOnEscape);
        });
    }

    /**
     * Show the components, saved or not
     * @param {Array<Object>} components - Components as they are saved
     */
    async open(components) {
        try {
            const { html } = await this.configManager.request('wpcalx_preview_calculator', {
                config: JSON.stringify({ components })
            });

            this.frame.srcdoc = html;
            this.modal.style.display = 'block';
            document.body.classList.add('wpcalx-modal-open');
        } catch (error) {
            console.error('Preview error:', error);
            DOMUtils.showNotification('Error showing the preview: ' + error.message, 'error');
        }
    }

    /**
     * Close the preview
     */
    close() {
        this.modal.style.display = 'none';
        document.body.classList.remove('wpcalx-modal-open');
        this.frame.srcdoc = '';
    }

    /**
     * Check if the preview is open
     * @returns {boolean} True if open
     */
    isOpen() {
        return this.modal.style.display === 'block';
    }
}

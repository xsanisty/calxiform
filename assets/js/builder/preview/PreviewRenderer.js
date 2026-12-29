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
        this.opened = 0; // Tells an old answer from the one we wait for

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
                        <div class="wpcalx-preview-loading" role="status">
                            <span class="wpcalx-preview-spinner"></span>
                            Loading preview
                        </div>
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

        this.frame.addEventListener('load', () => {
            // Emptying the frame is a load too
            if (this.frame.srcdoc) {
                this.modal.classList.remove('is-loading');
            }

            // Keys pressed inside the frame don't reach this page
            this.frame.contentDocument?.addEventListener('keydown', closeOnEscape);
        });
    }

    /**
     * Show the calculator with the changes that are not saved
     */
    async open() {
        const opened = ++this.opened;

        this.modal.classList.add('is-loading');
        this.modal.style.display = 'block';
        document.body.classList.add('wpcalx-modal-open');

        try {
            const { html } = await this.configManager.request('wpcalx_preview_calculator', {
                id: this.configManager.calculatorId,
                config: JSON.stringify(this.configManager.getConfig())
            });

            // It can be closed while it loads
            if (opened === this.opened) {
                this.frame.srcdoc = html;
            }
        } catch (error) {
            if (opened !== this.opened) return;

            this.close();
            console.error('Preview error:', error);
            DOMUtils.showNotification('Error showing the preview: ' + error.message, 'error');
        }
    }

    /**
     * Close the preview
     */
    close() {
        this.opened++;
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

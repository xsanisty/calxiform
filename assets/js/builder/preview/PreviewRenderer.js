/**
 * PreviewRenderer - Shows the calculator as it looks on the site
 *
 * The page comes from ajax_preview_calculator() in admin/class-calxiform-admin.php, which uses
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
        document.getElementById('calxiform-preview-modal')?.remove();

        document.body.insertAdjacentHTML('beforeend', `
            <div id="calxiform-preview-modal" class="calxiform-preview-modal" style="display: none;">
                <div class="calxiform-preview-modal-content">
                    <div class="calxiform-preview-modal-header">
                        <h3>Preview Calculator</h3>
                        <button class="calxiform-preview-modal-close" aria-label="Close">×</button>
                    </div>
                    <div class="calxiform-preview-modal-body">
                        <div class="calxiform-preview-loading" role="status">
                            <span class="calxiform-preview-spinner"></span>
                            Loading preview
                        </div>
                        <iframe class="calxiform-preview-frame" title="Preview"></iframe>
                    </div>
                    <div class="calxiform-preview-modal-footer">
                        <button class="button button-secondary calxiform-preview-close-btn">Close</button>
                    </div>
                </div>
            </div>
        `);

        this.modal = document.getElementById('calxiform-preview-modal');
        this.frame = this.modal.querySelector('iframe');
    }

    /**
     * Close with the buttons, the backdrop or Escape
     */
    attachEventListeners() {
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal || e.target.closest('.calxiform-preview-modal-close, .calxiform-preview-close-btn')) {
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
        document.body.classList.add('calxiform-modal-open');

        try {
            const { html } = await this.configManager.request('calxiform_preview_calculator', {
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
        document.body.classList.remove('calxiform-modal-open');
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

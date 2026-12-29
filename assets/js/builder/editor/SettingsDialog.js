/**
 * SettingsDialog - Dialog with Cancel and Save, for the settings of a calculator
 *
 * A dialog fills this.body in open() and calls show(). save() keeps the settings.
 */

export class SettingsDialog {
    /**
     * @param {string} id - ID of the dialog
     * @param {string} title - Title of the dialog
     */
    constructor(id, title) {
        document.getElementById(id)?.remove();
        document.body.insertAdjacentHTML('beforeend', `
            <div id="${id}" class="wpcalx-edit-modal" style="display: none;">
                <div class="wpcalx-edit-modal-content">
                    <div class="wpcalx-edit-modal-header">
                        <h3>${title}</h3>
                        <button type="button" class="wpcalx-edit-modal-close" aria-label="Close">×</button>
                    </div>
                    <div class="wpcalx-edit-modal-body"></div>
                    <div class="wpcalx-edit-modal-footer">
                        <button type="button" class="button wpcalx-settings-cancel">Cancel</button>
                        <button type="button" class="button button-primary wpcalx-settings-save">Save Settings</button>
                    </div>
                </div>
            </div>
        `);

        this.modal = document.getElementById(id);
        this.body = this.modal.querySelector('.wpcalx-edit-modal-body');

        this.modal.addEventListener('click', event => {
            if (event.target === this.modal || event.target.closest('.wpcalx-edit-modal-close, .wpcalx-settings-cancel')) {
                this.close();
            } else if (event.target.closest('.wpcalx-settings-save')) {
                this.save();
            }
        });

        document.addEventListener('keydown', event => {
            // In the code editor, Escape closes the suggestions
            if (event.key === 'Escape' && this.isOpen() && !event.target.closest?.('.CodeMirror')) {
                this.close();
            }
        });
    }

    show() {
        this.modal.style.display = 'block';
        document.body.classList.add('wpcalx-modal-open');
    }

    close() {
        this.modal.style.display = 'none';
        document.body.classList.remove('wpcalx-modal-open');
    }

    isOpen() {
        return this.modal.style.display === 'block';
    }

    field(name) {
        return this.body.querySelector(`[name="${name}"]`);
    }
}

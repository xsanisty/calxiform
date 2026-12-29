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
            <div id="${id}" class="calxiform-edit-modal" style="display: none;">
                <div class="calxiform-edit-modal-content">
                    <div class="calxiform-edit-modal-header">
                        <h3>${title}</h3>
                        <button type="button" class="calxiform-edit-modal-close" aria-label="Close">×</button>
                    </div>
                    <div class="calxiform-edit-modal-body"></div>
                    <div class="calxiform-edit-modal-footer">
                        <button type="button" class="button calxiform-settings-cancel">Cancel</button>
                        <button type="button" class="button button-primary calxiform-settings-save">Save Settings</button>
                    </div>
                </div>
            </div>
        `);

        this.modal = document.getElementById(id);
        this.body = this.modal.querySelector('.calxiform-edit-modal-body');

        this.modal.addEventListener('click', event => {
            if (event.target === this.modal || event.target.closest('.calxiform-edit-modal-close, .calxiform-settings-cancel')) {
                this.close();
            } else if (event.target.closest('.calxiform-settings-save')) {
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
        document.body.classList.add('calxiform-modal-open');
    }

    close() {
        this.modal.style.display = 'none';
        document.body.classList.remove('calxiform-modal-open');
    }

    isOpen() {
        return this.modal.style.display === 'block';
    }

    field(name) {
        return this.body.querySelector(`[name="${name}"]`);
    }
}

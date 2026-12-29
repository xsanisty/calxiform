/**
 * CalculatorSettingsModal - Name, shortcode, description and label position of a calculator
 */

import { SettingsDialog } from './SettingsDialog.js';
import { LABEL_POSITIONS } from '../components/BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';

export class CalculatorSettingsModal extends SettingsDialog {
    /**
     * @param {ConfigurationManager} configManager - Holds the settings
     */
    constructor(configManager) {
        super('calxiform-calculator-settings-modal', 'Calculator Settings');
        this.configManager = configManager;
    }

    open() {
        const settings = this.configManager.readSettings();
        const { labelPosition } = this.configManager.builder.settings;
        const positions = LABEL_POSITIONS.map(({ value, label }) =>
            `<option value="${value}" ${value === labelPosition ? 'selected' : ''}>${label}</option>`);

        const field = (name, label, input, help = '') => `
            <div class="calxiform-field">
                <label class="calxiform-field-label" for="calxiform-setting-${name}">${label}</label>
                ${input}
                ${help && `<p class="calxiform-field-help">${help}</p>`}
            </div>
        `;

        this.body.innerHTML = [
            field('name', 'Name', `<input type="text" id="calxiform-setting-name" name="name" class="calxiform-field-input" value="${DOMUtils.escapeHtml(settings.name)}">`),
            field('shortcode', 'Shortcode',
                `<input type="text" id="calxiform-setting-shortcode" name="shortcode" class="calxiform-field-input" value="${DOMUtils.escapeHtml(settings.shortcode)}">`,
                'Put this on a page: <code></code>'),
            field('description', 'Description', `<textarea id="calxiform-setting-description" name="description" class="calxiform-field-input" rows="3">${DOMUtils.escapeHtml(settings.description)}</textarea>`),
            field('labelPosition', 'Default Label Position',
                `<select id="calxiform-setting-labelPosition" name="labelPosition" class="calxiform-field-input">${positions.join('')}</select>`,
                'Fields and results can have another position in their own settings.')
        ].join('');

        const showShortcode = () => {
            this.body.querySelector('code').textContent = `[calxiform id="${this.field('shortcode').value.trim()}"]`;
        };
        this.field('shortcode').addEventListener('input', showShortcode);
        showShortcode();

        this.show();
    }

    save() {
        const read = name => this.field(name).value.trim();
        const settings = { name: read('name'), shortcode: read('shortcode'), description: read('description') };

        const error = this.findError(settings);
        if (error) {
            DOMUtils.showNotification(error, 'error');
            return;
        }

        this.configManager.writeSettings(settings);
        this.configManager.builder.settings.labelPosition = read('labelPosition');
        this.close();
        DOMUtils.showNotification('Settings updated. Save the calculator to keep them.', 'success');
    }

    /**
     * Check the settings
     * @returns {string|undefined} Message for the user
     */
    findError({ name, shortcode }) {
        if (!name) return 'Enter a name';
        if (!/^[a-z0-9-]+$/.test(shortcode)) return 'The shortcode can only have lowercase letters, numbers and hyphens';
    }
}

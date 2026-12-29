/**
 * ConfigurationManager - Handles saving and loading calculator configurations
 */

import { DOMUtils } from '../utils/DOMUtils.js';

// Hidden fields with the calculator settings, see admin/views/calculator-builder.php
const SETTINGS = {
    name: '#calxiform-calculator-name',
    shortcode: '#calxiform-calculator-shortcode',
    description: '#calxiform-calculator-description'
};

export class ConfigurationManager {
    constructor(builder) {
        this.builder = builder;
        this.calculatorId = null;
        this.markClean();
    }

    /**
     * Read the calculator settings from the page
     * @returns {Object} Name, shortcode and description
     */
    readSettings() {
        const read = selector => document.querySelector(selector)?.value.trim() || '';

        return {
            name: read(SETTINGS.name),
            shortcode: read(SETTINGS.shortcode),
            description: read(SETTINGS.description)
        };
    }

    /**
     * Change the calculator settings on the page
     * @param {Object} settings - Name, shortcode and description
     */
    writeSettings(settings) {
        Object.entries(SETTINGS).forEach(([key, selector]) => {
            document.querySelector(selector).value = settings[key];
        });

        const title = document.getElementById('calxiform-calculator-title');
        if (title) title.textContent = settings.name;
    }

    /**
     * The calculator as it is saved
     * @returns {Object} Settings for the formulas and components
     */
    getConfig() {
        const { settings, components } = this.builder.buildConfiguration();
        return { settings, components };
    }

    /**
     * Everything that is saved, as text to compare
     * @returns {string} Calculator settings and configuration
     */
    getContent() {
        return JSON.stringify([this.readSettings(), this.getConfig()]);
    }

    /**
     * Remember the content as saved
     * @param {string} content - Saved content, the current one by default
     */
    markClean(content = this.getContent()) {
        this.savedContent = content;
    }

    /**
     * Check if there are unsaved changes
     * @returns {boolean} True if the content differs from what was saved
     */
    hasDirtyChanges() {
        return this.getContent() !== this.savedContent;
    }

    /**
     * Save the calculator
     * @returns {Promise<Object>} Save result
     */
    async save() {
        try {
            const settings = this.readSettings();
            if (!settings.name || !settings.shortcode) {
                throw new Error('Enter a name and a shortcode in the calculator settings');
            }

            const validation = this.builder.validate();
            if (!validation.valid) {
                throw new Error(validation.errors.map(e =>
                    `${e.componentType} (${e.componentId}): ${e.errors.join(', ')}`
                ).join('; '));
            }

            const content = this.getContent();

            const result = await this.request('calxiform_save_calculator', {
                id: this.calculatorId,
                ...settings,
                config: JSON.stringify(this.getConfig())
            });

            // Changes made during the request stay unsaved
            this.markClean(content);
            this.calculatorId = result.id;
            DOMUtils.showNotification('Calculator saved successfully', 'success');
            return result;
        } catch (error) {
            console.error('Save error:', error);
            DOMUtils.showNotification('Error saving calculator: ' + error.message, 'error');
            throw error;
        }
    }

    /**
     * Load configuration
     * @param {number} calculatorId - Calculator ID to load
     * @returns {Promise<Object>} Loaded configuration
     */
    async load(calculatorId) {
        try {
            const calculator = await this.request('calxiform_get_calculator', { id: calculatorId });
            const parsed = JSON.parse(calculator.config || '{}');
            const config = {
                name: calculator.name,
                description: calculator.description,
                // Older versions saved the list of components only
                settings: parsed.settings,
                components: Array.isArray(parsed) ? parsed : parsed.components || []
            };

            this.builder.loadConfiguration(config);

            this.calculatorId = calculatorId;
            this.markClean();

            DOMUtils.showNotification('Calculator loaded', 'success');
            return config;
        } catch (error) {
            console.error('Load error:', error);
            DOMUtils.showNotification('Error loading calculator: ' + error.message, 'error');
            throw error;
        }
    }

    /**
     * Export configuration as JSON
     * @returns {string} JSON string
     */
    exportJSON() {
        const config = this.builder.buildConfiguration();
        return JSON.stringify(config, null, 2);
    }

    /**
     * Import configuration from JSON
     * @param {string} jsonString - JSON string
     */
    importJSON(jsonString) {
        try {
            const config = JSON.parse(jsonString);

            if (!config.components || !Array.isArray(config.components)) {
                throw new Error('Invalid configuration format');
            }

            this.builder.loadConfiguration(config);

            DOMUtils.showNotification('Configuration imported', 'success');
        } catch (error) {
            console.error('Import error:', error);
            DOMUtils.showNotification('Error importing configuration: ' + error.message, 'error');
            throw error;
        }
    }

    /**
     * Create new calculator
     */
    createNew() {
        if (this.hasDirtyChanges()) {
            if (!confirm('You have unsaved changes. Continue?')) {
                return;
            }
        }

        this.builder.clear();
        this.calculatorId = null;
        this.markClean();

        DOMUtils.showNotification('New calculator created', 'success');
    }

    /**
     * Send a request to WordPress
     * @param {string} action - Name of the action
     * @param {Object} data - Request data
     * @returns {Promise<Object>} Data of the response
     */
    async request(action, data) {
        // Defined in admin/class-calxiform-admin.php
        const { ajaxUrl, nonce } = window.calxiformAdmin;

        const response = await new Promise((resolve, reject) => {
            jQuery.ajax({
                url: ajaxUrl,
                type: 'POST',
                data: { action, nonce, ...data },
                success: resolve,
                error: (xhr, status, error) => reject(new Error(error || 'The request failed'))
            });
        });

        // WordPress sends the error message as plain text
        if (!response.success) {
            throw new Error(response.data || 'The request failed');
        }

        return response.data;
    }

    /**
     * Setup auto-save
     * @param {number} interval - Auto-save interval in milliseconds
     */
    setupAutoSave(interval = 60000) {
        setInterval(() => {
            if (this.hasDirtyChanges() && this.calculatorId) {
                console.log('Auto-saving...');
                this.save().catch(e => {
                    console.error('Auto-save failed:', e);
                });
            }
        }, interval);
    }

    /**
     * Setup beforeunload warning
     */
    setupUnloadWarning() {
        window.addEventListener('beforeunload', (e) => {
            if (this.hasDirtyChanges()) {
                e.preventDefault();
                e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
                return e.returnValue;
            }
        });
    }
}

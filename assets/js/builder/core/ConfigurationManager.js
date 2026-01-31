/**
 * ConfigurationManager - Handles saving and loading calculator configurations
 */

import { DOMUtils } from '../utils/DOMUtils.js';

export class ConfigurationManager {
    constructor(builder) {
        this.builder = builder;
        this.calculatorId = null;
        this.isDirty = false;

        this.init();
    }

    /**
     * Initialize
     */
    init() {
        // Track changes
        this.setupChangeTracking();
    }

    /**
     * Setup change tracking
     */
    setupChangeTracking() {
        // Listen for component changes
        const canvas = document.querySelector(this.builder.canvasSelector);
        if (canvas) {
            const observer = new MutationObserver(() => {
                this.markDirty();
            });

            observer.observe(canvas, {
                childList: true,
                subtree: true,
                attributes: true
            });
        }
    }

    /**
     * Mark configuration as dirty (unsaved changes)
     */
    markDirty() {
        this.isDirty = true;
    }

    /**
     * Mark configuration as clean (no unsaved changes)
     */
    markClean() {
        this.isDirty = false;
    }

    /**
     * Check if there are unsaved changes
     * @returns {boolean} True if dirty
     */
    hasDirtyChanges() {
        return this.isDirty;
    }

    /**
     * Save configuration
     * @param {Object} metadata - Additional metadata (name, description)
     * @returns {Promise<Object>} Save result
     */
    async save(metadata = {}) {
        // Build configuration from canvas
        const config = this.builder.buildConfiguration();

        // Merge with metadata
        config.name = metadata.name || config.name;
        config.description = metadata.description || config.description;

        // Validate
        const validation = this.builder.validate();
        if (!validation.valid) {
            const errorMsg = 'Validation failed: ' + validation.errors.map(e =>
                `${e.componentType} (${e.componentId}): ${e.errors.join(', ')}`
            ).join('; ');

            DOMUtils.showNotification(errorMsg, 'error');
            throw new Error(errorMsg);
        }

        // Prepare data for WordPress
        const data = {
            action: 'wpcalx_save_calculator',
            nonce: window.wpcalxBuilderData?.nonce || '',
            calculator_id: this.calculatorId,
            name: config.name,
            description: config.description,
            config: JSON.stringify(config.components)
        };

        try {
            const response = await this.ajaxRequest(data);

            if (response.success) {
                this.calculatorId = response.data.id;
                this.markClean();
                DOMUtils.showNotification('Calculator saved successfully', 'success');
                return response.data;
            } else {
                throw new Error(response.data?.message || 'Save failed');
            }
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
        const data = {
            action: 'wpcalx_get_calculator',
            nonce: window.wpcalxBuilderData?.nonce || '',
            calculator_id: calculatorId
        };

        try {
            const response = await this.ajaxRequest(data);

            if (response.success) {
                const calculator = response.data;

                // Parse config
                let config = {
                    name: calculator.name,
                    description: calculator.description,
                    components: []
                };

                if (calculator.config) {
                    try {
                        const parsed = JSON.parse(calculator.config);
                        config.components = Array.isArray(parsed) ? parsed : [];
                    } catch (e) {
                        console.error('Error parsing config:', e);
                    }
                }

                // Load into builder
                this.builder.loadConfiguration(config);

                // Set calculator ID
                this.calculatorId = calculatorId;
                this.markClean();

                DOMUtils.showNotification('Calculator loaded', 'success');
                return config;
            } else {
                throw new Error(response.data?.message || 'Load failed');
            }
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
            this.markDirty();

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
     * Make AJAX request to WordPress
     * @param {Object} data - Request data
     * @returns {Promise<Object>} Response
     */
    async ajaxRequest(data) {
        return new Promise((resolve, reject) => {
            if (typeof jQuery === 'undefined') {
                reject(new Error('jQuery not available'));
                return;
            }

            jQuery.ajax({
                url: window.ajaxurl || '/wp-admin/admin-ajax.php',
                type: 'POST',
                data: data,
                success: (response) => {
                    resolve(response);
                },
                error: (xhr, status, error) => {
                    reject(new Error(error || 'AJAX request failed'));
                }
            });
        });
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

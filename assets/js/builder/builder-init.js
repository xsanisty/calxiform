/**
 * WPCalx Builder - Main Entry Point
 *
 * This is the new modular entry point that replaces the monolithic builder.js
 * Import and initialize all modules to create the complete builder application
 */

import { CalxBuilder } from './core/CalxBuilder.js';
import { DragDropManager } from './core/DragDropManager.js';
import { ConfigurationManager } from './core/ConfigurationManager.js';
import { EditorModal } from './editor/EditorModal.js';
import { PreviewRenderer } from './preview/PreviewRenderer.js';
import { DOMUtils } from './utils/DOMUtils.js';

/**
 * Initialize the WPCalx Builder application
 */
(function() {
    'use strict';

    // Wait for DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    function init() {
        console.log('Initializing WPCalx Builder (Modular)...');

        // Create main builder instance
        const builder = new CalxBuilder({
            canvasSelector: '#wpcalx-canvas-drop-zone',
            drawerSelector: '#wpcalx-drawer'
        });

        // Create and attach managers
        const dragDropManager = new DragDropManager(builder);
        const editorModal = new EditorModal();
        const previewRenderer = new PreviewRenderer();
        const configManager = new ConfigurationManager(builder);

        // Connect managers to builder
        builder.setDragDropManager(dragDropManager);
        builder.setEditorModal(editorModal);

        // Setup toolbar buttons
        setupToolbar(builder, configManager, previewRenderer);

        // Setup calculator settings toggle
        setupSettingsToggle();

        // Load existing configuration from page
        loadExistingConfig(builder, configManager);

        // Setup auto-save (every 2 minutes)
        configManager.setupAutoSave(120000);

        // Setup unload warning
        configManager.setupUnloadWarning();

        // Expose to global scope for debugging
        window.WPCalxBuilder = {
            builder,
            dragDropManager,
            editorModal,
            previewRenderer,
            configManager
        };

        console.log('WPCalx Builder initialized successfully');
    }

    /**
     * Setup calculator settings toggle
     */
    function setupSettingsToggle() {
        const settingsHeader = document.querySelector('.wpcalx-settings-header');
        if (settingsHeader) {
            settingsHeader.addEventListener('click', function() {
                const content = document.querySelector('.wpcalx-settings-content');
                const toggle = document.querySelector('.wpcalx-settings-toggle');

                if (content) {
                    if (content.style.display === 'none' || content.style.display === '') {
                        content.style.display = 'block';
                        if (toggle) {
                            toggle.classList.remove('dashicons-arrow-down-alt2');
                            toggle.classList.add('dashicons-arrow-up-alt2');
                        }
                    } else {
                        content.style.display = 'none';
                        if (toggle) {
                            toggle.classList.remove('dashicons-arrow-up-alt2');
                            toggle.classList.add('dashicons-arrow-down-alt2');
                        }
                    }
                }
            });
        }
    }

    /**
     * Load existing configuration from page
     */
    function loadExistingConfig(builder, configManager) {
        const calculatorIdInput = document.getElementById('wpcalx-calculator-id');
        const configTextarea = document.getElementById('wpcalx-calculator-config');

        if (calculatorIdInput) {
            const calculatorId = parseInt(calculatorIdInput.value);
            if (calculatorId) {
                configManager.calculatorId = calculatorId;
            }
        }

        if (configTextarea) {
            const configText = configTextarea.value;
            if (configText && configText.trim() && configText !== '{}') {
                try {
                    const components = JSON.parse(configText);
                    if (Array.isArray(components) && components.length > 0) {
                        const config = {
                            name: '',
                            description: '',
                            components: components
                        };

                        // Load configuration into builder
                        builder.loadConfiguration(config);

                        // Update component counter to avoid ID conflicts
                        updateComponentCounter(builder, components);

                        console.log('Loaded existing configuration with', components.length, 'components');
                    }
                } catch (e) {
                    console.error('Failed to parse config:', e);
                }
            }
        }
    }

    /**
     * Update component counter based on existing components
     */
    function updateComponentCounter(builder, components) {
        components.forEach(component => {
            // Extract numeric ID from component.id (e.g., "comp-5" -> 5)
            const match = component.id.match(/comp-(\d+)/);
            if (match) {
                const num = parseInt(match[1]);
                if (num > builder.componentCounter) {
                    builder.componentCounter = num;
                }
            }

            // Recursively check nested components
            if (component.components && Array.isArray(component.components)) {
                updateComponentCounter(builder, component.components);
            }
        });
    }

    /**
     * Setup toolbar button handlers
     */
    function setupToolbar(builder, configManager, previewRenderer) {
        // Save button
        const saveBtn = document.getElementById('wpcalx-save-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', async () => {
                // Get name and description from form
                const nameInput = document.querySelector('input[name="calculator_name"]');
                const descInput = document.querySelector('textarea[name="calculator_description"]');

                const metadata = {
                    name: nameInput?.value || 'Untitled Calculator',
                    description: descInput?.value || ''
                };

                try {
                    saveBtn.disabled = true;
                    saveBtn.textContent = 'Saving...';

                    await configManager.save(metadata);

                    saveBtn.textContent = 'Save Calculator';
                    saveBtn.disabled = false;
                } catch (error) {
                    saveBtn.textContent = 'Save Calculator';
                    saveBtn.disabled = false;
                }
            });
        }

        // Preview button
        const previewBtn = document.getElementById('wpcalx-preview-btn');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => {
                const components = builder.getAllComponents();

                if (components.length === 0) {
                    DOMUtils.showNotification('Add some components first', 'info');
                    return;
                }

                previewRenderer.open(components);
            });
        }

        // Clear button
        const clearBtn = document.getElementById('wpcalx-clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to clear all components?')) {
                    builder.clear();
                    DOMUtils.showNotification('Canvas cleared', 'success');
                }
            });
        }

        // Export JSON button
        const exportBtn = document.getElementById('wpcalx-export-json-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                const json = configManager.exportJSON();

                // Download as file
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'calculator-config.json';
                a.click();
                URL.revokeObjectURL(url);

                DOMUtils.showNotification('Configuration exported', 'success');
            });
        }

        // Import JSON button
        const importBtn = document.getElementById('wpcalx-import-json-btn');
        if (importBtn) {
            importBtn.addEventListener('click', () => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'application/json';

                input.addEventListener('change', (e) => {
                    const file = e.target.files[0];
                    if (!file) return;

                    const reader = new FileReader();
                    reader.onload = (event) => {
                        try {
                            configManager.importJSON(event.target.result);
                        } catch (error) {
                            console.error('Import failed:', error);
                        }
                    };
                    reader.readAsText(file);
                });

                input.click();
            });
        }

        // Toggle drawer button
        const toggleDrawerBtn = document.getElementById('wpcalx-toggle-drawer-btn');
        if (toggleDrawerBtn) {
            toggleDrawerBtn.addEventListener('click', () => {
                const drawer = document.querySelector(builder.drawerSelector);
                if (drawer) {
                    drawer.classList.toggle('wpcalx-drawer-collapsed');
                    const icon = toggleDrawerBtn.querySelector('.dashicons');
                    if (icon) {
                        icon.classList.toggle('dashicons-arrow-left-alt2');
                        icon.classList.toggle('dashicons-arrow-right-alt2');
                    }
                }
            });
        }
    }
})();

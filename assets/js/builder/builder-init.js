/**
 * CalxiForm Builder - Main Entry Point
 *
 * This is the new modular entry point that replaces the monolithic builder.js
 * Import and initialize all modules to create the complete builder application
 */

import { CalxBuilder } from './core/CalxBuilder.js';
import { DragDropManager } from './core/DragDropManager.js';
import { ConfigurationManager } from './core/ConfigurationManager.js';
import { EditorModal } from './editor/EditorModal.js';
import { CalculatorSettingsModal } from './editor/CalculatorSettingsModal.js';
import { SettingsModal } from './editor/SettingsModal.js';
import { PreviewRenderer } from './preview/PreviewRenderer.js';
import { DOMUtils } from './utils/DOMUtils.js';

/**
 * Initialize the CalxiForm Builder application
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
        console.log('Initializing CalxiForm Builder (Modular)...');

        // Create main builder instance
        const builder = new CalxBuilder({
            canvasSelector: '#calxiform-canvas-drop-zone',
            drawerSelector: '#calxiform-drawer'
        });

        // Create and attach managers
        const dragDropManager = new DragDropManager(builder);
        const editorModal = new EditorModal();
        const configManager = new ConfigurationManager(builder);
        const previewRenderer = new PreviewRenderer(configManager);

        // Connect managers to builder
        builder.setDragDropManager(dragDropManager);
        builder.setEditorModal(editorModal);

        // Setup toolbar buttons
        setupToolbar(builder, configManager, previewRenderer);

        // Load existing configuration from page
        loadExistingConfig(builder, configManager);
        configManager.markClean();

        // Setup auto-save (every 2 minutes)
        configManager.setupAutoSave(120000);

        // Setup unload warning
        configManager.setupUnloadWarning();

        // Expose to global scope for debugging
        window.CalxiFormBuilder = {
            builder,
            dragDropManager,
            editorModal,
            previewRenderer,
            configManager
        };

        console.log('CalxiForm Builder initialized successfully');
    }

    /**
     * Load existing configuration from page
     */
    function loadExistingConfig(builder, configManager) {
        const calculatorIdInput = document.getElementById('calxiform-calculator-id');
        const configTextarea = document.getElementById('calxiform-calculator-config');

        console.log('Loading existing config...');
        console.log('Calculator ID input:', calculatorIdInput);
        console.log('Config textarea:', configTextarea);

        if (calculatorIdInput) {
            const calculatorId = parseInt(calculatorIdInput.value);
            if (calculatorId) {
                configManager.calculatorId = calculatorId;
                console.log('Set calculator ID:', calculatorId);
            }
        }

        if (configTextarea) {
            const configText = configTextarea.value;
            console.log('Config text length:', configText ? configText.length : 0);
            console.log('Config text:', configText);

            if (configText && configText.trim() && configText !== '{}') {
                try {
                    const parsed = JSON.parse(configText);
                    console.log('Parsed components:', parsed);

                    // Handle both formats: direct array or object with components property
                    let components;
                    if (Array.isArray(parsed)) {
                        // Direct array format: [...]
                        components = parsed;
                    } else if (parsed.components && Array.isArray(parsed.components)) {
                        // Object format: { components: [...] }
                        components = parsed.components;
                    } else {
                        console.log('Config is not in expected format:', parsed);
                        return;
                    }

                    if (components.length > 0 || parsed.settings) {
                        const config = {
                            name: '',
                            description: '',
                            settings: parsed.settings,
                            components: components
                        };

                        console.log('Loading configuration with', components.length, 'components');
                        // Load configuration into builder
                        builder.loadConfiguration(config);

                        console.log('✓ Loaded existing configuration with', components.length, 'components');
                    } else {
                        console.log('Components array is empty');
                    }
                } catch (e) {
                    console.error('Failed to parse config:', e);
                    console.error('Config text that failed:', configText);
                }
            } else {
                console.log('No valid config text found (empty, whitespace, or "{}")');
            }
        } else {
            console.log('Config textarea not found in DOM');
        }
    }

    /**
     * Setup toolbar button handlers
     */
    function setupToolbar(builder, configManager, previewRenderer) {
        // Save button
        const saveBtn = document.getElementById('calxiform-save-config');
        if (saveBtn) {
            saveBtn.addEventListener('click', async () => {
                const content = saveBtn.innerHTML;
                saveBtn.disabled = true;
                saveBtn.textContent = 'Saving...';

                try {
                    await configManager.save();
                } catch (error) {
                    // save() has already shown the message
                } finally {
                    saveBtn.innerHTML = content;
                    saveBtn.disabled = false;
                }
            });
        }

        // Preview button
        const previewBtn = document.getElementById('calxiform-preview-calc');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => {
                if (configManager.getConfig().components.length === 0) {
                    DOMUtils.showNotification('Add some components first', 'info');
                    return;
                }

                previewRenderer.open();
            });
        }

        // Settings buttons
        const calculatorSettings = new CalculatorSettingsModal(configManager);
        document.getElementById('calxiform-calculator-settings')?.addEventListener('click', () => calculatorSettings.open());

        const settingsModal = new SettingsModal(builder);
        document.getElementById('calxiform-formula-settings')?.addEventListener('click', () => settingsModal.open());

        // Clear button
        const clearBtn = document.getElementById('calxiform-clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to clear all components?')) {
                    builder.clear();
                    DOMUtils.showNotification('Canvas cleared', 'success');
                }
            });
        }

        // View JSON button
        const exportBtn = document.getElementById('calxiform-view-json');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                const json = configManager.exportJSON();
                showJSONModal(json);
            });
        }

        /**
         * Show JSON in modal
         */
        function showJSONModal(json) {
            // Create modal if not exists
            let modal = document.getElementById('calxiform-json-modal');
            if (!modal) {
                const modalHTML = `
                    <div id="calxiform-json-modal" class="calxiform-json-modal" style="display: none;">
                        <div class="calxiform-json-modal-content">
                            <div class="calxiform-json-modal-header">
                                <h3>Configuration JSON</h3>
                                <button class="calxiform-json-modal-close" aria-label="Close">×</button>
                            </div>
                            <div class="calxiform-json-modal-body">
                                <div class="calxiform-json-actions" style="margin-bottom: 15px; display: flex; gap: 10px;">
                                    <button type="button" class="button" id="calxiform-copy-json">
                                        <span class="dashicons dashicons-clipboard"></span> Copy to Clipboard
                                    </button>
                                    <button type="button" class="button" id="calxiform-download-json">
                                        <span class="dashicons dashicons-download"></span> Download JSON
                                    </button>
                                </div>
                                <pre id="calxiform-json-content" style="background: #f5f5f5; padding: 15px; border-radius: 4px; max-height: 500px; overflow: auto; font-size: 12px; line-height: 1.5;"></pre>
                            </div>
                            <div class="calxiform-json-modal-footer">
                                <button type="button" class="button button-secondary calxiform-json-close-btn">Close</button>
                            </div>
                        </div>
                    </div>
                `;
                document.body.insertAdjacentHTML('beforeend', modalHTML);
                modal = document.getElementById('calxiform-json-modal');

                // Attach close handlers (header and footer)
                modal.querySelectorAll('.calxiform-json-modal-close, .calxiform-json-close-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        modal.style.display = 'none';
                        document.body.classList.remove('calxiform-modal-open');
                    });
                });

                // Backdrop click
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        modal.style.display = 'none';
                        document.body.classList.remove('calxiform-modal-open');
                    }
                });

                // Copy button
                document.getElementById('calxiform-copy-json')?.addEventListener('click', () => {
                    const jsonText = document.getElementById('calxiform-json-content').textContent;
                    navigator.clipboard.writeText(jsonText).then(() => {
                        DOMUtils.showNotification('JSON copied to clipboard', 'success');
                    }).catch(() => {
                        DOMUtils.showNotification('Failed to copy JSON', 'error');
                    });
                });

                // Download button
                document.getElementById('calxiform-download-json')?.addEventListener('click', () => {
                    const jsonText = document.getElementById('calxiform-json-content').textContent;
                    const blob = new Blob([jsonText], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'calculator-config.json';
                    a.click();
                    URL.revokeObjectURL(url);
                    DOMUtils.showNotification('JSON downloaded', 'success');
                });
            }

            // Format and display JSON
            const jsonContent = modal.querySelector('#calxiform-json-content');
            if (jsonContent) {
                try {
                    const formatted = JSON.stringify(JSON.parse(json), null, 2);
                    jsonContent.textContent = formatted;
                } catch (e) {
                    jsonContent.textContent = json;
                }
            }

            // Show modal
            modal.style.display = 'block';
            document.body.classList.add('calxiform-modal-open');
        }

        // Toggle drawer button (now inside drawer)
        const drawer = document.getElementById('calxiform-drawer');
        if (drawer) {
            // Add toggle button to drawer header via delegation
            drawer.addEventListener('click', (e) => {
                const toggleBtn = e.target.closest('.calxiform-drawer-toggle');
                if (toggleBtn) {
                    drawer.classList.toggle('calxiform-drawer-collapsed');
                    const icon = toggleBtn.querySelector('.dashicons');
                    if (icon) {
                        if (drawer.classList.contains('calxiform-drawer-collapsed')) {
                            icon.classList.remove('dashicons-arrow-right-alt2');
                            icon.classList.add('dashicons-arrow-left-alt2');
                            toggleBtn.setAttribute('title', 'Expand Components Panel');
                        } else {
                            icon.classList.remove('dashicons-arrow-left-alt2');
                            icon.classList.add('dashicons-arrow-right-alt2');
                            toggleBtn.setAttribute('title', 'Collapse Components Panel');
                        }
                    }
                }
            });
        }

        // Import JSON button
        const importBtn = document.getElementById('calxiform-import-json-btn');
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
    }
})();

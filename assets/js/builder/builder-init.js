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

                    if (components.length > 0) {
                        const config = {
                            name: '',
                            description: '',
                            components: components
                        };

                        console.log('Loading configuration with', components.length, 'components');
                        // Load configuration into builder
                        builder.loadConfiguration(config);

                        // Update component counter to avoid ID conflicts
                        updateComponentCounter(builder, components);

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
        const saveBtn = document.getElementById('wpcalx-save-config');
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
        const previewBtn = document.getElementById('wpcalx-preview-calc');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => {
                const components = builder.getAllComponents();

                if (components.length === 0) {
                    DOMUtils.showNotification('Add some components first', 'info');
                    return;
                }

                // Pass rootComponent which contains the entire tree
                previewRenderer.open(builder.rootComponent);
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

        // View JSON button
        const exportBtn = document.getElementById('wpcalx-view-json');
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
            let modal = document.getElementById('wpcalx-json-modal');
            if (!modal) {
                const modalHTML = `
                    <div id="wpcalx-json-modal" class="wpcalx-json-modal" style="display: none;">
                        <div class="wpcalx-json-modal-content">
                            <div class="wpcalx-json-modal-header">
                                <h3>Configuration JSON</h3>
                                <button class="wpcalx-json-modal-close" aria-label="Close">×</button>
                            </div>
                            <div class="wpcalx-json-modal-body">
                                <div class="wpcalx-json-actions" style="margin-bottom: 15px; display: flex; gap: 10px;">
                                    <button type="button" class="button" id="wpcalx-copy-json">
                                        <span class="dashicons dashicons-clipboard"></span> Copy to Clipboard
                                    </button>
                                    <button type="button" class="button" id="wpcalx-download-json">
                                        <span class="dashicons dashicons-download"></span> Download JSON
                                    </button>
                                </div>
                                <pre id="wpcalx-json-content" style="background: #f5f5f5; padding: 15px; border-radius: 4px; max-height: 500px; overflow: auto; font-size: 12px; line-height: 1.5;"></pre>
                            </div>
                            <div class="wpcalx-json-modal-footer">
                                <button type="button" class="button button-secondary wpcalx-json-close-btn">Close</button>
                            </div>
                        </div>
                    </div>
                `;
                document.body.insertAdjacentHTML('beforeend', modalHTML);
                modal = document.getElementById('wpcalx-json-modal');

                // Attach close handlers (header and footer)
                modal.querySelectorAll('.wpcalx-json-modal-close, .wpcalx-json-close-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        modal.style.display = 'none';
                        document.body.classList.remove('wpcalx-modal-open');
                    });
                });

                // Backdrop click
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        modal.style.display = 'none';
                        document.body.classList.remove('wpcalx-modal-open');
                    }
                });

                // Copy button
                document.getElementById('wpcalx-copy-json')?.addEventListener('click', () => {
                    const jsonText = document.getElementById('wpcalx-json-content').textContent;
                    navigator.clipboard.writeText(jsonText).then(() => {
                        DOMUtils.showNotification('JSON copied to clipboard', 'success');
                    }).catch(() => {
                        DOMUtils.showNotification('Failed to copy JSON', 'error');
                    });
                });

                // Download button
                document.getElementById('wpcalx-download-json')?.addEventListener('click', () => {
                    const jsonText = document.getElementById('wpcalx-json-content').textContent;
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
            const jsonContent = modal.querySelector('#wpcalx-json-content');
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
            document.body.classList.add('wpcalx-modal-open');
        }

        // Toggle drawer button (now inside drawer)
        const drawer = document.getElementById('wpcalx-drawer');
        if (drawer) {
            // Add toggle button to drawer header via delegation
            drawer.addEventListener('click', (e) => {
                const toggleBtn = e.target.closest('.wpcalx-drawer-toggle');
                if (toggleBtn) {
                    drawer.classList.toggle('wpcalx-drawer-collapsed');
                    const icon = toggleBtn.querySelector('.dashicons');
                    if (icon) {
                        if (drawer.classList.contains('wpcalx-drawer-collapsed')) {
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
    }
})();

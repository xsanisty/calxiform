/**
 * CalxBuilder - Main orchestrator for the calculator builder
 */

import { componentRegistry } from './ComponentRegistry.js';
import { DOMUtils } from '../utils/DOMUtils.js';

export class CalxBuilder {
    constructor(options = {}) {
        this.canvasSelector = options.canvasSelector || '#wpcalx-canvas';
        this.drawerSelector = options.drawerSelector || '#wpcalx-drawer';
        this.componentCounter = 0;
        this.components = new Map();
        this.config = {
            name: '',
            description: '',
            components: []
        };

        this.dragDropManager = null;
        this.editorModal = null;

        this.init();
    }

    /**
     * Initialize the builder
     */
    init() {
        this.renderDrawer();
        this.attachEventListeners();
    }

    /**
     * Set drag-drop manager
     */
    setDragDropManager(manager) {
        this.dragDropManager = manager;
    }

    /**
     * Set editor modal
     */
    setEditorModal(modal) {
        this.editorModal = modal;
    }

    /**
     * Render component drawer
     */
    renderDrawer() {
        const drawer = document.querySelector(this.drawerSelector);
        if (!drawer) return;

        drawer.innerHTML = componentRegistry.generateDrawerHTML();

        // Attach tab switching event listeners
        this.attachTabListeners();
    }

    /**
     * Attach tab switching listeners
     */
    attachTabListeners() {
        const drawer = document.querySelector(this.drawerSelector);
        if (!drawer) return;

        const tabButtons = drawer.querySelectorAll('.wpcalx-tab-button');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const tabName = button.dataset.tab;

                // Update active states
                drawer.querySelectorAll('.wpcalx-tab-button').forEach(btn => {
                    btn.classList.remove('active');
                });
                button.classList.add('active');

                drawer.querySelectorAll('.wpcalx-tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                const targetContent = drawer.querySelector(`.wpcalx-tab-content[data-tab-content="${tabName}"]`);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        const canvas = document.querySelector(this.canvasSelector);
        if (!canvas) return;

        // Component edit buttons
        canvas.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.wpcalx-component-edit');
            if (editBtn) {
                e.preventDefault();
                const componentEl = editBtn.closest('.wpcalx-component');
                if (componentEl) {
                    const componentId = componentEl.dataset.componentId;
                    this.editComponent(componentId);
                }
            }

            // Component delete buttons
            const deleteBtn = e.target.closest('.wpcalx-component-delete');
            if (deleteBtn) {
                e.preventDefault();
                const componentEl = deleteBtn.closest('.wpcalx-component');
                if (componentEl) {
                    const componentId = componentEl.dataset.componentId;
                    this.deleteComponent(componentId);
                }
            }
        });
    }

    /**
     * Add component to canvas
     * @param {string} type - Component type
     * @param {Object} config - Component configuration
     * @param {string} targetSelector - Target container selector (optional)
     * @returns {BaseComponent} Created component instance
     */
    addComponent(type, config = {}, targetSelector = null) {
        // Generate ID if not provided
        if (!config.id) {
            config.id = `comp-${++this.componentCounter}`;
        }

        // Create component instance
        const component = componentRegistry.create(type, config);

        // Store component
        this.components.set(component.id, component);

        // Render to canvas
        this.renderComponent(component, targetSelector);

        return component;
    }

    /**
     * Render component to canvas
     * @param {BaseComponent} component - Component to render
     * @param {string} targetSelector - Target container selector (optional)
     */
    renderComponent(component, targetSelector = null) {
        const canvas = document.querySelector(this.canvasSelector);
        if (!canvas) return;

        // Hide empty state when first component is added
        this.updateEmptyState();

        // Determine target container
        let target = targetSelector ? document.querySelector(targetSelector) : canvas;
        if (!target) target = canvas;

        // Create element from HTML
        const html = component.getCanvasComponent();
        const element = DOMUtils.createElement(html);

        // Append to target
        target.appendChild(element);

        // Call lifecycle hook
        if (component.onMount) {
            component.onMount(element);
        }

        // Initialize dropzones if droppable
        if (component.isDroppable() && this.dragDropManager) {
            this.dragDropManager.initializeDropzone(element, component);
        }
    }

    /**
     * Update empty state visibility
     */
    updateEmptyState() {
        const canvas = document.querySelector(this.canvasSelector);
        if (!canvas) return;

        const emptyState = canvas.querySelector('.wpcalx-canvas-empty');
        if (!emptyState) return;

        // Remove empty state when first component is added
        const hasComponents = canvas.querySelectorAll('.wpcalx-component').length > 0;
        if (hasComponents) {
            emptyState.remove();
        }
    }

    /**
     * Edit component
     * @param {string} componentId - Component ID
     */
    editComponent(componentId) {
        const component = this.components.get(componentId);
        if (!component) {
            console.error('Component not found:', componentId);
            return;
        }

        if (this.editorModal) {
            this.editorModal.open(component, (updatedConfig) => {
                this.updateComponent(componentId, updatedConfig);
            });
        }
    }

    /**
     * Update component configuration
     * @param {string} componentId - Component ID
     * @param {Object} newConfig - New configuration
     */
    updateComponent(componentId, newConfig) {
        const component = this.components.get(componentId);
        if (!component) return;

        // Update component config
        component.updateConfig(newConfig);

        // Re-render component
        const element = document.querySelector(`[data-component-id="${componentId}"]`);
        if (element) {
            // Call unmount before removing
            if (component.onUnmount) {
                component.onUnmount(element);
            }

            // Replace with updated version
            const html = component.getCanvasComponent();
            const newElement = DOMUtils.createElement(html);
            element.replaceWith(newElement);

            // Call mount on new element
            if (component.onMount) {
                component.onMount(newElement);
            }

            // Re-initialize dropzones if droppable
            if (component.isDroppable() && this.dragDropManager) {
                this.dragDropManager.initializeDropzone(newElement, component);
            }
        }
    }

    /**
     * Delete component
     * @param {string} componentId - Component ID
     */
    deleteComponent(componentId) {
        if (!confirm('Are you sure you want to delete this component?')) {
            return;
        }

        const component = this.components.get(componentId);
        if (!component) return;

        // Find and remove element
        const element = document.querySelector(`[data-component-id="${componentId}"]`);
        if (element) {
            // Call unmount hook
            if (component.onUnmount) {
                component.onUnmount(element);
            }

            element.remove();
        }

        // Remove from components map
        this.components.delete(componentId);

        // Update empty state (show if no components left)
        this.updateEmptyState();

        DOMUtils.showNotification('Component deleted', 'success');
    }

    /**
     * Get component by ID
     * @param {string} componentId - Component ID
     * @returns {BaseComponent} Component instance
     */
    getComponent(componentId) {
        return this.components.get(componentId);
    }

    /**
     * Get all components
     * @returns {Array<BaseComponent>} Array of all components
     */
    getAllComponents() {
        return Array.from(this.components.values());
    }

    /**
     * Build configuration from current state
     * @returns {Object} Configuration object
     */
    buildConfiguration() {
        const config = {
            name: this.config.name,
            description: this.config.description,
            components: []
        };

        // Get components from canvas in order
        const canvas = document.querySelector(this.canvasSelector);
        if (!canvas) return config;

        const componentElements = canvas.querySelectorAll('.wpcalx-component:not(.wpcalx-component .wpcalx-component)');

        componentElements.forEach(element => {
            const componentId = element.dataset.componentId;
            const component = this.components.get(componentId);

            if (component) {
                const componentData = component.toJSON();

                // Handle nested components (row, section)
                if (component.isDroppable()) {
                    componentData.components = this.getNestedComponents(element);
                }

                config.components.push(componentData);
            }
        });

        return config;
    }

    /**
     * Get nested components from container
     * @param {HTMLElement} containerElement - Container element
     * @returns {Array<Object>} Array of nested component data
     */
    getNestedComponents(containerElement) {
        const nested = [];

        // Handle row components (with columns)
        if (containerElement.classList.contains('wpcalx-row-component')) {
            const columns = containerElement.querySelectorAll('.wpcalx-row-column');
            columns.forEach((column, colIndex) => {
                const components = column.querySelectorAll('.wpcalx-component');
                components.forEach(element => {
                    const componentId = element.dataset.componentId;
                    const component = this.components.get(componentId);
                    if (component) {
                        const data = component.toJSON();
                        data.column = colIndex;
                        nested.push(data);
                    }
                });
            });
        }

        // Handle section components
        else if (containerElement.classList.contains('wpcalx-section-component')) {
            const components = containerElement.querySelectorAll('.wpcalx-section-dropzone > .wpcalx-component');
            components.forEach(element => {
                const componentId = element.dataset.componentId;
                const component = this.components.get(componentId);
                if (component) {
                    nested.push(component.toJSON());
                }
            });
        }

        // Handle fieldset components
        else if (containerElement.classList.contains('wpcalx-fieldset-component')) {
            const components = containerElement.querySelectorAll('.wpcalx-fieldset-dropzone > .wpcalx-component');
            components.forEach(element => {
                const componentId = element.dataset.componentId;
                const component = this.components.get(componentId);
                if (component) {
                    nested.push(component.toJSON());
                }
            });
        }

        return nested;
    }

    /**
     * Load configuration
     * @param {Object} config - Configuration to load
     */
    loadConfiguration(config) {
        // Clear current state
        this.clear();

        // Set config
        this.config.name = config.name || '';
        this.config.description = config.description || '';

        // Load components
        if (config.components && Array.isArray(config.components)) {
            config.components.forEach(componentData => {
                this.loadComponent(componentData);
            });
        }
    }

    /**
     * Load single component
     * @param {Object} componentData - Component data
     * @param {string} targetSelector - Target container selector
     */
    loadComponent(componentData, targetSelector = null) {
        const component = this.addComponent(componentData.type, componentData, targetSelector);

        // Load nested components
        if (component.isDroppable() && componentData.components) {
            const element = document.querySelector(`[data-component-id="${component.id}"]`);

            if (component.type === 'row') {
                // Load into columns
                componentData.components.forEach(nestedData => {
                    const colIndex = nestedData.column || 0;
                    const colSelector = `[data-component-id="${component.id}"] .wpcalx-row-dropzone[data-column="${colIndex}"]`;
                    this.loadComponent(nestedData, colSelector);
                });
            } else if (component.type === 'section') {
                // Load into section
                const sectionSelector = `[data-component-id="${component.id}"] .wpcalx-section-dropzone`;
                componentData.components.forEach(nestedData => {
                    this.loadComponent(nestedData, sectionSelector);
                });
            } else if (component.type === 'fieldset') {
                // Load into fieldset
                const fieldsetSelector = `[data-component-id="${component.id}"] .wpcalx-fieldset-dropzone`;
                componentData.components.forEach(nestedData => {
                    this.loadComponent(nestedData, fieldsetSelector);
                });
            }
        }

        return component;
    }

    /**
     * Clear all components
     */
    clear() {
        const canvas = document.querySelector(this.canvasSelector);
        if (canvas) {
            // Call unmount on all components
            this.components.forEach(component => {
                const element = document.querySelector(`[data-component-id="${component.id}"]`);
                if (element && component.onUnmount) {
                    component.onUnmount(element);
                }
            });

            canvas.innerHTML = '';
        }

        this.components.clear();
        this.componentCounter = 0;
    }

    /**
     * Validate current configuration
     * @returns {Object} Validation result { valid: boolean, errors: Array }
     */
    validate() {
        const errors = [];

        // Validate each component
        this.components.forEach((component, id) => {
            const result = component.validate();
            if (!result.valid) {
                errors.push({
                    componentId: id,
                    componentType: component.type,
                    errors: result.errors
                });
            }
        });

        return {
            valid: errors.length === 0,
            errors
        };
    }
}

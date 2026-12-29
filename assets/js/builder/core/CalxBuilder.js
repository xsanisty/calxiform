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
        this.rootComponent = null; // RootComponent to hold canvas components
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
        // Create root component to represent canvas
        this.rootComponent = componentRegistry.create('root', { id: 'root' });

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
                e.stopPropagation();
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
     * @param {string} source - Source of the drop ('drawer', 'canvas', 'dropzone')
     * @returns {BaseComponent} Created component instance
     */
    addComponent(type, config = {}, targetSelector = null, source = 'drawer') {
        // Generate ID if not provided
        if (!config.id) {
            config.id = `comp-${++this.componentCounter}`;
        }

        // Create component instance
        const component = componentRegistry.create(type, config);

        // Store component
        this.components.set(component.id, component);

        // Render to canvas
        this.renderComponent(component, targetSelector, source, true);

        return component;
    }

    /**
     * Render component to canvas
     * @param {BaseComponent} component - Component to render
     * @param {string} targetSelector - Target container selector (optional)
     * @param {string} source - Source of the drop ('drawer', 'canvas', 'dropzone')
     * @param {boolean} isFirstDrop - Whether this is the first time component is dropped
     */
    renderComponent(component, targetSelector = null, source = 'drawer', isFirstDrop = false) {
        const canvas = document.querySelector(this.canvasSelector);
        if (!canvas) return;

        // Determine target container
        let target = targetSelector ? document.querySelector(targetSelector) : canvas;
        if (!target) target = canvas;

        // Create element from HTML
        const html = component.getCanvasComponent();
        const element = DOMUtils.createElement(html);

        // Make component draggable
        element.setAttribute('draggable', 'true');

        // Append to target
        target.appendChild(element);

        // Store element reference on component
        component.element = element;

        // If adding to main canvas (not a nested container), add to root component
        if (target === canvas && this.rootComponent) {
            this.rootComponent.addChild(component);
        }

        // Call lifecycle hooks
        if (isFirstDrop && component.onFirstDrop) {
            component.onFirstDrop(element, source);
        }

        if (component.onDrop) {
            component.onDrop(element, source, target);
        }

        if (component.onMount) {
            component.onMount(element);
        }

        // Initialize dropzones if droppable
        if (component.isDroppable() && this.dragDropManager) {
            this.dragDropManager.initializeDropzone(element, component);
        }

        // Hide empty state after component is added
        this.updateEmptyState();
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

        // Store old config for lifecycle hook
        const oldConfig = { ...component.config };

        // Update component config
        component.updateConfig(newConfig);

        // Let component update its DOM element
        const element = component.element;
        if (element) {
            // Give component a chance to update itself in place
            const handled = component.onUpdate ? component.onUpdate(element, oldConfig, newConfig) : false;

            // If component didn't handle the update (returned false or no onUpdate), do full rebuild
            if (!handled) {
                // For droppable components, preserve child elements
                let dropzoneChildren = new Map();
                if (component.isDroppable()) {
                    const dropzones = element.querySelectorAll('.wpcalx-row-dropzone, .wpcalx-section-dropzone, .wpcalx-fieldset-dropzone');
                    dropzones.forEach(dropzone => {
                        const columnIndex = dropzone.dataset.column || '0';
                        const children = Array.from(dropzone.children).filter(child =>
                            child.classList.contains('wpcalx-component') ||
                            child.classList.contains('wpcalx-row-child-component')
                        );
                        if (children.length > 0) {
                            dropzoneChildren.set(columnIndex, children);
                        }
                    });
                }

                // Rebuild component element
                const html = component.getCanvasComponent();
                const newElement = DOMUtils.createElement(html);
                newElement.setAttribute('draggable', 'true');
                element.replaceWith(newElement);

                // Update element reference
                component.element = newElement;

                // Restore child elements to dropzones
                if (dropzoneChildren.size > 0) {
                    const newDropzones = newElement.querySelectorAll('.wpcalx-row-dropzone, .wpcalx-section-dropzone, .wpcalx-fieldset-dropzone');
                    newDropzones.forEach(dropzone => {
                        const columnIndex = dropzone.dataset.column || '0';
                        const children = dropzoneChildren.get(columnIndex);
                        if (children) {
                            // Remove placeholder if exists
                            const placeholder = dropzone.querySelector('.wpcalx-dropzone-placeholder');
                            if (placeholder) {
                                placeholder.remove();
                            }
                            // Add children back
                            children.forEach(child => dropzone.appendChild(child));
                        }
                    });
                }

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

        DOMUtils.showNotification('Component updated', 'success');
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
        const element = component.element;
        if (element) {
            // Remove from parent component (rootComponent or another container)
            const canvas = document.querySelector(this.canvasSelector);
            if (element.parentElement === canvas) {
                // Top-level component - remove from root
                this.rootComponent.removeChild(componentId);
            } else {
                // Nested component - find parent and remove
                const parentElement = element.closest('.wpcalx-component');
                if (parentElement) {
                    const parentId = parentElement.dataset.componentId;
                    const parentComponent = this.components.get(parentId);
                    if (parentComponent) {
                        parentComponent.removeChild(componentId);
                    }
                }
            }

            // Call unmount hook
            if (component.onUnmount) {
                component.onUnmount(element);
            }

            element.remove();
        }

        // Clear element reference
        component.element = null;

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
        const componentId = containerElement.dataset.componentId;
        const component = this.components.get(componentId);

        if (!component) return nested;

        // Handle row components (with columns)
        if (component.type === 'row') {
            const allChildren = component.getAllChildren();
            allChildren.forEach(child => {
                const data = child.toJSON();
                // Find which column this child is in
                for (const [slot, children] of Object.entries(component.childrenBySlot)) {
                    if (children.includes(child)) {
                        data.column = parseInt(slot) - 1; // Convert slot (1-indexed) to column index (0-indexed)
                        break;
                    }
                }
                nested.push(data);
            });
        }
        // Handle section and fieldset components
        else if (component.type === 'section' || component.type === 'fieldset') {
            const allChildren = component.getAllChildren();
            allChildren.forEach(child => {
                nested.push(child.toJSON());
            });
        }

        return nested;
    }

    /**
     * Load configuration
     * @param {Object} config - Configuration to load
     */
    loadConfiguration(config) {
        console.log('CalxBuilder.loadConfiguration called with:', config);

        // Clear current state
        this.clear();

        // Set config
        this.config.name = config.name || '';
        this.config.description = config.description || '';

        // Load components
        if (config.components && Array.isArray(config.components)) {
            console.log('Loading', config.components.length, 'components...');
            config.components.forEach((componentData, index) => {
                console.log(`Loading component ${index + 1}:`, componentData);
                this.loadComponent(componentData);
            });
            console.log('✓ All components loaded');
        } else {
            console.warn('No components array found in config');
        }
    }

    /**
     * Load single component
     * @param {Object} componentData - Component data
     * @param {string} targetSelector - Target container selector
     */
    loadComponent(componentData, targetSelector = null) {
        console.log('loadComponent called:', componentData.type, componentData.id, 'target:', targetSelector);

        const component = this.addComponent(componentData.type, componentData, targetSelector);

        // Find parent component and add as child
        if (targetSelector) {
            const targetElement = document.querySelector(targetSelector);
            if (targetElement) {
                const parentElement = targetElement.closest('.wpcalx-component');
                if (parentElement) {
                    const parentId = parentElement.dataset.componentId;
                    const parentComponent = this.components.get(parentId);
                    if (parentComponent) {
                        const slot = targetElement.dataset.slot;
                        parentComponent.addChild(component, slot);
                    }
                }
            }
        }

        // Load nested components
        if (component.isDroppable() && componentData.components) {
            console.log('Loading nested components for', component.type, component.id);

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
                if (component.element && component.onUnmount) {
                    component.onUnmount(component.element);
                }
                component.element = null;
            });

            canvas.innerHTML = '';
        }

        this.components.clear();
        this.componentCounter = 0;

        // Reset root component
        this.rootComponent = componentRegistry.create('root', { id: 'root' });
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

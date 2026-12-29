/**
 * CalxBuilder - Main orchestrator for the calculator builder
 */

import { componentRegistry } from './ComponentRegistry.js';
import { DOMUtils } from '../utils/DOMUtils.js';

/**
 * Settings of the labels, and of the formulas (see SettingsModal)
 */
function createSettings(saved = {}) {
    return {
        labelPosition: saved.labelPosition || 'top',
        variables: saved.variables || [],
        ranges: saved.ranges || [],
        functions: saved.functions || [],
        circular: { mode: 'once', maxIterations: 100, maxChange: 0.001, stopWhen: '', ...saved.circular }
    };
}

export class CalxBuilder {
    constructor(options = {}) {
        this.canvasSelector = options.canvasSelector || '#calxiform-canvas';
        this.drawerSelector = options.drawerSelector || '#calxiform-drawer';
        this.componentCounter = 0;
        this.components = new Map();
        this.rootComponent = null; // RootComponent to hold canvas components
        this.config = {
            name: '',
            description: '',
            components: []
        };

        this.settings = createSettings();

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
        this.addDocumentation(drawer);

        // Attach tab switching event listeners
        this.attachTabListeners();
    }

    /**
     * Add a tab with links to the documentation, see admin/views/calculator-builder.php
     */
    addDocumentation(drawer) {
        const template = document.getElementById('calxiform-documentation');
        if (!template) return;

        drawer.querySelector('.calxiform-component-tabs').insertAdjacentHTML('beforeend', `
            <button type="button" class="calxiform-tab-button" data-tab="help">
                <span class="dashicons dashicons-editor-help"></span> Help
            </button>
        `);

        const content = document.createElement('div');
        content.className = 'calxiform-tab-content';
        content.dataset.tabContent = 'help';
        content.append(template.content.cloneNode(true));
        drawer.querySelector('.calxiform-drawer-body').append(content);
    }

    /**
     * Attach tab switching listeners
     */
    attachTabListeners() {
        const drawer = document.querySelector(this.drawerSelector);
        if (!drawer) return;

        const tabButtons = drawer.querySelectorAll('.calxiform-tab-button');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const tabName = button.dataset.tab;

                // Update active states
                drawer.querySelectorAll('.calxiform-tab-button').forEach(btn => {
                    btn.classList.remove('active');
                });
                button.classList.add('active');

                drawer.querySelectorAll('.calxiform-tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                const targetContent = drawer.querySelector(`.calxiform-tab-content[data-tab-content="${tabName}"]`);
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
            const editBtn = e.target.closest('.calxiform-component-edit');
            if (editBtn) {
                e.preventDefault();
                const componentEl = editBtn.closest('.calxiform-component');
                if (componentEl) {
                    const componentId = componentEl.dataset.componentId;
                    this.editComponent(componentId);
                }
            }

            // Component delete buttons
            const deleteBtn = e.target.closest('.calxiform-component-delete');
            if (deleteBtn) {
                e.preventDefault();
                e.stopPropagation();
                const componentEl = deleteBtn.closest('.calxiform-component');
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

        // Never give a new component the ID of a loaded one
        const number = parseInt(String(config.id).match(/^comp-(\d+)$/)?.[1]) || 0;
        this.componentCounter = Math.max(this.componentCounter, number);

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
        target.querySelector(':scope > .calxiform-dropzone-placeholder')?.remove();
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

        // Hide empty state after component is added
        this.updateEmptyState();
    }

    /**
     * Show the empty state while the canvas has no components
     */
    updateEmptyState() {
        const canvas = document.querySelector(this.canvasSelector);
        if (!canvas) return;

        this.emptyState = this.emptyState || canvas.querySelector('.calxiform-canvas-empty');
        if (!this.emptyState) return;

        if (canvas.querySelector('.calxiform-component')) {
            this.emptyState.remove();
        } else {
            canvas.appendChild(this.emptyState);
        }
    }

    /**
     * Show the placeholder of a dropzone while it has no components
     * @param {HTMLElement} container - A dropzone or the canvas
     */
    updatePlaceholder(container) {
        if (container.matches(this.canvasSelector)) {
            this.updateEmptyState();
            return;
        }

        const placeholder = container.querySelector(':scope > .calxiform-dropzone-placeholder');
        const isEmpty = !container.querySelector(':scope > .calxiform-component');

        if (!isEmpty) {
            placeholder?.remove();
        } else if (!placeholder) {
            container.innerHTML = '<div class="calxiform-dropzone-placeholder">Drop components here</div>';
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
                // Keep the components inside, with the slot they are in
                const children = this.getDropzones(element).flatMap(dropzone =>
                    Array.from(dropzone.querySelectorAll(':scope > .calxiform-component'))
                        .map(child => ({ child, slot: dropzone.dataset.slot }))
                );

                // Rebuild component element
                const html = component.getCanvasComponent();
                const newElement = DOMUtils.createElement(html);
                newElement.setAttribute('draggable', 'true');
                element.replaceWith(newElement);

                // Update element reference
                component.element = newElement;

                // Put them back, those of a removed column go to the last one
                const dropzones = this.getDropzones(newElement);
                children.forEach(({ child, slot }) => {
                    const target = dropzones.find(dropzone => dropzone.dataset.slot === slot)
                        || dropzones[dropzones.length - 1];

                    target.querySelector(':scope > .calxiform-dropzone-placeholder')?.remove();
                    target.appendChild(child);

                    if (target.dataset.slot !== slot) {
                        const childComponent = this.components.get(child.dataset.componentId);
                        component.removeChild(childComponent.id);
                        component.addChild(childComponent, target.dataset.slot);
                    }
                });

                // Call mount on new element
                if (component.onMount) {
                    component.onMount(newElement);
                }
            }
        }

        DOMUtils.showNotification('Component updated', 'success');
    }

    /**
     * Get the dropzones of a component, without those of components inside it
     * @param {HTMLElement} element - Component element
     * @returns {Array<HTMLElement>} Dropzones
     */
    getDropzones(element) {
        return Array.from(element.querySelectorAll('.calxiform-row-dropzone, .calxiform-section-dropzone, .calxiform-fieldset-dropzone'))
            .filter(dropzone => dropzone.closest('.calxiform-component') === element);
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
                const parentElement = element.parentElement.closest('.calxiform-component');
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

            const container = element.parentElement;
            element.remove();
            this.updatePlaceholder(container);
        }

        // Clear element reference
        component.element = null;

        // Remove from components map
        this.components.delete(componentId);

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
            settings: this.settings,
            components: []
        };

        const canvas = document.querySelector(this.canvasSelector);
        if (canvas) {
            config.components = this.readComponents(canvas);
        }

        return config;
    }

    /**
     * Read the components inside an element, in the order they are shown
     * @param {HTMLElement} container - The canvas or a component element
     * @returns {Array<Object>} Component data
     */
    readComponents(container) {
        const parent = container.closest('.calxiform-component');

        return Array.from(container.querySelectorAll('.calxiform-component'))
            // Leave out the components that belong to a component further inside
            .filter(element => element.parentElement.closest('.calxiform-component') === parent)
            .filter(element => this.components.has(element.dataset.componentId))
            .map(element => {
                const component = this.components.get(element.dataset.componentId);
                const data = component.toJSON();

                if (component.isDroppable()) {
                    data.components = this.readComponents(element);
                }

                // Slots are counted from 1, saved columns from 0
                const slot = element.parentElement.dataset.slot;
                if (slot) {
                    data.column = parseInt(slot) - 1;
                } else {
                    delete data.column;
                }

                return data;
            });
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
        this.settings = createSettings(config.settings);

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
                const parentElement = targetElement.closest('.calxiform-component');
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
                    const colSelector = `[data-component-id="${component.id}"] .calxiform-row-dropzone[data-slot="${colIndex + 1}"]`;
                    this.loadComponent(nestedData, colSelector);
                });
            } else if (component.type === 'section') {
                // Load into section
                const sectionSelector = `[data-component-id="${component.id}"] .calxiform-section-dropzone`;
                componentData.components.forEach(nestedData => {
                    this.loadComponent(nestedData, sectionSelector);
                });
            } else if (component.type === 'fieldset') {
                // Load into fieldset
                const fieldsetSelector = `[data-component-id="${component.id}"] .calxiform-fieldset-dropzone`;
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

            // Find the empty state before it is removed
            this.updateEmptyState();
            canvas.innerHTML = '';
            this.updateEmptyState();
        }

        this.components.clear();
        this.componentCounter = 0;
        this.settings = createSettings();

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

        // Names may be used twice by accident, but an address that is taken gives wrong results
        const { variables, ranges } = this.settings;
        const configs = [...this.components].map(([id, { type, config }]) => ({ ...config, id, type }));
        const used = [...configs, ...variables, ...ranges].flatMap(({ name, address }) => [name, address])
            .filter(Boolean).map(text => text.toUpperCase());

        configs.filter(({ address }) => address).forEach(({ id, type, name, address }) => {
            const own = [name, address].filter(text => text?.toUpperCase() === address.toUpperCase()).length;
            if (used.filter(text => text === address.toUpperCase()).length > own) {
                errors.push({ componentId: id, componentType: type, errors: [`The cell address "${address}" is used twice`] });
            }
        });

        return {
            valid: errors.length === 0,
            errors
        };
    }
}

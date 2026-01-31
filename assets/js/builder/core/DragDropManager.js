/**
 * DragDropManager - Handles all drag and drop operations
 */

import { DOMUtils } from '../utils/DOMUtils.js';

export class DragDropManager {
    constructor(builder) {
        this.builder = builder;
        this.draggedElement = null;
        this.draggedComponentId = null;
        this.draggedComponentType = null;
        this.isFromDrawer = false;

        this.init();
    }

    /**
     * Initialize drag and drop
     */
    init() {
        this.initDrawerDrag();
        this.initCanvasDrag();
        this.initMainDropZone();
    }

    /**
     * Initialize drawer item dragging
     */
    initDrawerDrag() {
        const drawer = document.querySelector(this.builder.drawerSelector);
        if (!drawer) return;

        drawer.addEventListener('dragstart', (e) => {
            const drawerItem = e.target.closest('.wpcalx-component-item');
            if (!drawerItem) return;

            this.draggedComponentType = drawerItem.dataset.type;
            this.isFromDrawer = true;

            e.dataTransfer.effectAllowed = 'copy';
            e.dataTransfer.setData('text/plain', this.draggedComponentType);

            drawerItem.classList.add('wpcalx-dragging');
        });

        drawer.addEventListener('dragend', (e) => {
            const drawerItem = e.target.closest('.wpcalx-component-item');
            if (drawerItem) {
                drawerItem.classList.remove('wpcalx-dragging');
            }

            this.resetDragState();
        });
    }

    /**
     * Initialize canvas component dragging
     */
    initCanvasDrag() {
        const canvas = document.querySelector(this.builder.canvasSelector);
        if (!canvas) return;

        canvas.addEventListener('dragstart', (e) => {
            const dragHandle = e.target.closest('.wpcalx-component-drag-handle');
            if (!dragHandle) return;

            const component = dragHandle.closest('.wpcalx-component');
            if (!component) return;

            this.draggedElement = component;
            this.draggedComponentId = component.dataset.componentId;
            this.draggedComponentType = component.dataset.componentType;
            this.isFromDrawer = false;

            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', this.draggedComponentId);

            component.classList.add('wpcalx-dragging');

            // Store parent info for validation
            const parent = component.parentElement;
            if (parent) {
                component.dataset.originalParent = parent.className;
            }
        });

        canvas.addEventListener('dragend', (e) => {
            const component = e.target.closest('.wpcalx-component');
            if (component) {
                component.classList.remove('wpcalx-dragging');
                delete component.dataset.originalParent;
            }

            this.resetDragState();
        });
    }

    /**
     * Initialize main canvas drop zone
     */
    initMainDropZone() {
        const canvas = document.querySelector(this.builder.canvasSelector);
        if (!canvas) return;

        canvas.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = this.isFromDrawer ? 'copy' : 'move';
            canvas.classList.add('drag-over');
        });

        canvas.addEventListener('dragleave', (e) => {
            // Only remove class if leaving the canvas itself
            if (e.target === canvas) {
                canvas.classList.remove('drag-over');
            }
        });

        canvas.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            canvas.classList.remove('drag-over');

            this.handleDrop(canvas);
        });
    }

    /**
     * Initialize dropzone for droppable components (Row, Section)
     * @param {HTMLElement} element - Component element
     * @param {BaseComponent} component - Component instance
     */
    initializeDropzone(element, component) {
        if (!component.isDroppable()) return;

        // Find all dropzones within this component
        const dropzones = element.querySelectorAll('.wpcalx-row-dropzone, .wpcalx-section-dropzone, .wpcalx-fieldset-dropzone');

        dropzones.forEach(dropzone => {
            // Prevent default drag behavior
            dropzone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.stopPropagation();

                // Check if dropzone has at least one component
                const existingComponents = dropzone.querySelectorAll('.wpcalx-component');

                if (component.type === 'row' || component.type === 'section' || component.type === 'fieldset') {
                    // Row, section, and fieldset require at least one component to exist before allowing drops
                    if (existingComponents.length > 0 || this.isFromDrawer) {
                        e.dataTransfer.dropEffect = this.isFromDrawer ? 'copy' : 'move';
                        dropzone.classList.add('wpcalx-dragover');
                    } else {
                        // First component must be from drawer
                        if (this.isFromDrawer) {
                            e.dataTransfer.dropEffect = 'copy';
                            dropzone.classList.add('wpcalx-dragover');
                        } else {
                            e.dataTransfer.dropEffect = 'none';
                        }
                    }
                }
            });

            dropzone.addEventListener('dragleave', (e) => {
                if (e.target === dropzone) {
                    e.stopPropagation();
                    dropzone.classList.remove('wpcalx-dragover');
                }
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();

                dropzone.classList.remove('wpcalx-dragover');

                // Check if drop is allowed
                const existingComponents = dropzone.querySelectorAll('.wpcalx-component');

                if (component.type === 'row' || component.type === 'section' || component.type === 'fieldset') {
                    if (existingComponents.length === 0 && !this.isFromDrawer) {
                        DOMUtils.showNotification('Drop a component from the drawer first', 'error');
                        return;
                    }
                }

                this.handleDrop(dropzone);

                // Call onDrop lifecycle hook
                if (component.onDrop) {
                    const droppedComponent = this.isFromDrawer
                        ? { type: this.draggedComponentType }
                        : this.builder.getComponent(this.draggedComponentId);
                    component.onDrop(droppedComponent, element);
                }
            });
        });
    }

    /**
     * Handle drop event
     * @param {HTMLElement} target - Drop target element
     */
    handleDrop(target) {
        if (this.isFromDrawer) {
            // Create new component from drawer
            this.createComponentAtTarget(this.draggedComponentType, target);
        } else {
            // Move existing component
            this.moveComponent(this.draggedComponentId, target);
        }
    }

    /**
     * Create new component at target
     * @param {string} type - Component type
     * @param {HTMLElement} target - Target element
     */
    createComponentAtTarget(type, target) {
        try {
            const component = this.builder.addComponent(type, {}, null);

            // Get the created element
            const element = document.querySelector(`[data-component-id="${component.id}"]`);
            if (element && element.parentElement) {
                // Move to target
                element.remove();
                target.appendChild(element);

                // Remove placeholder if exists
                const placeholder = target.querySelector('.wpcalx-dropzone-placeholder');
                if (placeholder) {
                    placeholder.remove();
                }

                DOMUtils.showNotification('Component added', 'success');

                // Auto-open editor for new component
                setTimeout(() => {
                    this.builder.editComponent(component.id);
                }, 100);
            }
        } catch (error) {
            console.error('Error creating component:', error);
            DOMUtils.showNotification('Error creating component: ' + error.message, 'error');
        }
    }

    /**
     * Move existing component to target
     * @param {string} componentId - Component ID
     * @param {HTMLElement} target - Target element
     */
    moveComponent(componentId, target) {
        const element = document.querySelector(`[data-component-id="${componentId}"]`);
        if (!element) return;

        // Check if moving to same location
        if (element.parentElement === target) {
            return;
        }

        // Move element
        target.appendChild(element);

        // Remove placeholder if exists
        const placeholder = target.querySelector('.wpcalx-dropzone-placeholder');
        if (placeholder) {
            placeholder.remove();
        }

        // Show placeholder in old parent if empty
        const oldParent = document.querySelector(`[data-original-parent]`);
        if (oldParent && oldParent.children.length === 0) {
            oldParent.innerHTML = '<div class="wpcalx-dropzone-placeholder">Drop components here</div>';
        }

        DOMUtils.showNotification('Component moved', 'success');
    }

    /**
     * Reset drag state
     */
    resetDragState() {
        this.draggedElement = null;
        this.draggedComponentId = null;
        this.draggedComponentType = null;
        this.isFromDrawer = false;

        // Remove all dragover classes
        document.querySelectorAll('.wpcalx-dragover').forEach(el => {
            el.classList.remove('wpcalx-dragover');
        });
    }

    /**
     * Enable drag and drop
     */
    enable() {
        // Re-initialize
        this.init();
    }

    /**
     * Disable drag and drop
     */
    disable() {
        // Remove event listeners would require storing references
        // For now, just reset state
        this.resetDragState();
    }
}

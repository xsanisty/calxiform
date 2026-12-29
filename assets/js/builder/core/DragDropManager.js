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
            e.dataTransfer.setData('componentType', this.draggedComponentType);

            drawerItem.classList.add('dragging');
        });

        drawer.addEventListener('dragend', (e) => {
            const drawerItem = e.target.closest('.wpcalx-component-item');
            if (drawerItem) {
                drawerItem.classList.remove('dragging');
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

        // Use event delegation for drag start
        canvas.addEventListener('dragstart', (e) => {
            const component = e.target.closest('.wpcalx-component[draggable="true"]');
            if (!component) return;

            e.stopPropagation();
            this.draggedElement = component;
            this.draggedComponentId = component.dataset.componentId;
            this.draggedComponentType = component.dataset.componentType;
            this.isFromDrawer = false;

            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('componentId', this.draggedComponentId);

            component.classList.add('dragging');
        });

        canvas.addEventListener('dragend', (e) => {
            const component = e.target.closest('.wpcalx-component');
            if (component) {
                component.classList.remove('dragging');
            }

            // Remove all drag-over classes
            document.querySelectorAll('.wpcalx-component').forEach(el => {
                el.classList.remove('drag-over-top', 'drag-over-bottom');
            });

            this.resetDragState();
        });

        // Dragover for reordering
        canvas.addEventListener('dragover', (e) => {
            const component = e.target.closest('.wpcalx-component');
            if (!component) return;

            e.preventDefault();
            e.stopPropagation();

            const draggingComponent = document.querySelector('.wpcalx-component.dragging');
            // Skip if dragging the same component over itself
            if (draggingComponent === component) return;

            const rect = component.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;

            // Remove all drag-over classes first
            document.querySelectorAll('.wpcalx-component').forEach(el => {
                el.classList.remove('drag-over-top', 'drag-over-bottom');
            });

            // Add appropriate class based on mouse position
            if (e.clientY < midpoint) {
                component.classList.add('drag-over-top');
            } else {
                component.classList.add('drag-over-bottom');
            }
        });

        // Drop for reordering
        canvas.addEventListener('drop', (e) => {
            const component = e.target.closest('.wpcalx-component');
            if (!component) return;

            e.preventDefault();
            e.stopPropagation();

            const draggedId = e.dataTransfer.getData('componentId');
            const componentType = e.dataTransfer.getData('componentType');

            const targetId = component.dataset.componentId;

            const rect = component.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;
            const insertBefore = e.clientY < midpoint;

            // If dragging an existing component
            if (draggedId && draggedId !== targetId) {
                this.reorderComponent(draggedId, targetId, insertBefore);
            }
            // If dragging from drawer
            else if (componentType && !draggedId) {
                this.createComponentAtPosition(componentType, component, insertBefore);
            }

            component.classList.remove('drag-over-top', 'drag-over-bottom');
        });
    }

    /**
     * Create component at specific position relative to target
     * @param {string} componentType - Type of component to create
     * @param {HTMLElement} targetElement - Target component element
     * @param {boolean} insertBefore - Insert before or after target
     */
    createComponentAtPosition(componentType, targetElement, insertBefore) {
        // First, create the component
        const newComponent = this.builder.addComponent(componentType);
        if (!newComponent) return;

        const targetId = targetElement.dataset.componentId;

        // Update the builder's component array to insert at correct position
        const components = Array.from(this.builder.components.values());
        const targetIndex = components.findIndex(c => c.id === targetId);

        if (targetIndex !== -1) {
            // Remove the newly added component from the end
            const newComponentIndex = components.findIndex(c => c.id === newComponent.id);
            if (newComponentIndex !== -1) {
                const [movedComponent] = components.splice(newComponentIndex, 1);

                // Insert at the correct position
                const insertIndex = insertBefore ? targetIndex : targetIndex + 1;
                components.splice(insertIndex, 0, movedComponent);

                // Update the builder's components map
                this.builder.components.clear();
                components.forEach(comp => {
                    this.builder.components.set(comp.id, comp);
                });
            }
        }

        // addComponent() has rendered it at the end of the canvas
        const newElement = newComponent.element;
        if (!newElement) return;

        // Insert at position in DOM
        if (insertBefore) {
            targetElement.parentElement.insertBefore(newElement, targetElement);
        } else {
            targetElement.parentElement.insertBefore(newElement, targetElement.nextSibling);
        }

        DOMUtils.showNotification('Component added', 'success');
    }

    /**
     * Initialize main canvas drop zone
     */
    initMainDropZone() {
        const canvas = document.querySelector(this.builder.canvasSelector);
        if (!canvas) return;

        canvas.addEventListener('dragover', (e) => {
            // Check if we're over a component (handled by component dragover)
            const component = e.target.closest('.wpcalx-component');
            if (component) return;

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
            // Check if we're dropping on a component (handled by component drop)
            const component = e.target.closest('.wpcalx-component');
            if (component) return;

            const componentType = e.dataTransfer.getData('componentType');
            const componentId = e.dataTransfer.getData('componentId');

            e.preventDefault();
            e.stopPropagation();
            canvas.classList.remove('drag-over');

            // If moving existing component from a dropzone to canvas
            if (componentId && this.draggedComponentId) {
                const element = document.querySelector(`[data-component-id="${componentId}"]`);
                if (element) {
                    const oldParent = element.parentElement;
                    const sourceType = oldParent.classList.contains('wpcalx-builder-canvas') ? 'canvas' : 'dropzone';

                    // Move to canvas
                    canvas.appendChild(element);

                    // Add placeholder back to old dropzone if it's now empty
                    if (oldParent && (oldParent.classList.contains('wpcalx-row-dropzone') ||
                                      oldParent.classList.contains('wpcalx-section-dropzone') ||
                                      oldParent.classList.contains('wpcalx-fieldset-dropzone'))) {
                        if (oldParent.children.length === 0) {
                            oldParent.innerHTML = '<div class="wpcalx-dropzone-placeholder">Drop components here</div>';
                        }
                    }

                    // Call onDrop for the moved component
                    const component = this.builder.components.get(componentId);
                    if (component && component.onDrop) {
                        component.onDrop(element, sourceType, canvas);
                    }

                    DOMUtils.showNotification('Component moved to canvas', 'success');
                }
                return;
            }

            // Adding new component from drawer
            if (componentType) {
                this.createComponentAtTarget(componentType, canvas);
            }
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

                e.dataTransfer.dropEffect = this.isFromDrawer ? 'copy' : 'move';
                dropzone.classList.add('wpcalx-dragover');
            });

            dropzone.addEventListener('dragleave', (e) => {
                if (!dropzone.contains(e.relatedTarget)) {
                    e.stopPropagation();
                    dropzone.classList.remove('wpcalx-dragover');
                }
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();

                dropzone.classList.remove('wpcalx-dragover');

                // Handle the drop
                this.handleDropInContainer(dropzone, component);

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
     * Handle drop in container (row/section dropzone)
     * @param {HTMLElement} dropzone - Drop zone element
     * @param {BaseComponent} containerComponent - Container component instance
     */
    handleDropInContainer(dropzone, containerComponent) {
        if (this.isFromDrawer) {
            // Create new component from drawer and add to dropzone
            const component = this.builder.addComponent(this.draggedComponentType, {}, null, 'drawer');

            // Get the created element
            const element = document.querySelector(`[data-component-id="${component.id}"]`);
            if (element) {
                // Move to dropzone
                element.remove();
                dropzone.appendChild(element);

                // Remove placeholder if exists
                const placeholder = dropzone.querySelector('.wpcalx-dropzone-placeholder');
                if (placeholder) {
                    placeholder.remove();
                }

                // Add child to parent component
                const slot = dropzone.dataset.slot;
                containerComponent.addChild(component, slot);

                // Call onDrop for the dropped component
                if (component.onDrop) {
                    component.onDrop(element, 'drawer', dropzone);
                }

                DOMUtils.showNotification('Component added', 'success');
            }
        } else if (this.draggedComponentId) {
            // Move existing component to dropzone
            const element = document.querySelector(`[data-component-id="${this.draggedComponentId}"]`);
            if (element && element.dataset.componentType !== 'row' && element.dataset.componentType !== 'section') {
                // Don't allow dropping row/section into another container
                const oldParent = element.parentElement;
                const sourceType = oldParent.classList.contains('wpcalx-builder-canvas') ? 'canvas' : 'dropzone';

                // Find old parent component and remove child
                const oldParentComponent = this.findParentComponent(element);
                if (oldParentComponent) {
                    oldParentComponent.removeChild(this.draggedComponentId);
                }

                dropzone.appendChild(element);

                // Remove placeholder if exists in new location
                const placeholder = dropzone.querySelector('.wpcalx-dropzone-placeholder');
                if (placeholder) {
                    placeholder.remove();
                }

                // Add placeholder back to old location if it's now empty
                if (oldParent && (oldParent.classList.contains('wpcalx-row-dropzone') ||
                                  oldParent.classList.contains('wpcalx-section-dropzone') ||
                                  oldParent.classList.contains('wpcalx-fieldset-dropzone'))) {
                    if (oldParent.children.length === 0) {
                        oldParent.innerHTML = '<div class="wpcalx-dropzone-placeholder">Drop components here</div>';
                    }
                }

                // Add child to new parent component
                const slot = dropzone.dataset.slot;
                const movedComponent = this.builder.components.get(this.draggedComponentId);
                containerComponent.addChild(movedComponent, slot);

                // Call onDrop for the moved component
                if (movedComponent && movedComponent.onDrop) {
                    movedComponent.onDrop(element, sourceType, dropzone);
                }

                DOMUtils.showNotification('Component moved', 'success');
            }
        }
    }

    /**
     * Create new component at target
     * @param {string} type - Component type
     * @param {HTMLElement} target - Target element
     * @param {string} source - Source of the drop
     */
    createComponentAtTarget(type, target, source = 'drawer') {
        try {
            const component = this.builder.addComponent(type, {}, null, source);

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
     * Find parent component of an element
     * @param {HTMLElement} element - Child element
     * @returns {BaseComponent|null} Parent component or null
     */
    findParentComponent(element) {
        let parent = element.parentElement;
        while (parent) {
            if (parent.classList.contains('wpcalx-component')) {
                const parentId = parent.dataset.componentId;
                return this.builder.components.get(parentId);
            }
            parent = parent.parentElement;
        }
        return null;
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
     * Reorder component in canvas
     * @param {string} draggedId - ID of dragged component
     * @param {string} targetId - ID of target component
     * @param {boolean} insertBefore - Whether to insert before or after target
     */
    reorderComponent(draggedId, targetId, insertBefore) {
        const draggedEl = document.querySelector(`[data-component-id="${draggedId}"]`);
        const targetEl = document.querySelector(`[data-component-id="${targetId}"]`);

        if (!draggedEl || !targetEl || draggedId === targetId) return;

        // Check if both are in the same container (both in main canvas)
        if (draggedEl.parentElement !== targetEl.parentElement) return;

        // Update the builder's component array
        const components = Array.from(this.builder.components.values());
        const draggedIndex = components.findIndex(c => c.id === draggedId);
        const targetIndex = components.findIndex(c => c.id === targetId);

        if (draggedIndex === -1 || targetIndex === -1) return;

        // Remove the dragged component from the array
        const [draggedComponent] = components.splice(draggedIndex, 1);

        // Calculate new index based on drag direction
        let newIndex = targetIndex;
        if (draggedIndex < targetIndex && !insertBefore) {
            newIndex = targetIndex;
        } else if (draggedIndex < targetIndex && insertBefore) {
            newIndex = targetIndex - 1;
        } else if (draggedIndex > targetIndex && insertBefore) {
            newIndex = targetIndex;
        } else if (draggedIndex > targetIndex && !insertBefore) {
            newIndex = targetIndex + 1;
        }

        // Insert at new position
        components.splice(newIndex, 0, draggedComponent);

        // Update the builder's components map
        this.builder.components.clear();
        components.forEach(comp => {
            this.builder.components.set(comp.id, comp);
        });

        // Reorder DOM
        if (insertBefore) {
            targetEl.parentElement.insertBefore(draggedEl, targetEl);
        } else {
            if (targetEl.nextSibling) {
                targetEl.parentElement.insertBefore(draggedEl, targetEl.nextSibling);
            } else {
                targetEl.parentElement.appendChild(draggedEl);
            }
        }

        DOMUtils.showNotification('Component reordered', 'success');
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

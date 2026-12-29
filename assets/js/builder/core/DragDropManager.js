/**
 * DragDropManager - Adds components from the drawer and moves them on the canvas
 *
 * While dragging, a line shows where the component will be dropped.
 */

const DROPZONES = '.calxiform-row-dropzone, .calxiform-section-dropzone, .calxiform-fieldset-dropzone';

export class DragDropManager {
    constructor(builder) {
        this.builder = builder;
        this.canvas = document.querySelector(builder.canvasSelector);

        this.line = document.createElement('div');
        this.line.className = 'calxiform-drop-line';

        this.resetDragState();
        this.initDrawerDrag();
        this.initCanvasDrag();
    }

    /**
     * Drag a new component from the drawer
     */
    initDrawerDrag() {
        const drawer = document.querySelector(this.builder.drawerSelector);
        if (!drawer) return;

        drawer.addEventListener('dragstart', (e) => {
            const item = e.target.closest('.calxiform-component-item');
            if (item) {
                this.startDrag(e, item, 'copy');
                this.draggedType = item.dataset.type;
            }
        });

        drawer.addEventListener('dragend', () => this.resetDragState());
    }

    /**
     * Drag a component on the canvas, and drop both kinds
     */
    initCanvasDrag() {
        if (!this.canvas) return;

        this.canvas.addEventListener('dragstart', (e) => {
            const element = e.target.closest('.calxiform-component');
            if (element) {
                this.startDrag(e, element, 'move');
                this.draggedId = element.dataset.componentId;
            }
        });

        this.canvas.addEventListener('dragend', () => this.resetDragState());

        this.canvas.addEventListener('dragover', (e) => {
            if (!this.draggedElement) return;

            e.preventDefault();
            e.dataTransfer.dropEffect = this.draggedType ? 'copy' : 'move';
            this.showPosition(this.findPosition(e.target, e.clientY));
        });

        this.canvas.addEventListener('dragleave', (e) => {
            if (!this.canvas.contains(e.relatedTarget)) {
                this.showPosition(null);
            }
        });

        this.canvas.addEventListener('drop', (e) => {
            if (!this.draggedElement) return;

            e.preventDefault();
            const { container, before } = this.findPosition(e.target, e.clientY);
            this.showPosition(null);

            if (this.draggedType) {
                this.addComponent(this.draggedType, container, before);
            } else {
                this.moveComponent(this.draggedId, container, before);
            }

            this.resetDragState();
        });
    }

    startDrag(e, element, effect) {
        this.draggedElement = element;
        e.dataTransfer.effectAllowed = effect;

        // Firefox only starts a drag that has data
        e.dataTransfer.setData('text/plain', '');

        // The browser takes the picture that follows the pointer first, without this style
        setTimeout(() => {
            if (this.draggedElement === element) {
                element.classList.add('dragging');
            }
        });
    }

    /**
     * Find where a component would be dropped
     * @param {HTMLElement} target - Element under the pointer
     * @param {number} y - Vertical position of the pointer
     * @returns {Object} Container, and the component it goes before (null for the end)
     */
    findPosition(target, y) {
        let container = target.closest(DROPZONES) || this.canvas;

        // A container can't be dropped into itself
        if (this.draggedElement?.contains(container)) {
            container = this.draggedElement.parentElement;
        }

        const before = this.getComponents(container).find(element => {
            const { top, height } = element.getBoundingClientRect();
            return element !== this.draggedElement && y < top + height / 2;
        });

        return { container, before: before || null };
    }

    /**
     * Component elements directly inside a container
     */
    getComponents(container) {
        return Array.from(container.children).filter(child => child.classList.contains('calxiform-component'));
    }

    /**
     * Show the line and highlight the container
     * @param {Object|null} position - Result of findPosition(), null to hide both
     */
    showPosition(position) {
        this.canvas?.querySelectorAll('.calxiform-drop-target').forEach(el => el.classList.remove('calxiform-drop-target'));
        this.canvas?.classList.remove('calxiform-drop-target');
        this.line.remove();

        if (!position) return;

        const { container, before } = position;
        container.classList.add('calxiform-drop-target');

        const elements = this.getComponents(container);
        const index = before ? elements.indexOf(before) : elements.length;
        const previous = elements[index - 1];

        // No line in an empty container, or where the component already is
        if (!elements.length || previous === this.draggedElement || before?.previousElementSibling === this.draggedElement) {
            return;
        }

        const above = previous?.getBoundingClientRect();
        const below = before?.getBoundingClientRect();
        const y = above && below ? (above.bottom + below.top) / 2 : above ? above.bottom + 5 : below.top - 5;

        const { left, width } = (above || below);
        const canvas = this.canvas.getBoundingClientRect();
        this.line.style.top = `${y - canvas.top - this.canvas.clientTop}px`;
        this.line.style.left = `${left - canvas.left - this.canvas.clientLeft}px`;
        this.line.style.width = `${width}px`;
        this.canvas.appendChild(this.line);
    }

    /**
     * Create a component at a position
     * @param {string} type - Component type
     * @param {HTMLElement} container - The canvas or a dropzone
     * @param {HTMLElement|null} before - Component it goes before, null for the end
     * @returns {BaseComponent} The new component
     */
    addComponent(type, container, before) {
        const component = this.builder.addComponent(type);
        this.moveComponent(component.id, container, before);
        return component;
    }

    /**
     * Move a component to a position
     * @param {string} componentId - Component ID
     * @param {HTMLElement} container - The canvas or a dropzone
     * @param {HTMLElement|null} before - Component it goes before, null for the end
     */
    moveComponent(componentId, container, before) {
        const component = this.builder.getComponent(componentId);
        const element = component.element;
        const from = element.parentElement;

        this.findParentComponent(element).removeChild(componentId);
        container.insertBefore(element, before);
        this.findParentComponent(element).addChild(component, container.dataset.slot || null);

        this.builder.updatePlaceholder(from);
        this.builder.updatePlaceholder(container);

        component.onDrop?.(element, from === this.canvas ? 'canvas' : 'dropzone', container);
    }

    /**
     * Find the component an element is in, the root component for the canvas
     */
    findParentComponent(element) {
        const parent = element.parentElement.closest('.calxiform-component');
        return parent ? this.builder.getComponent(parent.dataset.componentId) : this.builder.rootComponent;
    }

    resetDragState() {
        this.draggedElement?.classList.remove('dragging');
        this.draggedElement = null;

        // Type of a new component, or ID of an existing one
        this.draggedType = null;
        this.draggedId = null;

        this.showPosition(null);
    }
}

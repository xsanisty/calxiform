/**
 * RootComponent - Represents the main canvas/root container
 * Accepts any component type except root itself
 */

import { BaseComponent } from './BaseComponent.js';

export class RootComponent extends BaseComponent {

    getType() {
        return 'root';
    }

    getCategory() {
        return 'internal';
    }

    getSection() {
        return null; // Not shown in drawer
    }

    getDisplayName() {
        return 'Root Canvas';
    }

    getIcon() {
        return null;
    }

    getDescription() {
        return 'Main canvas container';
    }

    /**
     * Root component doesn't render in canvas - it IS the canvas
     */
    getCanvasComponent() {
        return '';
    }

    /**
     * Render root component's entire tree in preview
     * @param {Object} context - Rendering context with renderComponent function
     * @returns {string} HTML for all children
     */
    getPreviewContent(context = {}) {
        const renderComponent = context.renderComponent || ((comp) => comp.getPreviewContent ? comp.getPreviewContent(context) : '');

        // Get only direct children (not nested slotted children)
        // Each component will render its own slotted children
        const children = this.children;

        if (children.length === 0) {
            return `
                <div class="wpcalx-preview-empty" style="padding: 40px; text-align: center; color: #999; font-style: italic;">
                    No components to preview
                </div>
            `;
        }

        // Render all children
        return children.map(child => renderComponent(child)).join('');
    }

    /**
     * Root is always droppable
     */
    isDroppable() {
        return true;
    }

    /**
     * Root component has no editor (not user-editable)
     */
    getEditorFields() {
        return [];
    }

    /**
     * Check if a component type can be dropped into root
     * @param {string} componentType - Type of component to check
     * @returns {boolean} True if allowed
     */
    acceptsChild(componentType) {
        // Accept everything except root itself
        return componentType !== 'root';
    }
}

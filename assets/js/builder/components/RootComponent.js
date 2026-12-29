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

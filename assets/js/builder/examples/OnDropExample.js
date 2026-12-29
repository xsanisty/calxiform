/**
 * Example: Using onDrop and onFirstDrop Lifecycle Hooks
 *
 * This file demonstrates how to use the new lifecycle callbacks:
 * - onFirstDrop: Called once when component is first dropped
 * - onDrop: Called every time component is dropped/moved
 */

import { BaseComponent } from '../components/BaseComponent.js';

/**
 * Example: Chart component that renders only on first drop
 */
class ChartComponentExample extends BaseComponent {
    getType() {
        return 'chart';
    }

    getCategory() {
        return 'display';
    }

    getDisplayName() {
        return 'Chart';
    }

    /**
     * Called ONCE when component is first dropped into canvas
     * Perfect for expensive initialization like rendering charts
     */
    onFirstDrop(element, source) {
        console.log(`Chart component first dropped from ${source}`);

        // Render the chart - this only happens once
        const canvasElement = element.querySelector('.chart-canvas');
        if (canvasElement) {
            this.renderChart(canvasElement);
        }
    }

    /**
     * Called EVERY TIME component is dropped (including moves)
     * Perfect for position tracking, analytics, etc.
     */
    onDrop(element, source, target) {
        console.log(`Chart moved from ${source} to:`, target);

        // Log analytics
        this.trackDrop(source, target);

        // Update position metadata
        this.updatePosition(element, target);
    }

    renderChart(canvas) {
        // Your chart rendering logic here
        console.log('Rendering chart...');
    }

    trackDrop(source, target) {
        // Analytics tracking
        console.log('Tracking drop event');
    }

    updatePosition(element, target) {
        // Update metadata
        console.log('Updating position');
    }
}

/**
 * Example: Row component that initializes dropzones on first drop
 */
class RowComponentExample extends BaseComponent {
    getType() {
        return 'row';
    }

    getCategory() {
        return 'layout';
    }

    getDisplayName() {
        return 'Row';
    }

    isDroppable() {
        return true;
    }

    /**
     * Initialize dropzones when first dropped
     * This ensures dropzones are ready for child components
     */
    onFirstDrop(element, source) {
        console.log(`Row component initialized from ${source}`);

        // Find all column dropzones
        const dropzones = element.querySelectorAll('.calxiform-row-dropzone');
        console.log(`Found ${dropzones.length} dropzones`);

        // Set up any custom dropzone behavior
        dropzones.forEach((dropzone, index) => {
            console.log(`Initializing dropzone ${index + 1}`);
            // Add custom data attributes, event listeners, etc.
        });
    }

    /**
     * Track when row is moved between containers
     */
    onDrop(element, source, target) {
        console.log(`Row moved from ${source}`);

        // Check if moved to different container
        if (source !== 'drawer') {
            console.log('Row was moved between containers');
            // Re-validate children, update references, etc.
        }
    }
}

/**
 * Example: Complex component with conditional initialization
 */
class ComplexComponentExample extends BaseComponent {
    getType() {
        return 'complex';
    }

    getCategory() {
        return 'advanced';
    }

    getDisplayName() {
        return 'Complex Component';
    }

    /**
     * Different initialization based on source
     */
    onFirstDrop(element, source) {
        console.log(`Complex component dropped from ${source}`);

        switch (source) {
            case 'drawer':
                // Fresh from drawer - full initialization
                this.fullInit(element);
                break;

            case 'canvas':
                // Duplicated from canvas - copy settings
                this.copyInit(element);
                break;

            case 'dropzone':
                // Moved from another container - migrate settings
                this.migrateInit(element);
                break;
        }
    }

    /**
     * Track movement patterns
     */
    onDrop(element, source, target) {
        const targetType = target.classList.contains('calxiform-builder-canvas')
            ? 'canvas'
            : 'container';

        console.log(`Moved from ${source} to ${targetType}`);

        // Update component state based on location
        this.updateStateForLocation(targetType);
    }

    fullInit(element) {
        console.log('Performing full initialization');
    }

    copyInit(element) {
        console.log('Copying from existing component');
    }

    migrateInit(element) {
        console.log('Migrating settings from previous location');
    }

    updateStateForLocation(location) {
        console.log(`Updating state for location: ${location}`);
    }
}

/**
 * USAGE EXAMPLES:
 *
 * 1. Chart that only renders once:
 *    - onFirstDrop: Render expensive chart visualization
 *    - onDrop: Track analytics when moved
 *
 * 2. Row that initializes dropzones:
 *    - onFirstDrop: Set up column dropzones, event listeners
 *    - onDrop: Re-validate children when moved
 *
 * 3. Complex component with context-aware init:
 *    - onFirstDrop: Different init based on source (drawer/canvas/dropzone)
 *    - onDrop: Update state when location changes
 *
 * WHEN TO USE:
 *
 * onFirstDrop:
 * - Expensive initialization (charts, maps, etc.)
 * - Setting up dropzones for container components
 * - Loading external resources
 * - One-time event listener setup
 * - Initial data fetching
 *
 * onDrop:
 * - Movement tracking and analytics
 * - Position updates
 * - Re-validation when context changes
 * - Updating parent/child relationships
 * - Triggering animations
 */

export { ChartComponentExample, RowComponentExample, ComplexComponentExample };

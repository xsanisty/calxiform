/**
 * Component Registry
 * Factory pattern for creating and managing components
 */

import { TextComponent, NumberComponent, CurrencyComponent, DateComponent, SliderComponent } from '../components/InputComponents.js';
import { SelectComponent, RadioComponent, CheckboxComponent } from '../components/SelectionComponents.js';
import { ResultComponent, DisplayComponent } from '../components/DisplayComponents.js';
import { HeadingComponent, ParagraphComponent, DividerComponent, RowComponent, SectionComponent, FieldsetComponent } from '../components/LayoutComponents.js';
import { TableComponent, ChartComponent } from '../components/AdvancedComponents.js';

export class ComponentRegistry {
    constructor() {
        this.components = new Map();
        this.registerDefaultComponents();
    }

    /**
     * Register default component types
     */
    registerDefaultComponents() {
        // Input components
        this.register('text', TextComponent);
        this.register('number', NumberComponent);
        this.register('currency', CurrencyComponent);
        this.register('date', DateComponent);
        this.register('slider', SliderComponent);

        // Selection components
        this.register('select', SelectComponent);
        this.register('radio', RadioComponent);
        this.register('checkbox', CheckboxComponent);

        // Display components
        this.register('result', ResultComponent);
        this.register('display', DisplayComponent);

        // Layout components
        this.register('heading', HeadingComponent);
        this.register('paragraph', ParagraphComponent);
        this.register('divider', DividerComponent);
        this.register('row', RowComponent);
        this.register('section', SectionComponent);
        this.register('fieldset', FieldsetComponent);

        // Advanced components
        this.register('table', TableComponent);
        this.register('chart', ChartComponent);
    }

    /**
     * Register a component type
     * @param {string} type - Component type identifier
     * @param {Class} ComponentClass - Component class constructor
     */
    register(type, ComponentClass) {
        this.components.set(type, ComponentClass);
    }

    /**
     * Unregister a component type
     * @param {string} type - Component type identifier
     */
    unregister(type) {
        this.components.delete(type);
    }

    /**
     * Check if component type is registered
     * @param {string} type - Component type identifier
     * @returns {boolean} True if registered
     */
    has(type) {
        return this.components.has(type);
    }

    /**
     * Create component instance from type
     * @param {string} type - Component type
     * @param {Object} config - Component configuration
     * @returns {BaseComponent} Component instance
     */
    create(type, config = {}) {
        const ComponentClass = this.components.get(type);

        if (!ComponentClass) {
            throw new Error(`Component type "${type}" is not registered`);
        }

        return new ComponentClass(config);
    }

    /**
     * Create component from JSON data
     * @param {Object} data - JSON data with type and configuration
     * @returns {BaseComponent} Component instance
     */
    createFromJSON(data) {
        if (!data.type) {
            throw new Error('Component data must have a type');
        }

        return this.create(data.type, data);
    }

    /**
     * Get all registered component types
     * @returns {Array<string>} Array of component type names
     */
    getRegisteredTypes() {
        return Array.from(this.components.keys());
    }

    /**
     * Get components grouped by category
     * @returns {Object} Components grouped by category
     */
    getComponentsByCategory() {
        const categories = {
            input: [],
            display: [],
            layout: [],
            advanced: []
        };

        for (const [type, ComponentClass] of this.components.entries()) {
            // Create temporary instance to get category
            const tempInstance = new ComponentClass({});
            const category = tempInstance.getCategory();

            if (categories[category]) {
                categories[category].push({
                    type,
                    displayName: tempInstance.getDisplayName(),
                    icon: tempInstance.getIcon(),
                    ComponentClass
                });
            }
        }

        return categories;
    }

    /**
     * Generate drawer HTML for all components
     * @returns {string} Complete drawer HTML
     */
    generateDrawerHTML() {
        const categories = this.getComponentsByCategory();

        const categoryTitles = {
            input: 'Inputs',
            display: 'Outputs',
            layout: 'Layout',
            advanced: 'Advanced'
        };

        const categoryIcons = {
            input: 'dashicons-edit',
            display: 'dashicons-chart-bar',
            layout: 'dashicons-layout',
            advanced: 'dashicons-admin-tools'
        };

        let html = `
            <div class="wpcalx-drawer-header">
                <h3>Components</h3>
            </div>
            <div class="wpcalx-drawer-body">
                <div class="wpcalx-component-tabs">
        `;

        // Generate tab buttons
        let isFirst = true;
        for (const [categoryKey, components] of Object.entries(categories)) {
            if (components.length === 0) continue;
            const activeClass = isFirst ? 'active' : '';
            html += `
                <button class="wpcalx-tab-button ${activeClass}" data-tab="${categoryKey}">
                    <span class="dashicons ${categoryIcons[categoryKey]}"></span> ${categoryTitles[categoryKey]}
                </button>
            `;
            isFirst = false;
        }

        html += `
                </div>
        `;

        // Generate tab content
        isFirst = true;
        for (const [categoryKey, components] of Object.entries(categories)) {
            if (components.length === 0) continue;

            const activeClass = isFirst ? 'active' : '';

            // Group components within category
            const grouped = {};
            for (const component of components) {
                const tempInstance = new component.ComponentClass({});
                const group = tempInstance.getGroup();
                if (!grouped[group]) {
                    grouped[group] = [];
                }
                grouped[group].push(tempInstance);
            }

            html += `
                <div class="wpcalx-tab-content ${activeClass}" data-tab-content="${categoryKey}">
            `;

            // Render each group
            for (const [groupName, groupComponents] of Object.entries(grouped)) {
                html += `
                    <div class="wpcalx-component-section">
                `;
                if (groupName !== 'default') {
                    html += `<h4>${groupName}</h4>`;
                }
                html += `<div class="wpcalx-component-list">`;
                for (const component of groupComponents) {
                    html += component.getDrawerItem();
                }
                html += `</div></div>`;
            }

            html += `
                </div>
            `;
            isFirst = false;
        }

        html += `
            </div>
        `;

        return html;
    }

    /**
     * Validate component configuration
     * @param {Object} data - Component data to validate
     * @returns {Object} Validation result { valid: boolean, errors: string[] }
     */
    validate(data) {
        if (!data.type) {
            return { valid: false, errors: ['Component type is required'] };
        }

        if (!this.has(data.type)) {
            return { valid: false, errors: [`Unknown component type: ${data.type}`] };
        }

        try {
            const component = this.createFromJSON(data);
            return component.validate();
        } catch (error) {
            return { valid: false, errors: [error.message] };
        }
    }
}

// Export singleton instance
export const componentRegistry = new ComponentRegistry();

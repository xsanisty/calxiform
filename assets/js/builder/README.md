# CalxiForm Builder - Modular Architecture

## Overview

The CalxiForm builder has been refactored from a monolithic 3700+ line file into a clean, modular architecture using ES6 modules. This improves maintainability, testability, and extensibility.

## Architecture

### Directory Structure

```
/assets/js/builder/
├── builder-init.js          # Main entry point
├── utils/                    # Utility functions
│   ├── CellUtils.js         # Cell reference utilities (A1, B2, etc.)
│   ├── DOMUtils.js          # DOM manipulation helpers
│   └── ValidationUtils.js   # Validation logic
├── components/              # Component classes
│   ├── BaseComponent.js     # Abstract base component
│   ├── InputComponents.js   # Text, Number, Currency, Date, Slider
│   ├── SelectionComponents.js   # Select, Radio, Checkbox
│   ├── DisplayComponents.js     # Result, Display
│   ├── LayoutComponents.js      # Heading, Paragraph, Divider, Row, Section
│   └── AdvancedComponents.js    # Table, Chart
├── core/                    # Core system classes
│   ├── CalxBuilder.js       # Main builder orchestrator
│   ├── ComponentRegistry.js # Component factory
│   ├── DragDropManager.js   # Drag & drop handling
│   └── ConfigurationManager.js  # Save/load logic
├── editor/                  # Editor UI
│   └── EditorModal.js       # Component editing modal
└── preview/                 # Preview system
    └── PreviewRenderer.js   # Preview window
```

## Core Classes

### CalxBuilder

Main orchestrator that coordinates all other systems.

**Responsibilities:**
- Component lifecycle management
- Canvas rendering
- Component CRUD operations
- Configuration building/loading

**Key Methods:**
```javascript
const builder = new CalxBuilder({
    canvasSelector: '#calxiform-canvas',
    drawerSelector: '#calxiform-drawer'
});

builder.addComponent('text', { label: 'Name', name: 'name' });
builder.editComponent(componentId);
builder.deleteComponent(componentId);
builder.buildConfiguration();
builder.loadConfiguration(config);
```

### ComponentRegistry

Factory pattern for creating component instances.

**Responsibilities:**
- Register component types
- Create instances by type
- Generate drawer HTML
- Component validation

**Key Methods:**
```javascript
import { componentRegistry } from './core/ComponentRegistry.js';

// Register custom component
componentRegistry.register('custom', CustomComponent);

// Create instance
const component = componentRegistry.create('text', { label: 'Email' });

// Generate drawer
const drawerHTML = componentRegistry.generateDrawerHTML();
```

### DragDropManager

Handles all HTML5 drag and drop operations.

**Responsibilities:**
- Drawer item dragging (copy)
- Canvas component dragging (move)
- Dropzone initialization
- Drop validation

**Key Features:**
- `effectAllowed='copy'` for drawer items
- `effectAllowed='move'` for canvas components
- Automatic dropzone setup for Row/Section
- Validates drops (e.g., requires existing component in Row/Section)

### ConfigurationManager

Manages saving, loading, and serialization.

**Responsibilities:**
- Save to WordPress database
- Load from database
- Export/import JSON
- Change tracking
- Auto-save

**Key Methods:**
```javascript
// Save
await configManager.save({
    name: 'My Calculator',
    description: 'Description here'
});

// Load
await configManager.load(calculatorId);

// Export
const json = configManager.exportJSON();

// Import
configManager.importJSON(jsonString);

// Auto-save
configManager.setupAutoSave(120000); // 2 minutes
```

### Settings dialogs

`CalculatorSettingsModal` has the name, shortcode, description and label position, `SettingsModal` the formula settings. Both extend `SettingsDialog`. These settings are saved next to the components:

```javascript
{
    settings: {
        labelPosition: 'top',                                    // 'left', 'right', 'floating' or 'hidden'
        variables: [{ name: 'tax', value: '0.1' }],              // or value: '=price * 2'
        ranges: [{ name: 'costs', range: 'T1_B1:T1_B4' }],       // or range: 'housing, food'
        functions: [{ name: 'DISCOUNT', params: 'price, percent', body: 'price * (1 - percent)' }],
        circular: {
            mode: 'once',                                        // 'settle' or 'until'
            maxIterations: 100,
            maxChange: 0.001,                                    // for 'settle'
            stopWhen: ''                                         // for 'until', as 'balance >= 5000'
        }
    },
    components: []
}
```

Functions are JavaScript, so only users with the `unfiltered_html` capability can change them.

Fields and results can have a `labelPosition` of their own.

Fields, results, displays and table cells can have `conditions`: `[{ operator: '<', value: '0', preset: 'bad' }]`. The first one that is met is used. The operators and presets are in `utils/ListField.js`, the styles of the presets in `assets/css/frontend.css`.

### EditorModal

Component editing modal with dynamic form generation.

**Responsibilities:**
- Render field groups from component definitions
- Handle options lists (for select/radio/checkbox)
- Handle data series (for charts)
- Form validation
- Save callback

**Field Types:**
- `text`, `number`, `date`, `textarea`
- `select`, `checkbox`
- `options-list` (for select/radio/checkbox options)
- `data-series` (for chart data)
- `button` (custom actions)

### PreviewRenderer

Shows the calculator in a frame, made by WordPress with the renderer, script and styles of the site.

**Responsibilities:**
- Send the components to WordPress, saved or not
- Open and close the window

## Component System

### BaseComponent (Abstract)

All components extend from `BaseComponent`.

**Lifecycle Methods:**
```javascript
class MyComponent extends BaseComponent {
    // Called when component mounted to canvas
    onMount(element) {
        // Initialize event listeners, dropzones, etc.
    }

    // Called when item dropped (for droppable components)
    onDrop(droppedComponent, element) {
        // Handle drop event
    }

    // Called before component removed
    onUnmount(element) {
        // Cleanup listeners, etc.
    }
}
```

**Required Methods:**
- `getType()` - Component type identifier
- `getCategory()` - Category (input, display, layout, advanced)
- `getDisplayName()` - Display name for drawer
- `getIcon()` - Dashicons class
- `getCanvasComponent()` - Canvas HTML
- `getEditorFields()` - Editor field groups

The HTML of the site and the preview comes from `includes/class-calxiform-form-renderer.php`: add a `render_<type>()` method there.

**Optional Methods:**
- `isDroppable()` - Returns true for containers (Row, Section)
- `validate()` - Custom validation logic

### Component Types (17 Total)

**Input Components (5):**
- TextComponent
- NumberComponent (with min/max/step)
- CurrencyComponent (with symbol position)
- DateComponent (with min/max dates)
- SliderComponent (with value display)

**Selection Components (3):**
- SelectComponent (dropdown)
- RadioComponent (radio buttons)
- CheckboxComponent (single or group)

**Display Components (2):**
- ResultComponent (labeled result)
- DisplayComponent (inline display)

**Layout Components (5):**
- HeadingComponent (h1-h6)
- ParagraphComponent
- DividerComponent
- RowComponent (droppable, multi-column)
- SectionComponent (droppable, collapsible)

**Advanced Components (2):**
- TableComponent (with cell editing)
- ChartComponent (Chart.js integration)

### Creating Custom Components

```javascript
import { BaseComponent } from './components/BaseComponent.js';
import { componentRegistry } from './core/ComponentRegistry.js';

class CustomComponent extends BaseComponent {
    getType() {
        return 'custom';
    }

    getCategory() {
        return 'input';
    }

    getDisplayName() {
        return 'Custom Field';
    }

    getIcon() {
        return 'dashicons-star-filled';
    }

    getCanvasComponent() {
        return `<div class="calxiform-component" data-component-id="${this.id}">...</div>`;
    }

    getEditorFields() {
        return [
            {
                title: 'Settings',
                fields: [
                    { type: 'text', name: 'label', label: 'Label', value: this.config.label }
                ]
            }
        ];
    }
}

// Register
componentRegistry.register('custom', CustomComponent);
```

## Droppable Containers

Row and Section components implement dropzone functionality:

```javascript
class RowComponent extends BaseComponent {
    isDroppable() {
        return true;
    }

    onMount(element) {
        // Initialize dropzones for each column
        const dropzones = element.querySelectorAll('.calxiform-row-dropzone');

        dropzones.forEach(dropzone => {
            dropzone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });
            // ... more event listeners
        });
    }
}
```

The `DragDropManager` automatically calls `onMount()` when droppable components are added to the canvas.

## Utility Functions

### CellUtils

```javascript
import { CellUtils } from './utils/CellUtils.js';

CellUtils.getCellRef('A1', 2, 1);  // Returns 'C2'
CellUtils.columnToIndex('C');       // Returns 2
CellUtils.indexToColumn(2);         // Returns 'C'
CellUtils.isValidCellRef('A1');     // Returns true
CellUtils.parseCellRef('B5');       // Returns { col: 'B', row: 5 }
```

### DOMUtils

```javascript
import { DOMUtils } from './utils/DOMUtils.js';

DOMUtils.escapeHtml(text);
DOMUtils.createElement(htmlString);
DOMUtils.buildStyle({ bgColor: '#fff', textColor: '#000' });
DOMUtils.showNotification('Saved!', 'success');
DOMUtils.generateId();  // Unique component ID
```

### ValidationUtils

```javascript
import { ValidationUtils } from './utils/ValidationUtils.js';

ValidationUtils.validateComponent(component);
ValidationUtils.validateFormula(formula);
ValidationUtils.validateFieldName(name);
```

## Usage Example

```javascript
// Main initialization is automatic via builder-init.js
// Access builder from global scope for debugging:

const { builder, configManager } = window.CalxiFormBuilder;

// Add components programmatically
builder.addComponent('text', {
    label: 'Name',
    name: 'name',
    required: true
});

builder.addComponent('result', {
    label: 'Result',
    formula: 'price * quantity'
});

// Save
// The name, shortcode and description come from the settings on the page
await configManager.save();

// Load
await configManager.load(123);

// Preview
const { previewRenderer } = window.CalxiFormBuilder;
previewRenderer.open(builder.buildConfiguration().components);
```

## Migration from Old builder.js

The old monolithic `builder.js` (3700+ lines) has been replaced with this modular system. Key changes:

1. **Initialization**: Now uses `builder-init.js` as entry point
2. **Components**: Each component is a class with self-describing methods
3. **Drag & Drop**: Isolated in `DragDropManager`
4. **Modals**: Separate classes for editor and preview
5. **Configuration**: Dedicated `ConfigurationManager` class

## Benefits

✅ **Maintainable**: Clear separation of concerns, ~200-400 lines per file
✅ **Testable**: Each module can be tested independently
✅ **Extensible**: Easy to add new components without touching core
✅ **Readable**: Well-documented with clear responsibilities
✅ **Reusable**: Components and utilities can be imported where needed
✅ **Type-Safe Ready**: Structure supports TypeScript migration

## Next Steps

1. **Testing**: Create unit tests for each module
2. **Documentation**: Add JSDoc comments for better IDE support
3. **TypeScript**: Consider migrating to TypeScript for type safety
4. **Optimization**: Bundle with webpack/rollup for production
5. **More Components**: Add email, phone, file upload components

## Debugging

Access builder instance in console:

```javascript
// Get builder instance
const builder = window.CalxiFormBuilder.builder;

// Inspect components
builder.getAllComponents();
builder.getComponent('comp-1');

// Check configuration
builder.buildConfiguration();

// Test validation
builder.validate();
```

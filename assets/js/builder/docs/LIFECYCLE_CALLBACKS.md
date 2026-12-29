# Component Lifecycle Callbacks

## Overview

The CalxJS builder now supports **drop lifecycle callbacks** that trigger when components are added or moved in the canvas. This enables complex components to initialize properly when first placed and respond to movement between containers.

## New Lifecycle Hooks

### `onFirstDrop(element, source)`

Called **once** when a component is first dropped into the canvas.

**Parameters:**
- `element` (HTMLElement) - The component's DOM element
- `source` (string) - Where component was dropped from: `'drawer'`, `'canvas'`, or `'dropzone'`

**Use Cases:**
- Rendering expensive visualizations (charts, maps)
- Initializing dropzones for container components
- Loading external resources
- Setting up event listeners
- Initial data fetching

**Example:**
```javascript
onFirstDrop(element, source) {
    console.log(`Component first dropped from ${source}`);

    // Render chart only once
    const canvas = element.querySelector('.chart-canvas');
    if (canvas) {
        this.renderChart(canvas);
    }

    // Initialize dropzones for container components
    if (this.isDroppable()) {
        this.initializeDropzones(element);
    }
}
```

### `onDrop(element, source, target)`

Called **every time** a component is dropped, including when moved between containers.

**Parameters:**
- `element` (HTMLElement) - The component's DOM element
- `source` (string) - Where component came from: `'drawer'`, `'canvas'`, or `'dropzone'`
- `target` (HTMLElement) - Where component was dropped (canvas or dropzone element)

**Use Cases:**
- Movement tracking and analytics
- Position updates
- Re-validation when context changes
- Updating parent/child relationships
- Triggering animations

**Example:**
```javascript
onDrop(element, source, target) {
    console.log(`Moved from ${source}`, target);

    // Track analytics
    this.trackMovement(source, target);

    // Update position metadata
    if (target.classList.contains('calxiform-row-dropzone')) {
        this.updateColumnPosition(target.dataset.column);
    }
}
```

### Existing: `onMount(element)`

Called when component is rendered to DOM (existing hook, still works).

**When to use onMount vs onFirstDrop:**
- `onMount`: DOM manipulation, reading element properties, general setup
- `onFirstDrop`: Expensive one-time initialization that should only happen on first drop

## Implementation

### 1. In Your Component Class

```javascript
import { BaseComponent } from '../components/BaseComponent.js';

export class MyComplexComponent extends BaseComponent {
    getType() { return 'my-complex'; }
    getCategory() { return 'advanced'; }
    getDisplayName() { return 'Complex Component'; }

    // Called once when first dropped
    onFirstDrop(element, source) {
        console.log('Initializing...');
        this.performExpensiveSetup(element);
    }

    // Called every time dropped/moved
    onDrop(element, source, target) {
        console.log('Moved from', source);
        this.updatePosition(target);
    }

    // Called when rendered (existing)
    onMount(element) {
        console.log('Mounted to DOM');
        this.attachEventListeners(element);
    }
}
```

### 2. Source Parameter Values

The `source` parameter tells you where the component came from:

| Value | Meaning |
|-------|---------|
| `'drawer'` | Component dragged from component drawer (new component) |
| `'canvas'` | Component moved from main canvas |
| `'dropzone'` | Component moved from a container dropzone (row, section, etc.) |

### 3. Detecting Target Type

```javascript
onDrop(element, source, target) {
    // Check if dropped in main canvas
    if (target.classList.contains('calxiform-builder-canvas')) {
        console.log('Dropped in main canvas');
    }

    // Check if dropped in row column
    if (target.classList.contains('calxiform-row-dropzone')) {
        const column = target.dataset.column;
        console.log(`Dropped in row column ${column}`);
    }

    // Check if dropped in section
    if (target.classList.contains('calxiform-section-dropzone')) {
        console.log('Dropped in section');
    }
}
```

## Use Case Examples

### Example 1: Chart Component

Only render expensive chart visualization once:

```javascript
export class ChartComponent extends BaseComponent {
    onFirstDrop(element, source) {
        // Render chart only once when first dropped
        const canvas = element.querySelector('.chart-canvas');
        if (canvas) {
            this.renderChart(canvas, this.config);
        }
    }

    onDrop(element, source, target) {
        // Track when chart is moved
        this.logAnalytics('chart_moved', { source, target });
    }
}
```

### Example 2: Row Component with Dropzones

Initialize dropzones when row is first added:

```javascript
export class RowComponent extends BaseComponent {
    isDroppable() { return true; }

    onFirstDrop(element, source) {
        // Find and configure dropzones
        const dropzones = element.querySelectorAll('.calxiform-row-dropzone');

        dropzones.forEach((zone, index) => {
            zone.dataset.column = index;
            zone.dataset.rowId = this.id;
            console.log(`Initialized column ${index + 1}`);
        });
    }

    onDrop(element, source, target) {
        // Re-validate children when row is moved
        if (source !== 'drawer') {
            this.validateChildren(element);
        }
    }
}
```

### Example 3: Context-Aware Initialization

Different initialization based on where component came from:

```javascript
export class SmartComponent extends BaseComponent {
    onFirstDrop(element, source) {
        switch (source) {
            case 'drawer':
                // New component - default settings
                this.initWithDefaults(element);
                break;

            case 'canvas':
                // Duplicated - copy existing settings
                this.initFromCopy(element);
                break;

            case 'dropzone':
                // Moved from container - migrate settings
                this.initFromMigration(element);
                break;
        }
    }
}
```

### Example 4: Auto-Resizing Component

Adjust size based on container:

```javascript
export class ResponsiveComponent extends BaseComponent {
    onDrop(element, source, target) {
        // Adjust width based on container
        if (target.classList.contains('calxiform-row-dropzone')) {
            const columnCount = target.parentElement.querySelectorAll('.calxiform-row-dropzone').length;
            this.setWidth(element, `${100 / columnCount}%`);
        } else {
            this.setWidth(element, '100%');
        }
    }
}
```

## Event Flow

When a component is dropped, callbacks are triggered in this order:

### For New Component from Drawer
1. `onFirstDrop(element, 'drawer')` ← **Only once**
2. `onDrop(element, 'drawer', target)`
3. `onMount(element)`
4. `initializeDropzone()` (if `isDroppable()` returns true)

### For Moving Existing Component
1. `onDrop(element, source, target)` ← **Every move**
2. (onMount not called again)
3. (initializeDropzone not called again)

## Best Practices

### ✅ DO:
- Use `onFirstDrop` for expensive one-time initialization
- Use `onDrop` for tracking and position updates
- Check `source` parameter to handle different scenarios
- Use `onMount` for DOM manipulation and event listeners

### ❌ DON'T:
- Don't render expensive visualizations in `onMount` (use `onFirstDrop`)
- Don't assume component is always from drawer (check `source`)
- Don't perform heavy operations in `onDrop` (called frequently)

## Migration Guide

If you have existing components using only `onMount`:

**Before:**
```javascript
onMount(element) {
    // Everything happens here
    this.renderChart(element);
    this.initDropzones(element);
    this.attachListeners(element);
}
```

**After:**
```javascript
onFirstDrop(element, source) {
    // One-time expensive initialization
    this.renderChart(element);
    this.initDropzones(element);
}

onDrop(element, source, target) {
    // Track movement
    this.updateAnalytics(source, target);
}

onMount(element) {
    // Light DOM manipulation and event listeners
    this.attachListeners(element);
}
```

## See Also

- [OnDropExample.js](./examples/OnDropExample.js) - Complete examples with code
- [BaseComponent.js](./components/BaseComponent.js) - Base class implementation
- [CalxBuilder.js](./core/CalxBuilder.js) - Builder implementation
- [DragDropManager.js](./core/DragDropManager.js) - Drag & drop handling

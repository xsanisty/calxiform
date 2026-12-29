# Builder Tests

Comprehensive test suite for the CalxiForm Builder modular JavaScript.

## Running Tests

```bash
cd assets/js/builder
npm install

# Run integration tests (recommended)
npm test

# Run unit tests (requires more setup)
npm run test:unit
```

## Test Coverage

### Integration Tests ✅
- **integration-test.mjs** - End-to-end validation:
  - File syntax and structure
  - Component lifecycle hooks (onMount, onDrop, onUnmount, onEditorOpen)
  - Editor modal field layout (grid, full-width, half-width, conditional)
  - Drag & drop functionality (drawer, canvas, reordering)
  - Empty state management
  - Row layout presets (11 presets)
  - CSS integration

### Core Tests
- **CalxBuilder.test.js** - Main builder orchestration and empty state
- **ComponentRegistry.test.js** - Component registration, creation, and organization
- **BaseComponent.test.js** - Base component functionality and lifecycle hooks
- **DragDropManager.test.js** - Drag and drop operations
- **EditorModal.test.js** - Editor modal with field layout and callbacks

### Component Tests
- **Components.test.js** - All 18 component implementations:
  - Input Components (Text, Number, Currency, Date, Slider)
  - Selection Components (Select, Radio, Checkbox)
  - Display Components (Result, Display)
  - Layout Components (Heading, Paragraph, Divider, Row, Section, Fieldset)
  - Advanced Components (Table, Chart)

### Utility Tests
- **Utils.test.js** - DOMUtils, ValidationUtils, CellUtils

## Test Commands

```bash
# Run integration tests (fast, no mocking required)
npm test

# Run unit tests (requires complex mocking)
npm run test:unit

# Watch mode (re-run on file changes)
npm run test:watch

# Coverage report
npm run test:coverage
```

## Test Results (Latest Run)

```
✅ All core files exist
✅ All files have valid ES6 syntax
✅ BaseComponent has required methods
✅ EditorModal has field layout support
✅ DragDropManager has drag and drop handlers
✅ CalxBuilder has empty state management
✅ RowComponent has layout presets
✅ All layout components are droppable
✅ Builder CSS has grid layout styles

📊 9/9 tests passed (100%)
```

## Test Structure

Tests follow the Arrange-Act-Assert pattern and are organized by module:
- Component creation and configuration
- HTML generation (drawer, canvas, preview)
- Grouping and categorization
- Validation
- Lifecycle hooks

## Mock Environment

Tests run in jsdom with mocked:
- DOM API
- jQuery
- WordPress Dashicons

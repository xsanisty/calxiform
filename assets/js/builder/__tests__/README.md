# Builder Tests

Comprehensive test suite for the WPCalx Builder modular JavaScript.

## Running Tests

```bash
cd assets/js/builder
npm install
npm test
```

## Test Coverage

### Core Tests
- **ComponentRegistry.test.js** - Component registration, creation, and organization
- **BaseComponent.test.js** - Base component functionality and lifecycle hooks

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
# Run all tests
npm test

# Watch mode (re-run on file changes)
npm run test:watch

# Coverage report
npm run test:coverage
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

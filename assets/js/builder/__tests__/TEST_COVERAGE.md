# CalxiForm Builder Test Coverage

## Test Suite Overview

**Total Tests: 101** (All Passing ✅)

The test suite provides comprehensive coverage across five test categories using **jsdom** for proper DOM simulation:

### 1. Integration Tests (13 tests)
**File:** `integration-test.mjs`
**Command:** `npm run test:integration`

Tests file structure, syntax validation, and basic architecture:
- ✅ File existence and ES6 syntax validation
- ✅ BaseComponent core methods
- ✅ EditorModal field layout support
- ✅ DragDropManager functionality
- ✅ CalxBuilder empty state management
- ✅ RowComponent layout presets
- ✅ Droppable components
- ✅ CSS integration

### 2. Component Structure Tests (22 tests)
**File:** `all-components-test.mjs`
**Command:** `npm run test:components`

Validates all 18 components via static code analysis:
- ✅ Input Components (5): Text, Number, Currency, Date, Slider
- ✅ Selection Components (3): Select, Radio, Checkbox
- ✅ Display Components (2): Result, Display
- ✅ Layout Components (6): Heading, Paragraph, Divider, Row, Section, Fieldset
- ✅ Advanced Components (2): Table, Chart
- ✅ Category verification
- ✅ BaseComponent extension
- ✅ Dropzone validation

### 3. Component Behavior Tests (34 tests)
**File:** `components-behavior.test.mjs`
**Command:** `npm run test:behavior`

**Actually imports and executes component code** with DOM mocks:
- ✅ Component instantiation
- ✅ Type and category verification
- ✅ Drawer HTML generation
- ✅ Canvas HTML generation (with DOM mock)
- ✅ Editor field structures
- ✅ Lifecycle hooks (onMount, onDrop, onUnmount, onEditorOpen)
- ✅ Row layout presets with conditional fields
- ✅ Section collapsible functionality
- ✅ Droppable component verification
- ✅ Component serialization (toJSON)
- ✅ Component validation

### 4. Registry Integration Tests (13 tests)
**File:** `registry-integration.test.mjs`
**Command:** `npm run test:registry`

**Tests the actual production initialization flow:**
- ✅ ComponentRegistry instantiation
- ✅ All 18 components registered
- ✅ Component creation through registry
- ✅ **getComponentsByCategory() (exact production flow)**
- ✅ **All components have getDisplayName() implementation**
- ✅ Component metadata (type, displayName, icon, ComponentClass)
- ✅ **generateDrawerHTML() (full production flow)**
- ✅ Drawer HTML contains all component types
- ✅ Category organization in drawer
- ✅ Component serialization through registry
- ✅ Component deserialization from JSON

### 5. EditorModal Tests (19 tests)
**File:** `editor-modal.test.mjs`
**Command:** `npm run test:editor`

**Tests field rendering and modal functionality:**
- ✅ Text input field rendering
- ✅ Number input field rendering
- ✅ Textarea field rendering (with rows attribute)
- ✅ Select dropdown rendering (with options and selected state)
- ✅ Checkbox rendering (checked state)
- ✅ Button rendering (with data-action attribute)
- ✅ Date input field rendering
- ✅ **Full width field layout (width: 'full')**
- ✅ Half width field layout (default)
- ✅ Checkbox with full width support
- ✅ **Conditional field visibility (data-conditional attributes)**
- ✅ Help text rendering
- ✅ Fields without help text
- ✅ Options list field rendering
- ✅ Data series field rendering
- ✅ Layout options for 2 columns
- ✅ Layout options for 3 columns
- ✅ Custom widths option always available
- ✅ HTML escaping for user input (XSS prevention)

## Bugs Fixed

### 1. SectionComponent getDisplayName Error

**Error:**
```
Uncaught Error: getDisplayName() must be implemented by subclass
    at SectionComponent.getDisplayName
    at ComponentRegistry.getComponentsByCategory
```

**Root Cause:** SectionComponent had `getLabel()` instead of `getDisplayName()`
**Fix:** Changed method name in [LayoutComponents.js](../components/LayoutComponents.js#L578)
**Test Coverage:** Registry integration tests verify all components have getDisplayName()

### 2. EditorModal widthClass Undefined

**Error:**
```
Uncaught ReferenceError: widthClass is not defined
    at renderField (EditorModal.js:352)
```

**Root Cause:** `widthClass` variable used but never defined
**Fix:** Added `const widthClass = width === 'full' ? ' calxiform-field-full' : '';` in [EditorModal.js](../editor/EditorModal.js#L267)
**Test Coverage:** EditorModal tests verify field width rendering (full/half)

## Running Tests

```bash
# Run all tests (101 tests)
npm test

# Run individual test suites
npm run test:integration   # 13 tests - File structure & syntax
npm run test:components    # 22 tests - Component structure validation
npm run test:behavior      # 34 tests - Actual code execution
npm run test:registry      # 13 tests - Production initialization flow
npm run test:editor        # 19 tests - Field rendering & modal
```

## Testing Infrastructure

### jsdom for DOM Simulation

All behavior tests use **jsdom** instead of manual DOM mocking:

```javascript
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
global.document = dom.window.document;
global.window = dom.window;
```

**Benefits:**
- ✅ Real DOM APIs (createElement, querySelector, etc.)
- ✅ Proper event handling and HTML parsing
- ✅ Accurate rendering and CSS class manipulation
- ✅ Easier to maintain than manual mocks

## Test Philosophy

### 1. **Static Analysis** (integration-test.mjs, all-components-test.mjs)
- Fast execution
- Catches structural issues
- Validates file organization
- No runtime execution required

### 2. **Behavior Testing** (components-behavior.test.mjs, editor-modal.test.mjs)
- Actually imports and runs code
- Uses **jsdom** for proper DOM simulation
- Tests method return values and HTML generation
- Validates lifecycle hooks and field rendering

### 3. **Integration Testing** (registry-integration.test.mjs)
- Actually imports and runs code
- Uses DOM mocks for Node.js compatibility
- Tests method return values
- Validates lifecycle hooks

### 3. **Integration Testing** (registry-integration.test.mjs)
- Tests exact production code paths
- Simulates builder initialization
- Catches missing method implementations
- Validates registry flow end-to-end

## Key Learnings

1. **Content-only tests don't catch runtime bugs** - Initial tests only validated file contents with regex, missing the `getDisplayName()` bug
2. **Registry tests are critical** - Testing through ComponentRegistry reveals issues that individual component tests miss
3. **Production flow simulation** - The registry tests replicate the exact code path that runs in production
4. **DOM mocking required** - Components use DOMUtils which needs `document` object in Node.js environment

## Coverage Gaps (Acceptable)

- **Browser-specific features**: Full HTML rendering not tested in Node.js (requires browser environment)
- **Visual interactions**: Drag & drop UI behavior (tested manually)
- **WYSIWYG editors**: Rich text editor initialization (onEditorOpen hook tested, but actual editor loading requires browser)

## Future Test Additions

1. **CalxBuilder Integration**: Test full builder initialization (requires DOM environment or JSDOM)
2. **Drag & Drop Flow**: Simulate complete drag-drop-mount lifecycle
3. **Editor Modal**: Test modal opening, field rendering, and save operations
4. **Formula Validation**: Test formula parsing and calculation
5. **State Management**: Test builder state serialization/deserialization

## Test Maintenance

- **Add new components**: Update all 4 test files with new component info
- **Change component API**: Update behavior tests for new methods
- **Modify registry flow**: Update registry integration tests
- **Run tests before commit**: Ensure all 82 tests pass

---

**Last Updated:** 2026-01-31
**Test Status:** ✅ All 82 tests passing
**Production Bug:** Fixed (SectionComponent.getDisplayName)

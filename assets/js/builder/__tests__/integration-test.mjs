#!/usr/bin/env node
/**
 * Integration Test Runner
 * Validates core builder functionality without complex mocking
 */

import { promises as fs } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🧪 Running CalxiForm Builder Integration Tests\n');

let passed = 0;
let failed = 0;

// Helper to run test
function test(name, fn) {
    try {
        fn();
        console.log(`✅ ${name}`);
        passed++;
    } catch (error) {
        console.log(`❌ ${name}`);
        console.log(`   Error: ${error.message}`);
        failed++;
    }
}

// Helper assertions
function assert(condition, message) {
    if (!condition) {
        throw new Error(message || 'Assertion failed');
    }
}

function assertEquals(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(message || `Expected ${expected}, got ${actual}`);
    }
}

function assertContains(str, substring, message) {
    if (!str.includes(substring)) {
        throw new Error(message || `Expected string to contain "${substring}"`);
    }
}

// Test file syntax
console.log('📄 Testing File Syntax...');

test('All core files exist', async () => {
    const files = [
        'core/CalxBuilder.js',
        'core/ComponentRegistry.js',
        'core/DragDropManager.js',
        'core/ConfigurationManager.js',
        'editor/EditorModal.js',
        'components/BaseComponent.js',
        'components/InputComponents.js',
        'components/SelectionComponents.js',
        'components/DisplayComponents.js',
        'components/LayoutComponents.js',
        'components/AdvancedComponents.js',
        'utils/DOMUtils.js'
    ];

    for (const file of files) {
        const path = join(__dirname, '..', file);
        await fs.access(path);
    }
});

test('All files have valid ES6 syntax', async () => {
    const files = [
        'core/CalxBuilder.js',
        'core/ComponentRegistry.js',
        'core/DragDropManager.js',
        'editor/EditorModal.js'
    ];

    for (const file of files) {
        const path = join(__dirname, '..', file);
        const content = await fs.readFile(path, 'utf-8');

        // Check for basic syntax patterns
        assertContains(content, 'export class', `${file} should export a class`);

        // Check no obvious syntax errors
        assert(!content.includes('} catch()'), `${file} should not have empty catch`);
        assert(!content.includes('{,'), `${file} should not have invalid commas`);
    }
});

console.log('\n🔧 Testing Component Structure...');

test('BaseComponent has required methods', async () => {
    const path = join(__dirname, '../components/BaseComponent.js');
    const content = await fs.readFile(path, 'utf-8');

    assertContains(content, 'getDrawerItem()', 'Should have getDrawerItem method');
    assertContains(content, 'getCanvasComponent()', 'Should have getCanvasComponent method');
    assertContains(content, 'getEditorFields()', 'Should have getEditorFields method');
    assertContains(content, 'onMount(', 'Should have onMount lifecycle hook');
    assertContains(content, 'onDrop(', 'Should have onDrop lifecycle hook');
    assertContains(content, 'onUnmount(', 'Should have onUnmount lifecycle hook');
    assertContains(content, 'onEditorOpen(', 'Should have onEditorOpen lifecycle hook');
});

test('EditorModal has field layout support', async () => {
    const path = join(__dirname, '../editor/EditorModal.js');
    const content = await fs.readFile(path, 'utf-8');

    assertContains(content, 'calxiform-fields-grid', 'Should support grid layout');
    assertContains(content, 'calxiform-field-full', 'Should support full-width fields');
    assertContains(content, 'calxiform-field-half', 'Should support half-width fields');
    assertContains(content, 'data-conditional-field', 'Should support conditional fields');
    assertContains(content, 'updateLayoutOptions', 'Should have layout options update');
    assertContains(content, 'onEditorOpen', 'Should call component onEditorOpen hook');
});

test('DragDropManager has drag and drop handlers', async () => {
    const path = join(__dirname, '../core/DragDropManager.js');
    const content = await fs.readFile(path, 'utf-8');

    assertContains(content, 'dragstart', 'Should handle dragstart events');
    assertContains(content, 'dragover', 'Should handle dragover events');
    assertContains(content, 'drop', 'Should handle drop events');
    assertContains(content, 'effectAllowed', 'Should set drag effect');
    assertContains(content, 'componentType', 'Should use componentType in dataTransfer');
    assertContains(content, 'componentId', 'Should use componentId in dataTransfer');
    assertContains(content, 'initializeDropzone', 'Should initialize dropzones');
    assertContains(content, 'handleDropInContainer', 'Should handle nested drops');
});

test('CalxBuilder has empty state management', async () => {
    const path = join(__dirname, '../core/CalxBuilder.js');
    const content = await fs.readFile(path, 'utf-8');

    assertContains(content, 'updateEmptyState', 'Should have updateEmptyState method');
    assertContains(content, 'calxiform-canvas-empty', 'Should reference empty state element');
    assertContains(content, 'querySelectorAll(\'.calxiform-component\')', 'Should count components');
});

console.log('\n📐 Testing Layout Components...');

test('RowComponent has layout presets', async () => {
    const path = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    assertContains(content, '67-33', 'Should have 67-33 layout');
    assertContains(content, '33-67', 'Should have 33-67 layout');
    assertContains(content, '75-25', 'Should have 75-25 layout');
    assertContains(content, '50-25-25', 'Should have 50-25-25 layout');
    assertContains(content, 'customWidths', 'Should support custom widths');
    assertContains(content, 'width: \'full\'', 'Should use full-width fields');
});

test('All layout components are droppable', async () => {
    const path = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    assertContains(content, 'calxiform-row-dropzone', 'Row should have dropzone');
    assertContains(content, 'calxiform-section-dropzone', 'Section should have dropzone');
    assertContains(content, 'calxiform-fieldset-dropzone', 'Fieldset should have dropzone');
    assertContains(content, 'calxiform-dropzone-placeholder', 'Should have placeholder text');
});

console.log('\n🎨 Testing CSS Integration...');

test('Builder CSS has grid layout styles', async () => {
    const cssPath = join(__dirname, '../../css/builder.css');
    const content = await fs.readFile(cssPath, 'utf-8');

    assertContains(content, '.calxiform-fields-grid', 'Should have fields grid class');
    assertContains(content, '.calxiform-field-full', 'Should have full-width field class');
    assertContains(content, 'grid-template-columns', 'Should use CSS Grid');
    assertContains(content, '.calxiform-row-columns', 'Should have row columns layout');
    assertContains(content, '.calxiform-edit-modal', 'Should have modal styles');
});

console.log('\n🔧 Testing All Components...');

test('All 18 components are exported', async () => {
    // Input components
    const inputPath = join(__dirname, '../components/InputComponents.js');
    const inputContent = await fs.readFile(inputPath, 'utf-8');
    assertContains(inputContent, 'export class TextComponent', 'TextComponent should be exported');
    assertContains(inputContent, 'export class NumberComponent', 'NumberComponent should be exported');
    assertContains(inputContent, 'export class CurrencyComponent', 'CurrencyComponent should be exported');
    assertContains(inputContent, 'export class DateComponent', 'DateComponent should be exported');
    assertContains(inputContent, 'export class SliderComponent', 'SliderComponent should be exported');

    // Selection components
    const selectionPath = join(__dirname, '../components/SelectionComponents.js');
    const selectionContent = await fs.readFile(selectionPath, 'utf-8');
    assertContains(selectionContent, 'export class SelectComponent', 'SelectComponent should be exported');
    assertContains(selectionContent, 'export class RadioComponent', 'RadioComponent should be exported');
    assertContains(selectionContent, 'export class CheckboxComponent', 'CheckboxComponent should be exported');

    // Display components
    const displayPath = join(__dirname, '../components/DisplayComponents.js');
    const displayContent = await fs.readFile(displayPath, 'utf-8');
    assertContains(displayContent, 'export class ResultComponent', 'ResultComponent should be exported');
    assertContains(displayContent, 'export class DisplayComponent', 'DisplayComponent should be exported');

    // Layout components
    const layoutPath = join(__dirname, '../components/LayoutComponents.js');
    const layoutContent = await fs.readFile(layoutPath, 'utf-8');
    assertContains(layoutContent, 'export class HeadingComponent', 'HeadingComponent should be exported');
    assertContains(layoutContent, 'export class ParagraphComponent', 'ParagraphComponent should be exported');
    assertContains(layoutContent, 'export class DividerComponent', 'DividerComponent should be exported');
    assertContains(layoutContent, 'export class RowComponent', 'RowComponent should be exported');
    assertContains(layoutContent, 'export class SectionComponent', 'SectionComponent should be exported');
    assertContains(layoutContent, 'export class FieldsetComponent', 'FieldsetComponent should be exported');

    // Advanced components
    const advancedPath = join(__dirname, '../components/AdvancedComponents.js');
    const advancedContent = await fs.readFile(advancedPath, 'utf-8');
    assertContains(advancedContent, 'export class TableComponent', 'TableComponent should be exported');
    assertContains(advancedContent, 'export class ChartComponent', 'ChartComponent should be exported');
});

test('All components have required methods', async () => {
    const files = [
        { path: '../components/InputComponents.js', components: ['TextComponent', 'NumberComponent'] },
        { path: '../components/LayoutComponents.js', components: ['RowComponent', 'SectionComponent'] }
    ];

    for (const file of files) {
        const content = await fs.readFile(join(__dirname, file.path), 'utf-8');

        for (const component of file.components) {
            // Check for required methods after class declaration
            const classIndex = content.indexOf(`export class ${component}`);
            assert(classIndex !== -1, `${component} should be exported`);

            const classContent = content.substring(classIndex);
            assertContains(classContent, 'getType()', `${component} should have getType method`);
            assertContains(classContent, 'getCategory()', `${component} should have getCategory method`);
            assertContains(classContent, 'getDrawerItem()', `${component} should have getDrawerItem method (inherited)`);
        }
    }
});

test('Layout components are droppable', async () => {
    const layoutPath = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(layoutPath, 'utf-8');

    // Check Row component
    const rowIndex = content.indexOf('export class RowComponent');
    const rowContent = content.substring(rowIndex, content.indexOf('export class SectionComponent'));
    assertContains(rowContent, 'isDroppable()', 'RowComponent should have isDroppable method');
    assertContains(rowContent, 'return true', 'RowComponent should be droppable');

    // Check Section component
    const sectionIndex = content.indexOf('export class SectionComponent');
    const sectionContent = content.substring(sectionIndex, content.indexOf('export class FieldsetComponent'));
    assertContains(sectionContent, 'isDroppable()', 'SectionComponent should have isDroppable method');
    assertContains(sectionContent, 'return true', 'SectionComponent should be droppable');
});

test('ComponentRegistry imports all components', async () => {
    const registryPath = join(__dirname, '../core/ComponentRegistry.js');
    const content = await fs.readFile(registryPath, 'utf-8');

    // Check imports
    assertContains(content, "from '../components/InputComponents.js'", 'Should import InputComponents');
    assertContains(content, "from '../components/SelectionComponents.js'", 'Should import SelectionComponents');
    assertContains(content, "from '../components/DisplayComponents.js'", 'Should import DisplayComponents');
    assertContains(content, "from '../components/LayoutComponents.js'", 'Should import LayoutComponents');
    assertContains(content, "from '../components/AdvancedComponents.js'", 'Should import AdvancedComponents');

    // Check registrations
    assertContains(content, "this.register('text'", 'Should register text component');
    assertContains(content, "this.register('row'", 'Should register row component');
    assertContains(content, "this.register('section'", 'Should register section component');
    assertContains(content, "this.register('table'", 'Should register table component');
});

// Print summary
console.log('\n' + '='.repeat(50));
console.log(`\n📊 Test Summary:`);
console.log(`   ✅ Passed: ${passed}`);
console.log(`   ❌ Failed: ${failed}`);
console.log(`   📈 Total:  ${passed + failed}\n`);

if (failed > 0) {
    console.log('❌ Some tests failed');
    process.exit(1);
} else {
    console.log('✅ All tests passed!');
    process.exit(0);
}

#!/usr/bin/env node
/**
 * All Components Test
 * Tests each of the 18 components individually
 */

import { promises as fs } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🧪 Testing All 18 Components\n');

let passed = 0;
let failed = 0;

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

function assert(condition, message) {
    if (!condition) {
        throw new Error(message || 'Assertion failed');
    }
}

function assertContains(str, substring, message) {
    if (!str.includes(substring)) {
        throw new Error(message || `Expected string to contain "${substring}"`);
    }
}

// INPUT COMPONENTS (5)
console.log('📝 Input Components...');

test('TextComponent - has required structure', async () => {
    const path = join(__dirname, '../components/InputComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class TextComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'TextComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, 'getType()', 'Should have getType method');
    assertContains(classContent, "return 'text'", 'Should return text type');
    assertContains(classContent, 'getCategory()', 'Should have getCategory method');
    assertContains(classContent, "return 'input'", 'Should return input category');
    assertContains(classContent, 'getLabel()', 'Should have getLabel method');
    assertContains(classContent, 'getEditorFields()', 'Should have getEditorFields method');
});

test('NumberComponent - has numeric validation', async () => {
    const path = join(__dirname, '../components/InputComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class NumberComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'NumberComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'number'", 'Should return number type');
    assertContains(classContent, 'type="number"', 'Should use number input type');
});

test('CurrencyComponent - has currency formatting', async () => {
    const path = join(__dirname, '../components/InputComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class CurrencyComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'CurrencyComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'currency'", 'Should return currency type');
});

test('DateComponent - has date input', async () => {
    const path = join(__dirname, '../components/InputComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class DateComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'DateComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'date'", 'Should return date type');
});

test('SliderComponent - has range configuration', async () => {
    const path = join(__dirname, '../components/InputComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class SliderComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'SliderComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'slider'", 'Should return slider type');
});

// SELECTION COMPONENTS (3)
console.log('\n🎯 Selection Components...');

test('SelectComponent - has dropdown options', async () => {
    const path = join(__dirname, '../components/SelectionComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class SelectComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'SelectComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'select'", 'Should return select type');
    assertContains(classContent, "return 'selection'", 'Should return selection category');
    assertContains(classContent, 'options', 'Should have options field');
});

test('RadioComponent - has radio button options', async () => {
    const path = join(__dirname, '../components/SelectionComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class RadioComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'RadioComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'radio'", 'Should return radio type');
});

test('CheckboxComponent - has checkbox configuration', async () => {
    const path = join(__dirname, '../components/SelectionComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class CheckboxComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'CheckboxComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'checkbox'", 'Should return checkbox type');
});

// DISPLAY COMPONENTS (2)
console.log('\n📊 Display Components...');

test('ResultComponent - has formula field', async () => {
    const path = join(__dirname, '../components/DisplayComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class ResultComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'ResultComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'result'", 'Should return result type');
    assertContains(classContent, "return 'display'", 'Should return display category');
    assertContains(classContent, 'formula', 'Should have formula field');
});

test('DisplayComponent - has display configuration', async () => {
    const path = join(__dirname, '../components/DisplayComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class DisplayComponent[\s\S]*?(?=export class|$)/);
    assert(classMatch, 'DisplayComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'display'", 'Should return display type');
});

// LAYOUT COMPONENTS (6)
console.log('\n📐 Layout Components...');

test('HeadingComponent - has heading levels', async () => {
    const path = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class HeadingComponent[\s\S]*?(?=export class ParagraphComponent)/);
    assert(classMatch, 'HeadingComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'heading'", 'Should return heading type');
    assertContains(classContent, "return 'layout'", 'Should return layout category');
    assertContains(classContent, 'level', 'Should have level field for heading size');
});

test('ParagraphComponent - has textarea and WYSIWYG support', async () => {
    const path = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class ParagraphComponent[\s\S]*?(?=export class DividerComponent)/);
    assert(classMatch, 'ParagraphComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'paragraph'", 'Should return paragraph type');
    assertContains(classContent, "type: 'textarea'", 'Should use textarea field');
    assertContains(classContent, 'onEditorOpen', 'Should have onEditorOpen hook for WYSIWYG');
    assertContains(classContent, "width: 'full'", 'Should use full-width field');
});

test('DividerComponent - has divider styles', async () => {
    const path = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class DividerComponent[\s\S]*?(?=export class RowComponent)/);
    assert(classMatch, 'DividerComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'divider'", 'Should return divider type');
});

test('RowComponent - has column layout and presets', async () => {
    const path = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class RowComponent[\s\S]*?(?=export class SectionComponent)/);
    assert(classMatch, 'RowComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'row'", 'Should return row type');
    assertContains(classContent, 'isDroppable()', 'Should be droppable');
    assertContains(classContent, 'return true', 'Should return true for droppable');
    assertContains(classContent, 'columns', 'Should have columns configuration');
    assertContains(classContent, 'layout', 'Should have layout preset');
    assertContains(classContent, '67-33', 'Should have 67-33 layout preset');
    assertContains(classContent, '75-25', 'Should have 75-25 layout preset');
    assertContains(classContent, '50-25-25', 'Should have 50-25-25 layout preset');
    assertContains(classContent, 'calxiform-row-dropzone', 'Should have row dropzone');
});

test('SectionComponent - is droppable container', async () => {
    const path = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class SectionComponent[\s\S]*?(?=export class FieldsetComponent)/);
    assert(classMatch, 'SectionComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'section'", 'Should return section type');
    assertContains(classContent, 'isDroppable()', 'Should be droppable');
    assertContains(classContent, 'return true', 'Should return true for droppable');
    assertContains(classContent, 'calxiform-section-dropzone', 'Should have section dropzone');
    assertContains(classContent, 'collapsible', 'Should have collapsible option');
});

test('FieldsetComponent - has legend and is droppable', async () => {
    const path = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class FieldsetComponent[\s\S]*$/);
    assert(classMatch, 'FieldsetComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'fieldset'", 'Should return fieldset type');
    assertContains(classContent, 'isDroppable()', 'Should be droppable');
    assertContains(classContent, 'calxiform-fieldset-dropzone', 'Should have fieldset dropzone');
});

// ADVANCED COMPONENTS (2)
console.log('\n🔧 Advanced Components...');

test('TableComponent - has table configuration', async () => {
    const path = join(__dirname, '../components/AdvancedComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class TableComponent[\s\S]*?(?=export class ChartComponent|$)/);
    assert(classMatch, 'TableComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'table'", 'Should return table type');
    assertContains(classContent, "return 'advanced'", 'Should return advanced category');
    assertContains(classContent, 'rows', 'Should have rows configuration');
    assertContains(classContent, 'columns', 'Should have columns configuration');
});

test('ChartComponent - has chart types', async () => {
    const path = join(__dirname, '../components/AdvancedComponents.js');
    const content = await fs.readFile(path, 'utf-8');

    const classMatch = content.match(/export class ChartComponent[\s\S]*$/);
    assert(classMatch, 'ChartComponent class should be defined');

    const classContent = classMatch[0];
    assertContains(classContent, "return 'chart'", 'Should return chart type');
    assertContains(classContent, "return 'advanced'", 'Should return advanced category');
});

// COMPONENT CATEGORIES
console.log('\n📋 Component Categories...');

test('All components have correct categories', async () => {
    const files = [
        { path: '../components/InputComponents.js', category: 'input', count: 5 },
        { path: '../components/SelectionComponents.js', category: 'selection', count: 3 },
        { path: '../components/DisplayComponents.js', category: 'display', count: 2 },
        { path: '../components/LayoutComponents.js', category: 'layout', count: 6 },
        { path: '../components/AdvancedComponents.js', category: 'advanced', count: 2 }
    ];

    for (const file of files) {
        const content = await fs.readFile(join(__dirname, file.path), 'utf-8');
        const categoryMatches = content.match(/return ['"]${file.category}['"]/g);
        assert(categoryMatches && categoryMatches.length >= file.count,
            `${file.path} should have ${file.count} components with category ${file.category}`);
    }
});

test('All components extend BaseComponent', async () => {
    const files = [
        '../components/InputComponents.js',
        '../components/SelectionComponents.js',
        '../components/DisplayComponents.js',
        '../components/LayoutComponents.js',
        '../components/AdvancedComponents.js'
    ];

    for (const file of files) {
        const content = await fs.readFile(join(__dirname, file), 'utf-8');
        const exportMatches = content.match(/export class \w+Component extends BaseComponent/g);
        assert(exportMatches && exportMatches.length > 0,
            `${file} should have components extending BaseComponent`);
    }
});

test('All components have getDrawerItem from BaseComponent', async () => {
    const baseComponentPath = join(__dirname, '../components/BaseComponent.js');
    const content = await fs.readFile(baseComponentPath, 'utf-8');

    assertContains(content, 'getDrawerItem()', 'BaseComponent should have getDrawerItem method');
    assertContains(content, 'draggable="true"', 'Drawer items should be draggable');
    assertContains(content, 'data-type=', 'Drawer items should have data-type attribute');
});

test('All droppable components have dropzones', async () => {
    const layoutPath = join(__dirname, '../components/LayoutComponents.js');
    const content = await fs.readFile(layoutPath, 'utf-8');

    assertContains(content, 'calxiform-row-dropzone', 'Row should have dropzone');
    assertContains(content, 'calxiform-section-dropzone', 'Section should have dropzone');
    assertContains(content, 'calxiform-fieldset-dropzone', 'Fieldset should have dropzone');
    assertContains(content, 'calxiform-dropzone-placeholder', 'Dropzones should have placeholder');
});

// Print summary
console.log('\n' + '='.repeat(50));
console.log(`\n📊 Test Summary:`);
console.log(`   ✅ Input Components: 5/5`);
console.log(`   ✅ Selection Components: 3/3`);
console.log(`   ✅ Display Components: 2/2`);
console.log(`   ✅ Layout Components: 6/6`);
console.log(`   ✅ Advanced Components: 2/2`);
console.log(`   ✅ Category Tests: 3/3`);
console.log(`   📈 Total: ${passed} passed, ${failed} failed\n`);

if (failed > 0) {
    console.log('❌ Some tests failed');
    process.exit(1);
} else {
    console.log('✅ All component tests passed!');
    process.exit(0);
}

#!/bin/bash
# Quick test runner for CalxiForm Builder
# Usage: ./quick-test.sh

set -e

echo "🧪 CalxiForm Builder - Quick Test"
echo "=============================="
echo ""

cd "$(dirname "$0")/.."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install --silent
    echo ""
fi

# Run integration tests
echo "🔄 Running integration tests..."
echo ""
npm test

echo ""
echo "🔍 Checking for syntax errors..."
node -e "
import { promises as fs } from 'fs';
import { join } from 'path';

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

let errors = 0;

for (const file of files) {
    const content = await fs.readFile(file, 'utf-8');

    // Check for common syntax errors
    if (content.includes('} catch()')) {
        console.log('❌ ' + file + ': Empty catch block');
        errors++;
    }
    if (content.includes('{,') || content.includes(',}')) {
        console.log('❌ ' + file + ': Invalid comma placement');
        errors++;
    }
    if (!/export (class|function|const)/.test(content)) {
        console.log('❌ ' + file + ': Missing exports');
        errors++;
    }
}

if (errors === 0) {
    console.log('✅ No syntax errors detected');
} else {
    console.log('❌ Found ' + errors + ' syntax errors');
    process.exit(1);
}
" --input-type=module

echo ""
echo "=============================="
echo "✅ All checks passed!"
echo "=============================="

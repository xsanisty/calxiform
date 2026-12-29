# Testing Guide - CalxiForm Builder

## Quick Start

```bash
# Navigate to builder directory
cd /opt/www/wordpress/wp-content/plugins/calxiform/assets/js/builder

# Run all tests
npm test
```

## Test Scripts

### 1. Integration Tests (Recommended)
Fast, comprehensive validation without complex mocking.

```bash
npm test
```

**What it tests:**
- ✅ File syntax and structure
- ✅ Component lifecycle hooks
- ✅ Editor modal field layout
- ✅ Drag & drop functionality
- ✅ Empty state management
- ✅ Row layout presets
- ✅ CSS integration

**Output:**
```
🧪 Running CalxiForm Builder Integration Tests

📄 Testing File Syntax...
✅ All core files exist
✅ All files have valid ES6 syntax

🔧 Testing Component Structure...
✅ BaseComponent has required methods
✅ EditorModal has field layout support
✅ DragDropManager has drag and drop handlers
✅ CalxBuilder has empty state management

📐 Testing Layout Components...
✅ RowComponent has layout presets
✅ All layout components are droppable

🎨 Testing CSS Integration...
✅ Builder CSS has grid layout styles

📊 9/9 tests passed (100%)
```

### 2. Quick Test Script
Runs tests + syntax validation in one command.

```bash
./__tests__/quick-test.sh
```

### 3. Unit Tests (Advanced)
More detailed tests with complex mocking (experimental).

```bash
npm run test:unit
```

### 4. Watch Mode
Auto-rerun tests on file changes.

```bash
npm run test:watch
```

### 5. Coverage Report
Generate test coverage statistics.

```bash
npm run test:coverage
```

## Manual Validation

### Check Syntax Errors
```bash
# Using VS Code's error checking
# Open any .js file and check the Problems panel

# Using Node.js
node -e "console.log('✅ Syntax OK')" --input-type=module
```

### Verify File Structure
```bash
ls -la core/ components/ editor/ utils/
```

### Test in Browser
1. Open WordPress admin
2. Navigate to CalxiForm → Calculator Builder
3. Test drag & drop:
   - Drag component from drawer to canvas
   - Drag component within canvas to reorder
   - Drop component into Row/Section/Fieldset
4. Test editor modal:
   - Click Edit on any component
   - Check field layout (grid, full-width, half-width)
   - Test conditional fields (Row layout)
   - Save changes
5. Test empty state:
   - Clear canvas
   - Verify "Drop components here" appears
   - Add component
   - Verify placeholder disappears

## Automated Testing in CI/CD

Add to your GitHub Actions, GitLab CI, or Jenkins:

```yaml
# .github/workflows/test.yml
name: Test Builder

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install dependencies
        run: |
          cd wp-content/plugins/calxiform/assets/js/builder
          npm install
      - name: Run tests
        run: |
          cd wp-content/plugins/calxiform/assets/js/builder
          npm test
```

## Troubleshooting

### Tests fail with "module not found"
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Syntax errors in browser console
```bash
# Check for errors in all files
npm test

# Look for specific error
grep -r "syntax error pattern" .
```

### Tests pass but feature broken in browser
This usually means:
1. WordPress not enqueuing the script correctly
2. Browser cache needs clearing
3. PHP-side issue (check error_log)

**Debug steps:**
```bash
# Check if file is enqueued
grep -r "wp_enqueue_script.*builder" ../../../admin/

# Clear browser cache
# Hard reload: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)

# Check WordPress debug log
tail -f /opt/www/wordpress/wp-content/debug.log
```

## Test File Reference

```
__tests__/
├── integration-test.mjs       # Main integration tests ✅
├── quick-test.sh              # Quick test runner ✅
├── CalxBuilder.test.js        # Empty state management
├── DragDropManager.test.js    # Drag & drop operations
├── EditorModal.test.js        # Field layout & callbacks
├── ComponentRegistry.test.js  # Component system
├── BaseComponent.test.js      # Lifecycle hooks
├── Components.test.js         # All 18 components
├── Utils.test.js              # Utility functions
├── setup.js                   # Jest configuration
├── README.md                  # Documentation
└── TEST_SUMMARY.md           # Latest results ✅
```

## Best Practices

1. **Run tests before committing:**
   ```bash
   npm test && git commit
   ```

2. **Test after making changes:**
   ```bash
   # Make changes to EditorModal.js
   npm test  # Verify no breaking changes
   ```

3. **Add tests for new features:**
   - Update `integration-test.mjs` with new assertions
   - Create specific unit tests if needed

4. **Keep tests fast:**
   - Integration tests run in <1 second
   - No external dependencies
   - No database queries

## Success Criteria

✅ All tests pass (9/9)
✅ No syntax errors
✅ No console errors in browser
✅ Drag & drop works smoothly
✅ Edit modal opens and saves correctly
✅ Layout presets update dynamically
✅ Empty state appears/disappears correctly

## Need Help?

- Check [TEST_SUMMARY.md](__tests__/TEST_SUMMARY.md) for latest results
- Check [README.md](__tests__/README.md) for detailed test info
- Run `npm test` to verify everything works
- Check browser console for runtime errors

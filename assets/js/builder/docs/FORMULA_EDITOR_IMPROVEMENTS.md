# UI/UX Improvements - Formula Editor & Section Dropzone

## Changes Made

### 1. Section Component Dropzone Enhancement

**Problem:** Section component had too small of a drop area, making it difficult to drop components into sections.

**Solution:**
- Increased `.calxiform-section-dropzone` min-height from 80px to **150px**
- Added more padding (15px instead of 10px)
- Added dashed border and background color for better visual indication
- Added empty state with "Drop components here" message
- Enhanced drag-over state with solid border and blue background

**Files Modified:**
- [builder.css](../css/builder.css) - Lines 1433-1460

**Visual Improvements:**
```css
.calxiform-section-dropzone {
    min-height: 150px;  /* Was too small before */
    padding: 15px;
    border: 2px dashed #dcdcdc;
    border-radius: 4px;
    background: #fafafa;
}
```

---

### 2. CodeMirror Formula Editor Integration

**Problem:** Components with formula fields (Result, Display, etc.) didn't have syntax highlighting or code assistance, unlike the old builder.js.

**Solution:**
- Added new `formula` field type to EditorModal
- Integrated CodeMirror for syntax highlighting (JavaScript mode)
- Added formula helper buttons (operators and functions)
- Made formula buttons insert text into CodeMirror editor
- Graceful fallback to plain textarea if CodeMirror not available

**Files Modified:**
1. [EditorModal.js](../editor/EditorModal.js):
   - Added `formula` field type rendering (lines ~296-320)
   - Added `initializeCodeMirror()` method (lines ~280-320)
   - Updated `attachFieldHandlers()` to handle formula button clicks (lines ~220-250)

2. [DisplayComponents.js](../components/DisplayComponents.js):
   - Changed ResultComponent formula field from `textarea` to `formula` type
   - Changed DisplayComponent formula field from `textarea` to `formula` type

3. [builder.css](../css/builder.css):
   - Added `.calxiform-formula-editor-wrapper` styles
   - Added CodeMirror customizations for formula fields
   - Added `.calxiform-formula-buttons` and `.calxiform-formula-btn` styles

**Features:**

✅ **Syntax Highlighting**: JavaScript mode for formula syntax
✅ **Line Numbers**: Easy to reference specific lines
✅ **Bracket Matching**: Auto-highlights matching brackets
✅ **Auto-closing**: Automatically closes brackets
✅ **Formula Buttons**: Quick insert for operators and functions
✅ **Keyboard Shortcuts**: Ctrl-Space for autocomplete
✅ **Graceful Degradation**: Falls back to textarea if CodeMirror not loaded

**Formula Buttons Available:**
- Operators: `+`, `-`, `×`, `÷`, `(`, `)`
- Functions: `SUM()`, `AVG()`, `MIN()`, `MAX()`, `IF()`, `ROUND()`

---

## Usage

### For Component Developers

To add a formula field to your component:

```javascript
getEditorFields() {
    return [
        {
            title: 'Calculation',
            fields: [
                {
                    type: 'formula',  // Use 'formula' instead of 'textarea'
                    name: 'formula',
                    label: 'Formula',
                    value: this.config.formula || '',
                    helpText: 'Use field names and operators',
                    rows: 4  // Initial height
                }
            ]
        }
    ];
}
```

### For Users

**Using the Formula Editor:**

1. Click the component's edit button
2. Find the formula field (now with syntax highlighting)
3. Type formula directly or use helper buttons:
   - Click operator buttons to insert: `+`, `-`, `*`, `/`, `(`, `)`
   - Click function buttons to insert: `SUM()`, `AVG()`, etc.
4. CodeMirror provides:
   - Syntax highlighting
   - Line numbers
   - Bracket matching
   - Auto-closing brackets

**Keyboard Shortcuts:**
- `Ctrl-Space`: Trigger autocomplete
- `Tab`: Indent
- `Shift-Tab`: Outdent

---

## Technical Details

### CodeMirror Configuration

```javascript
CodeMirror.fromTextArea(textarea, {
    mode: 'javascript',           // Syntax highlighting for formulas
    lineNumbers: true,            // Show line numbers
    lineWrapping: true,           // Wrap long lines
    theme: 'default',             // WordPress-friendly theme
    indentUnit: 2,                // 2-space indentation
    tabSize: 2,                   // Tab = 2 spaces
    matchBrackets: true,          // Highlight matching brackets
    autoCloseBrackets: true,      // Auto-close brackets
    viewportMargin: Infinity,     // Render entire document
    extraKeys: {
        'Ctrl-Space': 'autocomplete'
    }
});
```

### Formula Button Handler

When a formula button is clicked:
1. Get the text to insert from `data-insert` attribute
2. Find the associated CodeMirror instance
3. Insert text at cursor position
4. Focus the editor
5. Falls back to textarea insertion if CodeMirror not initialized

### Dependencies

**Required (already loaded by CalxiForm):**
- CodeMirror core: `codemirror.min.js`
- JavaScript mode: `mode/javascript/javascript.min.js`
- Close brackets addon: `addon/edit/closebrackets.min.js`
- Match brackets addon: `addon/edit/matchbrackets.min.js`
- CodeMirror CSS: `codemirror.min.css`

These are already enqueued in `class-calxiform-admin.php`.

---

## Browser Support

- ✅ Chrome/Edge: Full support
- ✅ Firefox: Full support
- ✅ Safari: Full support
- ✅ IE11: Graceful degradation to textarea

---

## Comparison with Old Builder

### Old Builder (builder.js)
```javascript
// Old: Manual CodeMirror initialization in modal
function initFormulaEditors($modal) {
    $modal.find('textarea.calxiform-formula-input').each(function() {
        const cm = CodeMirror.fromTextArea(this, {...});
    });
}
```

### New Builder (EditorModal.js)
```javascript
// New: Automatic initialization for 'formula' field type
initializeCodeMirror() {
    body.querySelectorAll('.calxiform-formula-textarea').forEach(textarea => {
        const cm = CodeMirror.fromTextArea(textarea, {...});
    });
}
```

**Improvements over old builder:**
- ✅ Declarative field type (`formula` instead of manual jQuery selector)
- ✅ Better organized code (centralized in EditorModal)
- ✅ Cleaner button handler (works with both CodeMirror and plain textarea)
- ✅ More consistent styling with new builder UI

---

## Testing

**Manual Test Cases:**

1. **Section Dropzone:**
   - ✅ Create a Section component
   - ✅ Verify dropzone is large enough (150px min-height)
   - ✅ Drag a component into the section
   - ✅ Verify blue highlight on drag-over

2. **Formula Editor:**
   - ✅ Edit a Result component
   - ✅ Verify CodeMirror loads with syntax highlighting
   - ✅ Type a formula and verify syntax coloring
   - ✅ Click operator buttons and verify insertion
   - ✅ Click function buttons and verify insertion
   - ✅ Save and verify formula is preserved

3. **Graceful Degradation:**
   - ✅ Test with CodeMirror disabled (comment out script tag)
   - ✅ Verify plain textarea still works
   - ✅ Verify formula buttons still insert text

---

## Future Enhancements

Potential improvements for future versions:

1. **Custom Autocomplete**: Add field name suggestions
2. **Syntax Validation**: Real-time formula validation
3. **Function Tooltips**: Show function signature on hover
4. **Theme Support**: Dark mode for CodeMirror
5. **More Functions**: Add more calculation functions to buttons
6. **Formula Templates**: Pre-built formula snippets

---

## Related Files

- [builder.css](../css/builder.css) - Dropzone and formula editor styles
- [EditorModal.js](../editor/EditorModal.js) - Formula field rendering and CodeMirror init
- [DisplayComponents.js](../components/DisplayComponents.js) - Result/Display components
- [class-calxiform-admin.php](../../../admin/class-calxiform-admin.php) - CodeMirror asset enqueuing

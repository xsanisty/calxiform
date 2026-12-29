/**
 * Turns a textarea into a code editor. CodeMirror is the one of WordPress
 */

/**
 * @param {HTMLTextAreaElement} textarea - Keeps the text up to date. It has to be visible
 * @param {Object} options - More options for CodeMirror
 * @returns {Object|null} CodeMirror, or null if it is not loaded and the textarea is used
 */
export function createCodeEditor(textarea, options = {}) {
    const CodeMirror = window.wp?.CodeMirror;
    if (!CodeMirror) {
        console.warn('CodeMirror not loaded - using a plain textarea');
        return null;
    }

    const editor = CodeMirror.fromTextArea(textarea, {
        mode: 'javascript',
        lineNumbers: true,
        lineWrapping: true,
        indentUnit: 4,
        matchBrackets: true,
        autoCloseBrackets: true,
        viewportMargin: Infinity,
        readOnly: textarea.matches(':disabled') ? 'nocursor' : false,
        extraKeys: { 'Ctrl-Space': 'autocomplete' },
        ...options
    });

    editor.on('change', () => editor.save());
    return editor;
}

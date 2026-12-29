/**
 * Turns a textarea into a formula editor. CodeMirror is the one of WordPress
 */

/**
 * @param {HTMLTextAreaElement} textarea - Keeps the text up to date. It has to be visible
 * @returns {Object|null} CodeMirror, or null if it is not loaded and the textarea is used
 */
export function createCodeEditor(textarea) {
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
        viewportMargin: Infinity
    });

    editor.on('change', () => editor.save());
    return editor;
}

/**
 * Button in the toolbar of the classic editor that inserts the shortcode of a calculator
 */
(function(tinymce) {
    'use strict';

    tinymce.PluginManager.add('wpcalx', function(editor) {
        editor.addButton('wpcalx', {
            icon: 'wpcalx',
            tooltip: 'Calxiform',
            onclick: function() {
                window.wpcalxOpenDialog(function(id) {
                    // A paragraph of its own, also when the cursor is in a text
                    editor.focus();
                    editor.insertContent('<p>[wpcalx id="' + id + '"]</p>');
                });
            }
        });
    });
})(window.tinymce);

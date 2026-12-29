/**
 * Button in the toolbar of the classic editor that inserts the shortcode of a calculator
 */
(function(tinymce) {
    'use strict';

    tinymce.PluginManager.add('calxiform', function(editor) {
        editor.addButton('calxiform', {
            icon: 'calxiform',
            tooltip: 'CalxiForm',
            onclick: function() {
                window.calxiformOpenDialog(function(id) {
                    // A paragraph of its own, also when the cursor is in a text
                    editor.focus();
                    editor.insertContent('<p>[calxiform id="' + id + '"]</p>');
                });
            }
        });
    });
})(window.tinymce);

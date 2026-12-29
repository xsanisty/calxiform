/**
 * Button in the toolbar of the classic editor that inserts the shortcode of a calculator
 */
(function(tinymce) {
    'use strict';

    tinymce.PluginManager.add('wpcalx', function(editor) {
        var calculators = (window.wpcalxEditor || {}).calculators || [];

        var menu = calculators.map(function(calculator) {
            return {
                text: calculator.name,
                onclick: function() {
                    // A paragraph of its own, also when the cursor is in a text
                    editor.insertContent('<p>[wpcalx id="' + calculator.id + '"]</p>');
                }
            };
        });

        editor.addButton('wpcalx', {
            type: 'menubutton',
            text: 'Calculator',
            icon: false,
            tooltip: 'Insert a calculator',
            menu: menu.length ? menu : [{ text: 'There are no calculators yet', disabled: true }]
        });
    });
})(window.tinymce);

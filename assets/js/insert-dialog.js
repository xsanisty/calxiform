/**
 * Dialog with all calculators, opened by the button in the block editor and the classic editor
 *
 * window.calxiformEditor has the calculators, see includes/class-calxiform-page-editor.php
 */
(function(settings) {
    'use strict';

    let list, preview, insert;

    function createDialog(className, content) {
        const dialog = document.createElement('dialog');
        dialog.className = 'calxiform-dialog ' + className;
        dialog.innerHTML = content;
        document.body.append(dialog);

        dialog.addEventListener('click', event => {
            // A click on the dialog itself is next to its content
            if (event.target === dialog || event.target.closest('.calxiform-dialog-close')) {
                dialog.close();
            }
        });

        // Keep the keys away from the editor. Escape closes the dialog by itself
        dialog.addEventListener('keydown', event => event.stopPropagation());

        return dialog;
    }

    function createDialogs() {
        list = createDialog('calxiform-dialog-list', `
            <div class="calxiform-dialog-content">
                <header>
                    <h2>Insert a calculator</h2>
                    <button type="button" class="calxiform-dialog-close" aria-label="Close">×</button>
                </header>
                <div class="calxiform-dialog-body">
                    <table><tbody></tbody></table>
                </div>
                <footer></footer>
            </div>
        `);

        preview = createDialog('calxiform-dialog-preview', `
            <div class="calxiform-dialog-content">
                <header>
                    <h2></h2>
                    <button type="button" class="calxiform-dialog-close" aria-label="Close">×</button>
                </header>
                <div class="calxiform-dialog-body">
                    <span class="spinner is-active"></span>
                    <iframe title="Preview"></iframe>
                </div>
                <footer>
                    <button type="button" class="button calxiform-dialog-close">Back</button>
                    <button type="button" class="button button-primary calxiform-dialog-insert">Insert</button>
                </footer>
            </div>
        `);

        settings.calculators.forEach(calculator => list.querySelector('tbody').append(createRow(calculator)));

        if (!settings.calculators.length) {
            list.querySelector('.calxiform-dialog-body').textContent = 'There are no calculators yet.';
        }

        if (settings.manageUrl) {
            const link = document.createElement('a');
            link.href = settings.manageUrl;
            link.target = '_blank';
            link.textContent = 'Manage calculators';
            list.querySelector('footer').append(link);
        }

        const frame = preview.querySelector('iframe');
        frame.addEventListener('load', () => {
            preview.querySelector('.spinner').hidden = true;
        });
        preview.addEventListener('close', () => {
            frame.src = 'about:blank';
        });
    }

    function createRow(calculator) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong></strong><span></span></td>
            <td>
                <button type="button" class="button calxiform-dialog-show">Preview</button>
                <button type="button" class="button button-primary calxiform-dialog-insert">Insert</button>
            </td>
        `;
        row.querySelector('strong').textContent = calculator.name;
        row.querySelector('span').textContent = calculator.description;
        row.querySelector('.calxiform-dialog-show').addEventListener('click', () => openPreview(calculator));
        row.querySelector('.calxiform-dialog-insert').addEventListener('click', () => choose(calculator));

        return row;
    }

    function openPreview(calculator) {
        preview.querySelector('h2').textContent = calculator.name;
        preview.querySelector('.spinner').hidden = false;
        preview.querySelector('iframe').src = settings.previewUrl + '&id=' + encodeURIComponent(calculator.id);
        preview.querySelector('.calxiform-dialog-insert').onclick = () => choose(calculator);
        preview.showModal();
    }

    function choose(calculator) {
        if (preview.open) preview.close();
        list.close();
        insert(calculator.id);
    }

    /**
     * @param {Function} onInsert - Called with the ID for the shortcode
     */
    window.calxiformOpenDialog = function(onInsert) {
        if (!list) createDialogs();

        insert = onInsert;
        list.showModal();
    };
})(window.calxiformEditor);

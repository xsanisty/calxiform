/**
 * The reset, save and print buttons of the calculators
 *
 * window.calxiformFrontend has the addresses, see enqueue_frontend_assets() in calxiform.php
 */
(function(settings) {
    'use strict';

    // Values of a visitor who has to log in first
    const PENDING = 'calxiform-pending';

    const forms = Array.from(document.querySelectorAll('.calxiform-form'), form => ({
        form,
        // Read before Calx starts, as it changes empty fields
        initial: readValues(form, true),
        // The saved calculator that is open, as { id, name }
        saved: null
    }));

    // After frontend.js has started the calculators
    jQuery(() => {
        forms.forEach(calculator => {
            calculator.form.addEventListener('click', event => {
                const button = event.target.closest('.calxiform-button');
                if (button) actions[button.dataset.action](calculator, button);
            });
        });

        restorePending();
        openSaved();
    });

    const actions = {
        reset(calculator) {
            fillValues(calculator, {});
            calculator.saved = null;
        },

        save(calculator) {
            openSaveDialog(calculator);
        },

        async print({ form }, button) {
            const { title, paper, orientation } = button.dataset;
            button.disabled = true;

            try {
                for (const url of settings.pdfScripts) await loadScript(url);
                await new CalxiFormPdfRenderer(form, { title, paper, orientation, readField }).save();
                calxiformTrack(form, 'printed');
            } catch (error) {
                console.error('CalxiForm: print', error);
                openDialog('Print', 'The PDF could not be made. Try it again.');
            } finally {
                button.disabled = false;
            }
        }
    };

    /* ---------- Values ---------- */

    /**
     * Values by component ID. Radio buttons and checkboxes have a list with the checked options
     * @param {HTMLFormElement} form
     * @param {boolean} standard - The values of a new page, not the current ones
     */
    function readValues(form, standard = false) {
        const values = {};

        form.querySelectorAll('[data-id]').forEach(field => {
            const id = field.dataset.id;

            if (field.type === 'hidden') {
                values[id] = Array.from(field.closest('.calxiform-choices').querySelectorAll('input:not([type="hidden"])'))
                    .filter(input => standard ? input.defaultChecked : input.checked)
                    .map(input => input.value);
            } else if (standard && field.options) {
                const option = Array.from(field.options).find(option => option.defaultSelected) || field.options[0];
                values[id] = option ? option.value : '';
            } else {
                values[id] = standard ? field.defaultValue : field.value;
            }
        });

        return values;
    }

    /**
     * Fill in the calculator. Fields without a value get the one of a new page
     */
    function fillValues({ form, initial }, values) {
        form.querySelectorAll('[data-id]').forEach(field => {
            const id = field.dataset.id;
            const value = id in values ? values[id] : initial[id];

            if (field.type === 'hidden') {
                const group = field.closest('.calxiform-choices');
                group.querySelectorAll('input:not([type="hidden"])').forEach(input => {
                    input.checked = value.includes(input.value);
                });
                group.dispatchEvent(new Event('change', { bubbles: true }));
            } else {
                field.value = value;
                field.dispatchEvent(new Event('input', { bubbles: true }));
                field.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }

    /**
     * Label and value of a field or result as the visitor sees them
     * @param {HTMLElement} field - Element with the class calxiform-field
     */
    function readField(field) {
        const label = field.querySelector('.calxiform-label')?.firstChild.textContent.trim() || '';
        const result = field.querySelector('.calxiform-result');
        const group = field.querySelector('.calxiform-choices');
        const input = field.querySelector('[data-id]');

        if (result) {
            return { label, text: result.textContent };
        }

        if (group) {
            const checked = Array.from(group.querySelectorAll('input:checked'), getChoiceLabel);
            // A single checkbox has its label next to it
            return label || group.querySelectorAll('.calxiform-choice').length > 1
                ? { label, text: checked.join(', ') }
                : { label: getChoiceLabel(group.querySelector('.calxiform-choice input')), text: checked.length ? 'Yes' : 'No' };
        }

        let text = input.value;
        if (input.options) {
            text = input.selectedOptions[0]?.textContent || '';
        } else if (input.type === 'date' && text) {
            text = new Date(text + 'T00:00').toLocaleDateString(undefined, { dateStyle: 'long' });
        }

        const symbol = field.querySelector('.calxiform-currency-symbol');
        if (symbol && text) {
            text = symbol.nextElementSibling ? symbol.textContent + ' ' + text : text + ' ' + symbol.textContent;
        }

        return { label, text };
    }

    function getChoiceLabel(input) {
        return input.closest('.calxiform-choice').textContent.trim();
    }

    /* ---------- Saving ---------- */

    async function request(action, data) {
        const body = new URLSearchParams({ action, _ajax_nonce: settings.nonce, ...data });
        const response = await fetch(settings.ajaxUrl, { method: 'POST', credentials: 'same-origin', body });
        const result = await response.json().catch(() => null);

        if (!result?.success) {
            // WordPress answers -1 when the page is too old, or the visitor has logged out
            throw new Error(typeof result?.data === 'string' ? result.data : 'Load the page again and log in to save.');
        }

        return result.data;
    }

    function openSaveDialog(calculator) {
        const { form, saved } = calculator;

        if (!form.dataset.calculator) {
            openDialog('Save', 'Visitors can save here on the site. A preview can\'t be saved.');
            return;
        }

        if (!settings.nonce) {
            const dialog = openDialog('Save', 'Log in to save this calculator. Your values are kept.');
            addButton(dialog, 'Log in', true, () => {
                sessionStorage.setItem(PENDING, JSON.stringify({ calculator: form.dataset.calculator, values: readValues(form) }));
                location.href = settings.loginUrl + (settings.loginUrl.includes('?') ? '&' : '?')
                    + 'redirect_to=' + encodeURIComponent(location.href);
            });
            return;
        }

        const dialog = openDialog('Save');
        const body = dialog.querySelector('.calxiform-save-body');
        body.innerHTML = '<label>Name <input type="text" class="calxiform-input" maxlength="200"></label><p role="alert"></p>';

        const input = body.querySelector('input');
        input.value = saved ? saved.name : form.dataset.name + ', ' + new Date().toLocaleDateString(undefined, { dateStyle: 'medium' });
        input.select();

        const save = async id => {
            const buttons = dialog.querySelectorAll('button');
            buttons.forEach(button => { button.disabled = true; });

            try {
                calculator.saved = await request('calxiform_save_values', {
                    calculator: form.dataset.calculator,
                    id,
                    name: input.value.trim(),
                    url: getPageUrl(),
                    data: JSON.stringify({ values: readValues(form), summary: readSummary(form) })
                });
                dialog.close();
                showSaved(calculator.saved.name);
            } catch (error) {
                body.querySelector('[role="alert"]').textContent = error.message;
                buttons.forEach(button => { button.disabled = false; });
            }
        };

        if (saved) {
            addButton(dialog, 'Save as new', false, () => save(0));
            addButton(dialog, 'Save changes', true, () => save(saved.id));
        } else {
            addButton(dialog, 'Save', true, () => save(0));
        }

        input.addEventListener('keydown', event => {
            if (event.key === 'Enter') dialog.querySelector('.calxiform-button-primary').click();
        });
    }

    function showSaved(name) {
        const dialog = openDialog('Saved', '"' + name + '" is saved. You find it under ');
        const link = document.createElement('a');
        link.href = settings.savedUrl;
        link.textContent = 'My saved calculators';
        dialog.querySelector('.calxiform-save-body p').append(link, '.');
    }

    /**
     * What the lists of saved calculators show
     */
    function readSummary(form) {
        return Array.from(form.querySelectorAll('.calxiform-field:not(.calxiform-field-table, .calxiform-field-chart)'), readField);
    }

    /**
     * Address of this page, without the saved calculator that is open
     */
    function getPageUrl() {
        const url = new URL(location.href);
        url.searchParams.delete('calxiform_saved');
        url.hash = '';
        return url.href;
    }

    function findCalculator(id) {
        return forms.find(({ form }) => form.dataset.calculator === String(id));
    }

    /**
     * Fill in the values from before the login
     */
    function restorePending() {
        const pending = JSON.parse(sessionStorage.getItem(PENDING) || 'null');
        const calculator = pending && findCalculator(pending.calculator);

        if (calculator) {
            sessionStorage.removeItem(PENDING);
            fillValues(calculator, pending.values);
            if (settings.nonce) openSaveDialog(calculator);
        }
    }

    /**
     * Open the saved calculator in the address of the page
     */
    async function openSaved() {
        const id = new URLSearchParams(location.search).get('calxiform_saved');
        if (!id) return;

        if (!settings.nonce) {
            const dialog = openDialog('Saved calculator', 'Log in to open this saved calculator.');
            addButton(dialog, 'Log in', true, () => {
                location.href = settings.loginUrl + (settings.loginUrl.includes('?') ? '&' : '?')
                    + 'redirect_to=' + encodeURIComponent(location.href);
            });
            return;
        }

        try {
            const saved = await request('calxiform_get_values', { id });
            const calculator = findCalculator(saved.calculator);
            if (!calculator) throw new Error('The calculator is no longer on this page.');

            fillValues(calculator, saved.values);
            // An administrator can open those of others, and saves them as new
            calculator.saved = saved.own ? { id: saved.id, name: saved.name } : null;
            calculator.form.scrollIntoView({ block: 'center' });
        } catch (error) {
            openDialog('Saved calculator', error.message);
        }
    }

    /* ---------- Dialog ---------- */

    function openDialog(title, text = '') {
        const dialog = document.createElement('dialog');
        dialog.className = 'calxiform-save-dialog';
        dialog.innerHTML = '<h2></h2><div class="calxiform-save-body"><p></p></div><div class="calxiform-buttons calxiform-buttons-right"></div>';
        dialog.querySelector('h2').textContent = title;
        dialog.querySelector('p').textContent = text;
        document.body.append(dialog);

        addButton(dialog, 'Close', false, () => dialog.close());
        dialog.addEventListener('close', () => dialog.remove());
        dialog.showModal();

        return dialog;
    }

    function addButton(dialog, label, isPrimary, onClick) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'calxiform-button calxiform-button-' + (isPrimary ? 'primary' : 'secondary');
        button.textContent = label;
        button.addEventListener('click', onClick);
        dialog.querySelector('.calxiform-buttons').append(button);
    }

    function loadScript(url) {
        if (document.querySelector('script[data-calxiform-loaded="' + CSS.escape(url) + '"]')) return Promise.resolve();

        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            script.onload = () => {
                script.dataset.calxiformLoaded = url;
                resolve();
            };
            script.onerror = () => reject(new Error('Not loaded: ' + url));
            document.head.append(script);
        });
    }
})(window.calxiformFrontend);

/**
 * SettingsModal - Variables, named ranges, functions and circular references of a calculator
 */

import { SettingsDialog } from './SettingsDialog.js';
import { DOMUtils } from '../utils/DOMUtils.js';
import { ValidationUtils } from '../utils/ValidationUtils.js';
import { renderList, attachLists, readLists } from '../utils/ListField.js';

const VARIABLE_COLUMNS = [
    { key: 'name', label: 'Name' },
    { key: 'value', label: 'Value or =formula' }
];

const RANGE_COLUMNS = [
    { key: 'name', label: 'Name' },
    { key: 'range', label: 'Cells or fields' }
];

const FUNCTION_COLUMNS = [
    { key: 'name', label: 'Name' },
    { key: 'params', label: 'Inputs, as price, percent' },
    { key: 'body', label: 'JavaScript', type: 'code' }
];

const CIRCULAR_MODES = {
    once: 'Calculate once',
    settle: 'Repeat until the results settle',
    until: 'Repeat until a condition is met'
};

export class SettingsModal extends SettingsDialog {
    /**
     * @param {CalxBuilder} builder - Holds the settings
     */
    constructor(builder) {
        super('calxiform-settings-modal', 'Formula Settings');
        this.builder = builder;
    }

    open() {
        const { variables, ranges, functions, circular } = this.builder.settings;
        const canEditFunctions = window.calxiformAdmin?.canEditFunctions !== false;
        const modes = Object.entries(CIRCULAR_MODES).map(([value, label]) =>
            `<option value="${value}" ${value === circular.mode ? 'selected' : ''}>${label}</option>`);

        const section = (title, help, content) => `
            <section class="calxiform-settings-section">
                <h3 class="calxiform-field-group-title">${title}</h3>
                <p class="calxiform-field-help">${help}</p>
                ${content}
            </section>
        `;

        this.body.innerHTML = [
            section('Variables',
                'Values that formulas use by name. A value can be a number, a text or a formula, such as <code>=price * quantity</code>.',
                renderList('variables', VARIABLE_COLUMNS, variables, 'Add Variable')),

            section('Named Ranges',
                'One name for several cells, such as <code>T1_B1:T1_B4</code> or <code>housing, food</code>. Use it as <code>SUM(costs)</code>.',
                renderList('ranges', RANGE_COLUMNS, ranges, 'Add Range')),

            section('Custom Functions', canEditFunctions
                ? 'JavaScript for your own functions, such as <code>price * (1 - percent)</code>. Use <code>return</code> if it has more than one line. Cells of a range are given as an array.'
                : 'Your account can use these functions, but not change them.',
            `<fieldset class="calxiform-list-functions" ${canEditFunctions ? '' : 'disabled'}>
                ${renderList('functions', FUNCTION_COLUMNS, functions, 'Add Function')}
            </fieldset>`),

            section('Circular References',
                'What to do with formulas that depend on each other.',
                `<div class="calxiform-settings-circular">
                    <label>Calculation <select name="mode">${modes.join('')}</select></label>
                    <label data-modes="settle until">Stop after rounds
                        <input type="number" name="maxIterations" min="1" value="${circular.maxIterations}"></label>
                    <label data-modes="settle">Settled when changes are at most
                        <input type="number" name="maxChange" min="0" step="any" value="${circular.maxChange}"></label>
                    <label data-modes="until">Stop when
                        <input type="text" name="stopWhen" placeholder="balance >= 5000" value="${DOMUtils.escapeHtml(circular.stopWhen)}"></label>
                </div>`)
        ].join('');

        // The code editors stay blank when they are created while hidden
        this.show();
        attachLists(this.body);

        const mode = this.field('mode');
        const showFields = () => this.body.querySelectorAll('[data-modes]').forEach(label => {
            label.hidden = !label.dataset.modes.split(' ').includes(mode.value);
        });
        mode.addEventListener('change', showFields);
        showFields();
    }

    save() {
        const settings = {
            ...this.builder.settings,
            ...readLists(this.body),
            circular: {
                mode: this.field('mode').value,
                maxIterations: parseInt(this.field('maxIterations').value) || 100,
                maxChange: parseFloat(this.field('maxChange').value) || 0,
                stopWhen: this.field('stopWhen').value.trim()
            }
        };

        const error = this.findError(settings);
        if (error) {
            DOMUtils.showNotification(error, 'error');
            return;
        }

        this.builder.settings = settings;
        this.close();
        DOMUtils.showNotification('Settings updated. Save the calculator to keep them.', 'success');
    }

    /**
     * Check the settings
     * @returns {string|undefined} Message for the user
     */
    findError({ variables, ranges, functions, circular }) {
        const used = new Set();
        this.builder.components.forEach(({ config }) => [config.name, config.address]
            .forEach(text => text && used.add(text.toLowerCase())));

        for (const { name } of [...variables, ...ranges]) {
            if (!ValidationUtils.isFormulaName(name)) return `"${name}" can't be used as a name. ${ValidationUtils.NAME_RULE}`;
            if (used.has(name.toLowerCase())) return `The name "${name}" is used twice`;
            used.add(name.toLowerCase());
        }

        const incomplete = variables.find(item => !item.value) || ranges.find(item => !item.range);
        if (incomplete) return `"${incomplete.name}" is empty`;

        const functionNames = new Set();
        for (const { name, params, body } of functions) {
            if (!ValidationUtils.isFormulaName(name)) return `"${name}" can't be used as a function name. ${ValidationUtils.NAME_RULE}`;
            if (functionNames.has(name.toLowerCase())) return `The function "${name}" exists twice`;
            functionNames.add(name.toLowerCase());
            if (!body) return `The function "${name}" is empty`;

            try {
                // Only checks the syntax, nothing is run
                new Function(...params.split(',').filter(param => param.trim()), /\breturn\b/.test(body) ? body : `return (${body});`);
            } catch (error) {
                return `The function "${name}" has an error: ${error.message}`;
            }
        }

        if (circular.mode === 'until' && !circular.stopWhen) return 'Enter the condition that stops the circular reference';
    }
}

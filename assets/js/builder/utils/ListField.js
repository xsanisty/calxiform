/**
 * ListField - Rows of fields that can be added and removed, such as the options of a select
 *
 * A column has a key, a label and optionally: type ('text', 'select' or 'code') and options.
 */

import { DOMUtils } from './DOMUtils.js';
import { createCodeEditor } from './CodeEditor.js';

export const OPTION_COLUMNS = [
    { key: 'label', label: 'Label' },
    { key: 'value', label: 'Value' }
];

// The presets are styled in assets/css/frontend.css
export const CONDITION_COLUMNS = [
    {
        key: 'operator', label: 'If the value is', type: 'select', options: [
            ['<', 'less than'],
            ['<=', 'at most'],
            ['>', 'more than'],
            ['>=', 'at least'],
            ['=', 'equal to'],
            ['!=', 'not equal to'],
            ['contains', 'a text with']
        ]
    },
    { key: 'value', label: 'Value or =formula' },
    {
        key: 'preset', label: 'Show it as', type: 'select', options: [
            ['good', 'Good (green)'],
            ['warning', 'Warning (yellow)'],
            ['bad', 'Bad (red)'],
            ['info', 'Info (blue)'],
            ['muted', 'Muted (gray)'],
            ['bold', 'Bold']
        ]
    }
];

function renderInput(column, value = '') {
    const attributes = `data-key="${column.key}" aria-label="${column.label}" placeholder="${column.label}"`;
    const text = DOMUtils.escapeHtml(value);

    if (column.type === 'select') {
        const options = column.options.map(([key, label]) =>
            `<option value="${DOMUtils.escapeHtml(key)}" ${key === value ? 'selected' : ''}>${label}</option>`);
        return `<select ${attributes}>${options.join('')}</select>`;
    }

    return column.type === 'code'
        ? `<textarea ${attributes} rows="3">${text}</textarea>`
        : `<input type="text" ${attributes} value="${text}">`;
}

function renderItem(columns, item = {}) {
    return `
        <div class="calxiform-list-item">
            ${columns.map(column => renderInput(column, item[column.key])).join('')}
            <button type="button" class="button calxiform-list-remove" title="Remove" aria-label="Remove">
                <span class="dashicons dashicons-trash"></span>
            </button>
        </div>
    `;
}

/**
 * HTML of a list
 * @param {string} name - Setting that holds the list
 * @param {Array<Object>} columns - Fields of a row
 * @param {Array<Object>} items - Current rows
 * @param {string} addText - Text of the button
 */
export function renderList(name, columns, items, addText) {
    return `
        <div class="calxiform-list" data-list="${name}">
            <div class="calxiform-list-items">${(items || []).map(item => renderItem(columns, item)).join('')}</div>
            <button type="button" class="button calxiform-list-add">${addText}</button>
            <template>${renderItem(columns)}</template>
        </div>
    `;
}

function createCodeEditors(element) {
    return Array.from(element.querySelectorAll('textarea'), textarea =>
        createCodeEditor(textarea, { screenReaderLabel: textarea.placeholder }));
}

/**
 * Make the buttons and code editors of the lists work
 * @param {HTMLElement} container - Element with lists, it has to be visible
 */
export function attachLists(container) {
    container.querySelectorAll('.calxiform-list').forEach(list => {
        createCodeEditors(list.querySelector('.calxiform-list-items'));

        list.addEventListener('click', event => {
            if (event.target.closest('.calxiform-list-remove')) {
                event.target.closest('.calxiform-list-item').remove();
            } else if (event.target.closest('.calxiform-list-add')) {
                const items = list.querySelector('.calxiform-list-items');
                items.append(list.querySelector('template').content.cloneNode(true));
                createCodeEditors(items.lastElementChild);
                items.lastElementChild.querySelector('input, textarea').focus();
            }
        });
    });
}

/**
 * Read the lists, without rows that have no text
 * @param {HTMLElement} container - Element with lists
 * @returns {Object} Rows by setting
 */
export function readLists(container) {
    const lists = {};

    container.querySelectorAll('.calxiform-list').forEach(list => {
        lists[list.dataset.list] = Array.from(list.querySelectorAll('.calxiform-list-items > .calxiform-list-item'))
            .filter(item => Array.from(item.querySelectorAll('input, textarea')).some(field => field.value.trim()))
            .map(item => Object.fromEntries(
                Array.from(item.querySelectorAll('[data-key]'), field => [field.dataset.key, field.value.trim()])
            ));
    });

    return lists;
}

/**
 * ListField - Rows of fields that can be added and removed, such as the options of a select
 *
 * A column has a key, a label and optionally: type ('text' or 'select') and options.
 */

import { DOMUtils } from './DOMUtils.js';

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

/**
 * Conditions that can also hide, for what the visitor does not fill in
 * @param {string} text - Text of the option
 */
export function conditionsWithHide(text) {
    return CONDITION_COLUMNS.map(column => column.key === 'preset'
        ? { ...column, options: [...column.options, ['hide', text]] }
        : column);
}

function renderInput(column, value = '') {
    const attributes = `data-key="${column.key}" aria-label="${column.label}" placeholder="${column.label}"`;
    const text = DOMUtils.escapeHtml(value);

    if (column.type === 'select') {
        const options = column.options.map(([key, label]) =>
            `<option value="${DOMUtils.escapeHtml(key)}" ${key === value ? 'selected' : ''}>${label}</option>`);
        return `<select ${attributes}>${options.join('')}</select>`;
    }

    return `<input type="text" ${attributes} value="${text}">`;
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

/**
 * Make the buttons of the lists work
 * @param {HTMLElement} container - Element with lists
 */
export function attachLists(container) {
    container.querySelectorAll('.calxiform-list').forEach(list => {
        list.addEventListener('click', event => {
            if (event.target.closest('.calxiform-list-remove')) {
                event.target.closest('.calxiform-list-item').remove();
            } else if (event.target.closest('.calxiform-list-add')) {
                const items = list.querySelector('.calxiform-list-items');
                items.append(list.querySelector('template').content.cloneNode(true));
                items.lastElementChild.querySelector('input').focus();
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
            .filter(item => Array.from(item.querySelectorAll('input')).some(field => field.value.trim()))
            .map(item => Object.fromEntries(
                Array.from(item.querySelectorAll('[data-key]'), field => [field.dataset.key, field.value.trim()])
            ));
    });

    return lists;
}

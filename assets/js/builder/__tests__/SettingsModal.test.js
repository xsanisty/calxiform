/**
 * Formula settings, and the lists they share with the edit dialog
 */

import { jest } from '@jest/globals';
import { CalxBuilder } from '../core/CalxBuilder.js';
import { SettingsModal } from '../editor/SettingsModal.js';
import { EditorModal } from '../editor/EditorModal.js';
import { SelectComponent } from '../components/SelectionComponents.js';
import { TableComponent } from '../components/AdvancedComponents.js';
import { DOMUtils } from '../utils/DOMUtils.js';

const settings = {
    labelPosition: 'left',
    variables: [{ name: 'tax', value: '0.1' }],
    ranges: [{ name: 'costs', range: 'T1_B1:T1_B4' }],
    functions: [{ name: 'DISCOUNT', params: 'price, percent', body: 'price * (1 - percent)' }],
    circular: { mode: 'until', maxIterations: 50, maxChange: 0.01, stopWhen: 'IF(a="x", TRUE, FALSE)' }
};

describe('Formula settings', () => {
    let builder, modal;

    beforeEach(() => {
        document.body.innerHTML = '<div id="canvas"></div>';
        jest.spyOn(console, 'log').mockImplementation(() => {});
        DOMUtils.showNotification = jest.fn();
        builder = new CalxBuilder({ canvasSelector: '#canvas', drawerSelector: '#drawer' });
        builder.loadConfiguration({ components: [{ id: 'comp-1', type: 'number', name: 'price' }], settings });
        modal = new SettingsModal(builder);
        modal.open();
    });

    afterEach(() => jest.restoreAllMocks());

    const list = name => modal.body.querySelector(`[data-list="${name}"]`);

    test('are the same after opening and saving', () => {
        modal.save();
        expect(builder.settings).toEqual(settings);
        expect(modal.isOpen()).toBe(false);
    });

    test('rows can be added and removed, empty rows are left out', () => {
        list('variables').querySelector('.calxiform-list-add').click();
        list('variables').querySelector('.calxiform-list-add').click();
        const [, added] = list('variables').querySelectorAll('.calxiform-list-item');
        added.querySelector('[data-key="name"]').value = 'total';
        added.querySelector('[data-key="value"]').value = '=price * 2';
        list('ranges').querySelector('.calxiform-list-remove').click();
        modal.save();

        expect(builder.settings.variables).toEqual([...settings.variables, { name: 'total', value: '=price * 2' }]);
        expect(builder.settings.ranges).toEqual([]);
    });

    test('stay as they were after Cancel', () => {
        list('variables').querySelector('.calxiform-list-remove').click();
        modal.modal.querySelector('.calxiform-settings-cancel').click();
        expect(builder.settings.variables).toEqual(settings.variables);
    });

    test.each([
        ['a name of a field', 'variables', 'name', 'Price', 'used twice'],
        ['a name with a space', 'ranges', 'name', 'my costs', "can't be used"],
        ['a variable without a value', 'variables', 'value', '', 'is empty'],
        ['a function with a mistake', 'functions', 'body', 'price * (', 'has an error']
    ])('do not accept %s', (what, name, key, value, message) => {
        list(name).querySelector(`[data-key="${key}"]`).value = value;
        modal.save();

        expect(DOMUtils.showNotification).toHaveBeenCalledWith(expect.stringContaining(message), 'error');
        expect(modal.isOpen()).toBe(true);
        expect(builder.settings).toEqual(settings);
    });
});

describe('Lists in the edit dialog', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        DOMUtils.showNotification = jest.fn();
    });

    test('options can be added, the value is the label if it is empty', () => {
        const onSave = jest.fn();
        new EditorModal().open(new SelectComponent({ id: 'comp-1', name: 'size', options: [{ label: '3" pipe', value: '3' }] }), onSave);

        document.querySelector('[data-list="options"] .calxiform-list-add').click();
        document.querySelectorAll('[data-list="options"] [data-key="label"]')[1].value = 'Large';
        document.querySelector('.calxiform-modal-save').click();

        expect(onSave.mock.calls[0][0].options).toEqual([{ label: '3" pipe', value: '3' }, { label: 'Large', value: 'Large' }]);
    });

    test('a table cell keeps its formula and conditions', () => {
        const cell = { formula: 'IF(a="x", 1, 2)', conditions: [{ operator: '<', value: '0', preset: 'bad' }] };
        const onSave = jest.fn();
        new EditorModal().open(new TableComponent({ id: 'comp-1', rows: 1, cols: 1, cells: { T1_A1: cell } }), onSave);

        document.querySelector('#calxiform-edit-modal td').click();
        document.querySelector('.calxiform-cell-save').click();
        document.querySelector('.calxiform-modal-save').click();

        expect(onSave.mock.calls[0][0].cells.T1_A1).toMatchObject(cell);
    });
});

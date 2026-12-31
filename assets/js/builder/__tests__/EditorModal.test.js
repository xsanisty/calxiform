/**
 * Edit dialog, saving and canceling
 */

import { jest } from '@jest/globals';
import { EditorModal } from '../editor/EditorModal.js';
import { TableComponent } from '../components/AdvancedComponents.js';
import { DOMUtils } from '../utils/DOMUtils.js';

describe('EditorModal', () => {
    let modal, table, onSave;

    beforeEach(() => {
        document.body.innerHTML = '';
        DOMUtils.showNotification = jest.fn();
        modal = new EditorModal();
        table = new TableComponent({ id: 'comp-1', rows: 1, cols: 1, cells: { T1_A1: { text: 'old' } } });
        onSave = jest.fn();
        modal.open(table, onSave);

        // Edit the cell as a user does
        document.querySelector('#calxiform-edit-modal td').click();
        document.querySelector('.calxiform-cell-text').value = 'new';
    });

    const escape = target => target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const saveCell = () => document.querySelector('.calxiform-cell-save').click();

    test.each([
        ['Cancel', () => document.querySelector('.calxiform-modal-cancel').click()],
        ['the close button', () => document.querySelector('.calxiform-edit-modal-close').click()],
        ['Escape', () => escape(document)]
    ])('drops the changed cells with %s', (name, close) => {
        saveCell();
        close();

        expect(modal.isOpen()).toBe(false);
        expect(onSave).not.toHaveBeenCalled();
        expect(table.config.cells.T1_A1.text).toBe('old');
    });

    test('passes the changed cells on with Save', () => {
        saveCell();
        modal.save();

        expect(onSave.mock.calls[0][0].cells.T1_A1.text).toBe('new');
        expect(onSave.mock.calls[0][0].cells.T1_A1).not.toHaveProperty('format');
    });

    test('a cell can have a number format', () => {
        document.querySelector('.calxiform-cell-format').value = 'currency';
        document.querySelector('.calxiform-cell-decimals').value = '0';
        document.querySelector('.calxiform-cell-currency').value = '€';
        saveCell();
        modal.save();

        expect(onSave.mock.calls[0][0].cells.T1_A1).toMatchObject({ format: 'currency', decimals: 0, currencySymbol: '€' });
    });

    test('a cell can hide its row', () => {
        document.querySelector('.calxiform-cell-editor-modal .calxiform-list-add').click();
        const condition = document.querySelector('.calxiform-cell-editor-modal .calxiform-list-items .calxiform-list-item');
        condition.querySelector('[data-key="operator"]').value = '=';
        condition.querySelector('[data-key="value"]').value = '0';
        condition.querySelector('[data-key="preset"]').value = 'hide';
        saveCell();
        modal.save();

        expect(onSave.mock.calls[0][0].cells.T1_A1.conditions).toEqual([{ operator: '=', value: '0', preset: 'hide' }]);
    });

    test('Escape in a cell closes only the cell', () => {
        escape(document.querySelector('.calxiform-cell-text'));

        expect(document.querySelector('.calxiform-cell-editor-modal')).toBeNull();
        expect(modal.isOpen()).toBe(true);
    });
});

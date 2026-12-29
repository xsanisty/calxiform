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
        document.querySelector('#wpcalx-edit-modal td').click();
        document.querySelector('.wpcalx-cell-text').value = 'new';
    });

    const escape = target => target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const saveCell = () => document.querySelector('.wpcalx-cell-save').click();

    test.each([
        ['Cancel', () => document.querySelector('.wpcalx-modal-cancel').click()],
        ['the close button', () => document.querySelector('.wpcalx-edit-modal-close').click()],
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
    });

    test('Escape in a cell closes only the cell', () => {
        escape(document.querySelector('.wpcalx-cell-text'));

        expect(document.querySelector('.wpcalx-cell-editor-modal')).toBeNull();
        expect(modal.isOpen()).toBe(true);
    });
});

/**
 * Saving and loading a calculator
 */

import { jest } from '@jest/globals';
import { CalxBuilder } from '../core/CalxBuilder.js';
import { ConfigurationManager } from '../core/ConfigurationManager.js';
import { DragDropManager } from '../core/DragDropManager.js';
import { DOMUtils } from '../utils/DOMUtils.js';

const components = [
    { id: 'comp-1', type: 'number', name: 'price' },
    {
        id: 'comp-2', type: 'row', columns: 2, components: [
            { id: 'comp-3', type: 'text', name: 'left', column: 0 },
            {
                id: 'comp-4', type: 'section', title: 'Inside', column: 1, components: [
                    { id: 'comp-5', type: 'number', name: 'deep' }
                ]
            }
        ]
    },
    { id: 'comp-6', type: 'table', cells: {} }
];

const ids = list => list.map(c => c.components ? [c.id, ids(c.components)] : c.id);

describe('Saving', () => {
    let builder, manager, request;

    beforeEach(() => {
        document.body.innerHTML = `
            <input id="calxiform-calculator-name" value="It's a loan">
            <input id="calxiform-calculator-shortcode" value="loan">
            <textarea id="calxiform-calculator-description">About loans</textarea>
            <div id="canvas"></div>`;

        DOMUtils.showNotification = jest.fn();
        jest.spyOn(console, 'error').mockImplementation(() => {});
        jest.spyOn(console, 'log').mockImplementation(() => {});
        window.calxiformAdmin = { ajaxUrl: '/ajax', nonce: 'abc' };
        jQuery.ajax = jest.fn(options => {
            request = options;
            options.success({ success: true, data: { id: 5 } });
        });

        builder = new CalxBuilder({ canvasSelector: '#canvas', drawerSelector: '#drawer' });
        manager = new ConfigurationManager(builder);
        manager.calculatorId = 5;
        builder.loadConfiguration({ components });
        manager.markClean();
    });

    afterEach(() => jest.restoreAllMocks());

    test('sends what WordPress expects', async () => {
        await manager.save();

        expect(request.url).toBe('/ajax');
        expect(request.data).toMatchObject({
            action: 'calxiform_save_calculator', nonce: 'abc', id: 5,
            name: "It's a loan", shortcode: 'loan', description: 'About loans'
        });
    });

    test('a loaded calculator is saved unchanged', async () => {
        await manager.save();
        expect(JSON.parse(request.data.config)).toEqual({ settings: builder.settings, components });
    });

    test('saves the order and the place shown on the canvas', () => {
        const element = id => document.querySelector(`[data-component-id="${id}"]`);
        document.querySelector('#canvas').prepend(element('comp-6'));
        element('comp-3').before(element('comp-1'));

        const saved = builder.buildConfiguration().components;
        expect(ids(saved)).toEqual(['comp-6', ['comp-2', ['comp-1', 'comp-3', ['comp-4', ['comp-5']]]]]);
        expect(saved[1].components.map(c => c.column)).toEqual([0, 0, 1]);
    });

    test('keeps the components of a row when its columns change', () => {
        const columns = () => builder.buildConfiguration().components[1].components.map(c => [c.id, c.column]);

        builder.updateComponent('comp-2', { columns: '3' });
        expect(columns()).toEqual([['comp-3', 0], ['comp-4', 1]]);

        builder.updateComponent('comp-2', { columns: '1' });
        expect(columns()).toEqual([['comp-3', 0], ['comp-4', 0]]);
    });

    test('a component dropped next to another one is added once, in that place', () => {
        const target = document.querySelector('[data-component-id="comp-2"]');
        new DragDropManager(builder).addComponent('row', document.querySelector('#canvas'), target);

        expect(builder.buildConfiguration().components.map(c => c.id)).toEqual(['comp-1', 'comp-7', 'comp-2', 'comp-6']);
    });

    test('does not reuse the ID of a loaded component', () => {
        expect(builder.addComponent('text').id).toBe('comp-7');
    });

    test('knows when there are unsaved changes', async () => {
        document.querySelector('#canvas .calxiform-component').style.width = '10px';
        expect(manager.hasDirtyChanges()).toBe(false);

        builder.updateComponent('comp-1', { name: 'cost' });
        expect(manager.hasDirtyChanges()).toBe(true);

        await manager.save();
        expect(manager.hasDirtyChanges()).toBe(false);

        document.querySelector('#calxiform-calculator-name').value = 'Other';
        expect(manager.hasDirtyChanges()).toBe(true);
    });

    test('changes made during a save stay unsaved', async () => {
        jQuery.ajax = options => {
            builder.addComponent('text');
            options.success({ success: true, data: { id: 5 } });
        };

        await manager.save();
        expect(manager.hasDirtyChanges()).toBe(true);
    });

    test('shows the message of WordPress and keeps the changes unsaved', async () => {
        jQuery.ajax = options => options.success({ success: false, data: 'This shortcode already exists' });

        builder.addComponent('row');
        await expect(manager.save()).rejects.toThrow('This shortcode already exists');
        expect(manager.hasDirtyChanges()).toBe(true);
    });

    test('does not save without a name', async () => {
        document.querySelector('#calxiform-calculator-name').value = ' ';

        await expect(manager.save()).rejects.toThrow('Enter a name');
        expect(jQuery.ajax).not.toHaveBeenCalled();
    });
});

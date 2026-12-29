/**
 * Drag and drop
 */

import { jest } from '@jest/globals';
import { CalxBuilder } from '../core/CalxBuilder.js';
import { DragDropManager } from '../core/DragDropManager.js';
import { DOMUtils } from '../utils/DOMUtils.js';

const components = [
    { id: 'comp-1', type: 'text' },
    { id: 'comp-2', type: 'row', columns: 2, components: [{ id: 'comp-3', type: 'text', column: 0 }] },
    { id: 'comp-4', type: 'section', components: [{ id: 'comp-5', type: 'text' }] }
];

const get = id => document.querySelector(`[data-component-id="${id}"]`);
const ids = list => list.map(c => c.components ? [c.id, ids(c.components)] : c.id);

describe('DragDropManager', () => {
    let builder, manager;

    const fire = (element, type, clientY = 0) => {
        const event = new Event(type, { bubbles: true, cancelable: true });
        event.dataTransfer = { setData: jest.fn() };
        event.clientY = clientY;
        element.dispatchEvent(event);
        return event;
    };

    const drag = (from, to, y) => {
        fire(from, 'dragstart');
        fire(to, 'dragover', y);
        fire(to, 'drop', y);
        fire(from, 'dragend');
    };

    const layout = () => ids(builder.buildConfiguration().components);

    // jsdom has no layout: component N is 80px high and starts at N * 100
    const place = () => document.querySelectorAll('.calxiform-component').forEach(element => {
        const top = element.dataset.componentId.replace('comp-', '') * 100;
        element.getBoundingClientRect = () => ({ top, height: 80, bottom: top + 80, left: 0, width: 300 });
    });

    beforeEach(() => {
        document.body.innerHTML = `
            <div id="canvas"><div class="calxiform-canvas-empty"></div></div>
            <div id="drawer"></div>`;

        jest.spyOn(console, 'log').mockImplementation(() => {});
        DOMUtils.showNotification = jest.fn();
        window.confirm = () => true;

        builder = new CalxBuilder({ canvasSelector: '#canvas', drawerSelector: '#drawer' });
        manager = new DragDropManager(builder);
        builder.loadConfiguration({ components });
        place();
    });

    afterEach(() => jest.restoreAllMocks());

    test('shows a line between two components', () => {
        fire(get('comp-1'), 'dragstart');
        const event = fire(document.querySelector('#canvas'), 'dragover', 390);

        expect(event.defaultPrevented).toBe(true);
        expect(manager.line.isConnected).toBe(true);
        expect(manager.line.style.top).toBe('340px');

        fire(get('comp-1'), 'dragend');
        expect(manager.line.isConnected).toBe(false);
        expect(document.querySelector('.calxiform-drop-target, .dragging')).toBeNull();
    });

    test('shows no line where the component already is', () => {
        fire(get('comp-2'), 'dragstart');
        fire(document.querySelector('#canvas'), 'dragover', 390);
        expect(manager.line.isConnected).toBe(false);
    });

    test('drops a component before or after another one', () => {
        drag(get('comp-4'), get('comp-1'), 110);
        expect(layout()).toEqual([['comp-4', ['comp-5']], 'comp-1', ['comp-2', ['comp-3']]]);

        drag(get('comp-4'), get('comp-1'), 170);
        expect(layout()).toEqual(['comp-1', ['comp-4', ['comp-5']], ['comp-2', ['comp-3']]]);
    });

    test('moves a component between containers', () => {
        drag(get('comp-5'), get('comp-3'), 310);
        expect(layout()).toEqual(['comp-1', ['comp-2', ['comp-5', 'comp-3']], ['comp-4', []]]);
        expect(get('comp-4').textContent).toContain('Drop components here');

        drag(get('comp-3'), get('comp-1'), 110);
        expect(layout()).toEqual(['comp-3', 'comp-1', ['comp-2', ['comp-5']], ['comp-4', []]]);
        expect(builder.getComponent('comp-2').getAllChildren().map(c => c.id)).toEqual(['comp-5']);
    });

    test('drops a container into another one, but not into itself', () => {
        drag(get('comp-4'), get('comp-2').querySelector('[data-slot="2"]'), 0);
        expect(layout()).toEqual(['comp-1', ['comp-2', ['comp-3', ['comp-4', ['comp-5']]]]]);

        drag(get('comp-2'), get('comp-5'), 0);
        expect(get('comp-2').contains(get('comp-5'))).toBe(true);
        expect(builder.buildConfiguration().components.length).toBe(2);
    });

    test('adds a component from the drawer', () => {
        drag(document.querySelector('#drawer [data-type="number"]'), get('comp-5'), 510);
        expect(layout()[2]).toEqual(['comp-4', ['comp-6', 'comp-5']]);
    });

    test('ignores other things that are dragged, such as files', () => {
        expect(fire(document.querySelector('#canvas'), 'dragover').defaultPrevented).toBe(false);
    });

    test('shows the empty state again without components', () => {
        const isEmpty = () => !!document.querySelector('.calxiform-canvas-empty');
        expect(isEmpty()).toBe(false);

        ['comp-1', 'comp-2', 'comp-4'].forEach(id => builder.deleteComponent(id));
        expect(isEmpty()).toBe(true);
    });
});

/**
 * Calculator settings, and the settings that fields have in common
 */

import { jest } from '@jest/globals';
import { CalxBuilder } from '../core/CalxBuilder.js';
import { ConfigurationManager } from '../core/ConfigurationManager.js';
import { CalculatorSettingsModal } from '../editor/CalculatorSettingsModal.js';
import { NumberComponent, CurrencyComponent, SliderComponent } from '../components/InputComponents.js';
import { SelectComponent, RadioComponent, CheckboxComponent } from '../components/SelectionComponents.js';
import { TextComponent, DateComponent } from '../components/InputComponents.js';
import { ParagraphComponent } from '../components/LayoutComponents.js';
import { DOMUtils } from '../utils/DOMUtils.js';
import { ValidationUtils } from '../utils/ValidationUtils.js';

describe('Calculator settings', () => {
    const saved = { name: 'My "loan"', shortcode: 'loan', description: 'Two\nlines' };
    let configManager, modal;

    beforeEach(() => {
        document.body.innerHTML = `
            <span id="calxiform-calculator-title"></span>
            <div id="canvas"></div>
            <input type="hidden" id="calxiform-calculator-name">
            <input type="hidden" id="calxiform-calculator-shortcode">
            <textarea id="calxiform-calculator-description"></textarea>
        `;
        jest.spyOn(console, 'log').mockImplementation(() => {});
        DOMUtils.showNotification = jest.fn();
        configManager = new ConfigurationManager(new CalxBuilder({ canvasSelector: '#canvas', drawerSelector: '#drawer' }));
        configManager.writeSettings(saved);
        configManager.markClean();
        modal = new CalculatorSettingsModal(configManager);
        modal.open();
    });

    afterEach(() => jest.restoreAllMocks());

    test('are the same after opening and saving', () => {
        modal.save();
        expect(configManager.readSettings()).toEqual(saved);
        expect(configManager.hasDirtyChanges()).toBe(false);
    });

    test('are changed by Save Settings', () => {
        modal.field('name').value = 'Car loan';
        modal.field('labelPosition').value = 'floating';
        modal.save();

        expect(configManager.readSettings().name).toBe('Car loan');
        expect(document.getElementById('calxiform-calculator-title').textContent).toBe('Car loan');
        expect(configManager.getConfig().settings.labelPosition).toBe('floating');
        expect(configManager.hasDirtyChanges()).toBe(true);
    });

    test('stay as they were after Cancel', () => {
        modal.field('name').value = 'Car loan';
        modal.field('labelPosition').value = 'left';
        modal.modal.querySelector('.calxiform-settings-cancel').click();
        expect(configManager.hasDirtyChanges()).toBe(false);
    });

    test.each([['name', ' '], ['shortcode', ''], ['shortcode', 'my loan']])('do not accept the %s "%s"', (name, value) => {
        modal.field(name).value = value;
        modal.save();
        expect(modal.isOpen()).toBe(true);
        expect(configManager.readSettings()).toEqual(saved);
    });
});

describe('Increment', () => {
    test.each([[NumberComponent, 1], [CurrencyComponent, 0.01], [SliderComponent, 1]])('%p has it', (Component, standard) => {
        const value = config => new Component({ id: 'comp-1', ...config }).getEditorFields()
            .flatMap(group => group.fields).find(field => field.name === 'step').value;

        expect(value({})).toBe(standard);
        expect(value({ step: 250 })).toBe(250);
    });

    test('has to be more than 0', () => {
        const isValid = step => ValidationUtils.validateComponent({ id: 'comp-1', type: 'number', name: 'a', step }).valid;
        expect([undefined, 0.5, 0, -1].map(isValid)).toEqual([true, true, false, false]);
    });
});

describe('Cell address', () => {
    const builderWith = (components, settings) => {
        document.body.innerHTML = '<div id="canvas"></div>';
        jest.spyOn(console, 'log').mockImplementation(() => {});
        const builder = new CalxBuilder({ canvasSelector: '#canvas', drawerSelector: '#drawer' });
        builder.loadConfiguration({ components, settings });
        return builder;
    };

    test('is shown on the canvas, also after a change', () => {
        builderWith([{ id: 'comp-1', type: 'number', name: 'price', address: 'a1' }]);
        const component = document.querySelector('[data-component-id="comp-1"]');
        expect(component.querySelector('.calxiform-field-name').textContent).toBe('Name: price, Cell: A1');

        new NumberComponent({ id: 'comp-1' }).onUpdate(component, {}, { address: 'B2' });
        expect(component.querySelector('.calxiform-field-name').textContent).toBe('Cell: B2');
    });

    test('has to be valid, and can replace the name', () => {
        const isValid = address => ValidationUtils.validateComponent({ id: 'comp-1', type: 'number', address }).valid;
        expect(['A1', 'ab12', '', 'A0', 'A10000', 'price', 'A1:A2'].map(isValid)).toEqual([true, true, false, false, false, false, false]);
    });

    test('can be used once', () => {
        const isValid = (first, second, settings) => builderWith([
            { id: 'comp-1', type: 'number', name: 'a', ...first },
            { id: 'comp-2', type: 'number', name: 'b', ...second }
        ], settings).validate().valid;

        expect(isValid({ address: 'A1' }, { address: 'A2' })).toBe(true);
        expect(isValid({ address: 'A1', name: 'a1' }, {})).toBe(true);
        expect(isValid({ address: 'A1' }, { address: 'a1' })).toBe(false);
        expect(isValid({ address: 'A1' }, { name: 'a1' })).toBe(false);
        expect(isValid({ address: 'A1' }, {}, { variables: [{ name: 'a1', value: '1' }] })).toBe(false);
    });

    test('a table takes an address for each cell', () => {
        const isValid = (address, table) => builderWith([
            { id: 'comp-1', type: 'number', name: 'price', address },
            { id: 'comp-2', type: 'table', ...table }
        ]).validate().valid;

        expect(isValid('E6', { address: 'D5', rows: 2, cols: 2 })).toBe(false);
        expect(isValid('F6', { address: 'D5', rows: 2, cols: 2 })).toBe(true);
        expect(isValid('E6', { rows: 2, cols: 2 })).toBe(true);
        expect(isValid('A1', { address: 'D9999', rows: 2, cols: 2 })).toBe(false);
    });
});

test('all fields have conditional formatting', () => {
    const conditions = [{ operator: '<', value: '0', preset: 'bad' }];
    [TextComponent, NumberComponent, CurrencyComponent, DateComponent, SliderComponent, SelectComponent, RadioComponent, CheckboxComponent].forEach(Component => {
        const field = new Component({ id: 'comp-1', conditions }).getEditorFields().flatMap(group => group.fields).find(({ type }) => type === 'conditions');
        expect(field.value).toEqual(conditions);
    });
});

test('a paragraph is shown on the canvas without its HTML', () => {
    const paragraph = new ParagraphComponent({ id: 'comp-1', text: '<p>Rent &amp; <strong>food</strong></p><p>5 &lt; 6</p>' });
    const element = DOMUtils.createElement(paragraph.getCanvasComponent());
    const text = element.querySelector('.calxiform-component-preview p');
    expect(text.textContent).toBe('Rent & food 5 < 6');

    paragraph.onUpdate(element, {}, { text: '<p>' + 'a'.repeat(120) + '</p>' });
    expect(text.textContent).toBe('a'.repeat(100) + '...');
});

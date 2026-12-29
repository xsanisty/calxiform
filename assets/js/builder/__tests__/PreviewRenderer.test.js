/**
 * Preview window
 */

import { jest } from '@jest/globals';
import { PreviewRenderer } from '../preview/PreviewRenderer.js';
import { DOMUtils } from '../utils/DOMUtils.js';

const config = { settings: {}, components: [{ id: 'comp-1', type: 'number', name: 'price' }] };

describe('PreviewRenderer', () => {
    let preview, configManager;

    beforeEach(() => {
        document.body.innerHTML = '';
        DOMUtils.showNotification = jest.fn();
        configManager = { calculatorId: 5, getConfig: () => config, request: jest.fn(async () => ({ html: '<p>Calculator</p>' })) };
        preview = new PreviewRenderer(configManager);
    });

    test('is closed at first and exists once', () => {
        preview = new PreviewRenderer(configManager);

        expect(preview.isOpen()).toBe(false);
        expect(document.querySelectorAll('#calxiform-preview-modal').length).toBe(1);
    });

    test('shows the page made by WordPress', async () => {
        await preview.open();

        expect(configManager.request).toHaveBeenCalledWith('calxiform_preview_calculator', {
            id: 5,
            config: JSON.stringify(config)
        });
        expect(preview.isOpen()).toBe(true);
        expect(preview.frame.srcdoc).toBe('<p>Calculator</p>');
    });

    test('shows a message and stays closed after an error', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
        configManager.request = async () => { throw new Error('Forbidden'); };
        await preview.open();

        expect(preview.isOpen()).toBe(false);
        expect(DOMUtils.showNotification).toHaveBeenCalledWith(expect.stringContaining('Forbidden'), 'error');
    });

    test.each([
        ['the header button', p => p.modal.querySelector('.calxiform-preview-modal-close').click()],
        ['the footer button', p => p.modal.querySelector('.calxiform-preview-close-btn').click()],
        ['the backdrop', p => p.modal.click()],
        ['Escape', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))]
    ])('closes with %s', async (name, close) => {
        await preview.open();
        close(preview);

        expect(preview.isOpen()).toBe(false);
        expect(preview.frame.srcdoc).toBe('');
    });

    test('shows a spinner until the calculator is loaded', async () => {
        const opening = preview.open();
        expect(preview.isOpen()).toBe(true);
        expect(preview.modal.classList.contains('is-loading')).toBe(true);

        await opening;
        preview.frame.dispatchEvent(new Event('load'));
        expect(preview.modal.classList.contains('is-loading')).toBe(false);
    });

    test('stays closed when it is closed while loading', async () => {
        const opening = preview.open();
        preview.close();
        await opening;

        expect(preview.isOpen()).toBe(false);
        expect(preview.frame.srcdoc).toBe('');
    });

    test('stays open after a click inside', async () => {
        await preview.open();
        preview.modal.querySelector('h3').click();

        expect(preview.isOpen()).toBe(true);
    });
});

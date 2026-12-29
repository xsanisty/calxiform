/**
 * PreviewRenderer Tests
 * Test preview modal functionality, component rendering, and error handling
 */

import { jest } from '@jest/globals';
import { PreviewRenderer } from '../preview/PreviewRenderer.js';
import { DOMUtils } from '../utils/DOMUtils.js';

// Mock DOMUtils
jest.mock('../utils/DOMUtils.js', () => ({
    DOMUtils: {
        showNotification: jest.fn()
    }
}));

// Mock jQuery and CalxJS
const createMockCalxInstance = () => ({
    destroy: jest.fn()
});

const createMockjQuery = () => {
    const mock = jest.fn((selector) => {
        const mockJQuery = {
            calx: jest.fn(() => createMockCalxInstance()),
            find: jest.fn(() => mockJQuery),
            trigger: jest.fn(() => mockJQuery),
            first: jest.fn(() => mockJQuery),
            append: jest.fn(() => mockJQuery),
            fadeOut: jest.fn((duration, callback) => {
                if (callback) callback();
                return mockJQuery;
            }),
            on: jest.fn(() => mockJQuery)
        };
        return mockJQuery;
    });
    mock.fn = { calx: jest.fn() };
    return mock;
};

global.jQuery = createMockjQuery();

// Mock component
const createMockComponent = (type = 'text', shouldError = false) => ({
    type: type,
    id: `comp-${Math.random()}`,
    getPreviewContent: jest.fn(() => {
        if (shouldError) {
            throw new Error(`Error rendering ${type} component`);
        }
        return `<div class="wpcalx-preview-field">
            <label>Test ${type} Field</label>
            <input type="text" data-field="${type}" />
        </div>`;
    })
});

describe('PreviewRenderer', () => {
    let previewRenderer;

    beforeEach(() => {
        // Clear document body
        document.body.innerHTML = '';

        // Reset jQuery mock
        global.jQuery = createMockjQuery();

        // Create PreviewRenderer instance
        previewRenderer = new PreviewRenderer();

        // Clear all mocks
        jest.clearAllMocks();

        // Use fake timers
        jest.useFakeTimers();
    });

    afterEach(() => {
        // Clean up
        if (previewRenderer.modal) {
            previewRenderer.modal.remove();
        }
        document.body.classList.remove('wpcalx-modal-open');

        // Restore real timers
        jest.useRealTimers();
    });

    describe('Initialization', () => {
        test('should create modal on initialization', () => {
            expect(previewRenderer.modal).not.toBeNull();
            expect(previewRenderer.modal.id).toBe('wpcalx-preview-modal');
        });

        test('should create modal with correct structure', () => {
            const modal = previewRenderer.modal;

            expect(modal.querySelector('.wpcalx-preview-modal-header')).not.toBeNull();
            expect(modal.querySelector('.wpcalx-preview-modal-body')).not.toBeNull();
            expect(modal.querySelector('.wpcalx-preview-modal-footer')).not.toBeNull();
            expect(modal.querySelector('#wpcalx-preview-form')).not.toBeNull();
        });

        test('should have modal hidden by default', () => {
            expect(previewRenderer.modal.style.display).toBe('none');
        });

        test('should initialize calxInstance as null', () => {
            expect(previewRenderer.calxInstance).toBeNull();
        });

        test('should attach close button event listeners', () => {
            const closeBtns = previewRenderer.modal.querySelectorAll('.wpcalx-preview-modal-close');
            expect(closeBtns.length).toBeGreaterThan(0);
        });

        test('should remove existing modal before creating new one', () => {
            // Create first instance
            const firstModal = previewRenderer.modal;

            // Create second instance
            const secondRenderer = new PreviewRenderer();

            // First modal should not be in document
            expect(document.body.contains(firstModal)).toBe(false);
            expect(document.body.contains(secondRenderer.modal)).toBe(true);

            // Clean up
            secondRenderer.modal.remove();
        });
    });

    describe('Modal Operations', () => {
        test('should open modal with valid components', () => {
            const components = [createMockComponent('text')];

            previewRenderer.open(components);

            expect(previewRenderer.modal.style.display).toBe('block');
            expect(document.body.classList.contains('wpcalx-modal-open')).toBe(true);
        });

        test('should not open modal with empty components array', () => {
            const spy = jest.spyOn(DOMUtils, 'showNotification');

            previewRenderer.open([]);

            expect(spy).toHaveBeenCalledWith(
                'No components to preview',
                'warning'
            );
            expect(previewRenderer.modal.style.display).toBe('none');

            spy.mockRestore();
        });

        test('should not open modal with null components', () => {
            const spy = jest.spyOn(DOMUtils, 'showNotification');

            previewRenderer.open(null);

            expect(spy).toHaveBeenCalledWith(
                'No components to preview',
                'warning'
            );

            spy.mockRestore();
        });

        test('should close modal and clean up', () => {
            const components = [createMockComponent('text')];
            previewRenderer.open(components);

            previewRenderer.close();

            expect(previewRenderer.modal.style.display).toBe('none');
            expect(document.body.classList.contains('wpcalx-modal-open')).toBe(false);
        });

        test('should clear preview form content on close', () => {
            const components = [createMockComponent('text')];
            previewRenderer.open(components);

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).not.toBe('');

            previewRenderer.close();

            expect(previewForm.innerHTML).toBe('');
        });

        test('should return true when modal is open', () => {
            const components = [createMockComponent('text')];
            previewRenderer.open(components);

            expect(previewRenderer.isOpen()).toBe(true);
        });

        test('should return false when modal is closed', () => {
            expect(previewRenderer.isOpen()).toBe(false);
        });
    });

    describe('Component Rendering', () => {
        test('should render single component', () => {
            const component = createMockComponent('text');
            const components = [component];

            previewRenderer.renderPreview(components);

            expect(component.getPreviewContent).toHaveBeenCalled();

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('Test text Field');
        });

        test('should render multiple components', () => {
            const components = [
                createMockComponent('text'),
                createMockComponent('number'),
                createMockComponent('select')
            ];

            previewRenderer.renderPreview(components);

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('Test text Field');
            expect(previewForm.innerHTML).toContain('Test number Field');
            expect(previewForm.innerHTML).toContain('Test select Field');
        });

        test('should call getPreviewContent for each component', () => {
            const components = [
                createMockComponent('text'),
                createMockComponent('number')
            ];

            previewRenderer.renderPreview(components);

            components.forEach(comp => {
                expect(comp.getPreviewContent).toHaveBeenCalled();
            });
        });

        test('should handle component without getPreviewContent method', () => {
            const invalidComponent = { type: 'invalid', id: 'comp-1' };
            const components = [invalidComponent];

            // The error is caught and displayed inline, doesn't throw
            previewRenderer.renderPreview(components);

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('Error in invalid component');
        });
    });

    describe('Error Handling', () => {
        test('should catch error in individual component rendering', () => {
            const components = [
                createMockComponent('text'),
                createMockComponent('error', true),
                createMockComponent('number')
            ];

            // Should not throw
            expect(() => {
                previewRenderer.renderPreview(components);
            }).not.toThrow();

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('Error in error component');
        });

        test('should display error for failed component', () => {
            const components = [createMockComponent('error', true)];

            previewRenderer.renderPreview(components);

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('wpcalx-preview-error-component');
            expect(previewForm.innerHTML).toContain('Error rendering error component');
        });

        test('should continue rendering other components after error', () => {
            const components = [
                createMockComponent('text'),
                createMockComponent('error', true),
                createMockComponent('number')
            ];

            previewRenderer.renderPreview(components);

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('Test text Field');
            expect(previewForm.innerHTML).toContain('Error in error component');
            expect(previewForm.innerHTML).toContain('Test number Field');
        });

        test('should show error modal when open() fails', () => {
            const components = [{ type: 'invalid' }];

            previewRenderer.open(components);

            expect(previewRenderer.modal.style.display).toBe('block');

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('wpcalx-preview-error');
        });

        test('should display formatted error with showError()', () => {
            const spy = jest.spyOn(DOMUtils, 'showNotification');
            const error = new Error('Test error message');

            previewRenderer.showError(error);

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('Preview Generation Error');
            expect(previewForm.innerHTML).toContain('Test error message');
            expect(previewForm.innerHTML).toContain('wpcalx-preview-error');
            expect(spy).toHaveBeenCalled();

            spy.mockRestore();
        });

        test('should include stack trace in error display', () => {
            const error = new Error('Test error');
            error.stack = 'Error: Test error\n    at test.js:1:1';

            previewRenderer.showError(error);

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('Stack Trace');
            expect(previewForm.innerHTML).toContain('test.js:1:1');
        });

        test('should show helpful suggestions in error display', () => {
            const error = new Error('Test error');

            previewRenderer.showError(error);

            const previewForm = previewRenderer.modal.querySelector('#wpcalx-preview-form');
            expect(previewForm.innerHTML).toContain('Suggestions');
            expect(previewForm.innerHTML).toContain('Check that all components have valid configurations');
            expect(previewForm.innerHTML).toContain('Verify that formulas use correct syntax');
        });

        test('should show notification when error occurs', () => {
            const spy = jest.spyOn(DOMUtils, 'showNotification');
            const error = new Error('Test error');

            previewRenderer.showError(error);

            expect(spy).toHaveBeenCalledWith(
                'Error generating preview - see preview window for details',
                'error'
            );

            spy.mockRestore();
        });
    });

    describe('HTML Escaping', () => {
        test('should escape HTML in error messages', () => {
            const escaped = previewRenderer.escapeHtml('<script>alert("xss")</script>');

            expect(escaped).not.toContain('<script>');
            expect(escaped).toContain('&lt;script&gt;');
        });

        test('should escape special characters', () => {
            const escaped = previewRenderer.escapeHtml('Test & "quotes" <tags>');

            expect(escaped).toContain('&amp;');
            expect(escaped).toContain('"quotes"'); // textContent doesn't convert quotes
            expect(escaped).toContain('&lt;');
            expect(escaped).toContain('&gt;');
        });

        test('should handle empty string', () => {
            const escaped = previewRenderer.escapeHtml('');
            expect(escaped).toBe('');
        });

        test('should handle plain text without special characters', () => {
            const text = 'Plain text without special chars';
            const escaped = previewRenderer.escapeHtml(text);
            expect(escaped).toBe(text);
        });
    });

    describe('CalxJS Integration', () => {
        test('should initialize CalxJS on preview form', () => {
            const components = [createMockComponent('text')];
            previewRenderer.open(components);

            // Wait for setTimeout
            jest.advanceTimersByTime(100);

            expect(global.jQuery).toHaveBeenCalled();
        });

        test('should destroy CalxJS instance on close', () => {
            const mockCalxInstance = createMockCalxInstance();
            previewRenderer.calxInstance = mockCalxInstance;

            previewRenderer.close();

            expect(mockCalxInstance.destroy).toHaveBeenCalled();
            expect(previewRenderer.calxInstance).toBeNull();
        });

        test('should handle CalxJS destroy error gracefully', () => {
            const mockCalxInstance = {
                destroy: jest.fn(() => {
                    throw new Error('Destroy failed');
                })
            };
            previewRenderer.calxInstance = mockCalxInstance;

            // Should not throw
            expect(() => {
                previewRenderer.close();
            }).not.toThrow();

            expect(previewRenderer.calxInstance).toBeNull();
        });

        test('should warn when jQuery is not available', () => {
            const consoleWarn = jest.spyOn(console, 'warn').mockImplementation();
            const originalJQuery = global.jQuery;
            global.jQuery = undefined;

            previewRenderer.initializeCalx();

            expect(consoleWarn).toHaveBeenCalledWith('CalxJS not available');

            // Restore
            global.jQuery = originalJQuery;
            consoleWarn.mockRestore();
        });

        test('should warn when CalxJS plugin is not available', () => {
            const consoleWarn = jest.spyOn(console, 'warn').mockImplementation();
            const originalJQuery = global.jQuery;
            global.jQuery = jest.fn(() => ({}));
            global.jQuery.fn = {};

            previewRenderer.initializeCalx();

            expect(consoleWarn).toHaveBeenCalledWith('CalxJS not available');

            // Restore
            global.jQuery = originalJQuery;
            consoleWarn.mockRestore();
        });
    });

    describe('Slider Handlers', () => {
        test('should setup slider value display handlers', () => {
            const container = document.createElement('div');
            const slider = document.createElement('input');
            slider.type = 'range';
            slider.className = 'wpcalx-slider';
            slider.value = '50';

            const valueDisplay = document.createElement('span');
            valueDisplay.className = 'wpcalx-slider-value';

            container.appendChild(slider);
            container.appendChild(valueDisplay);

            previewRenderer.setupSliderHandlers(container);

            // Initial value should be set
            expect(valueDisplay.textContent).toBe('50');
        });

        test('should update value display on slider input', () => {
            const container = document.createElement('div');
            const slider = document.createElement('input');
            slider.type = 'range';
            slider.className = 'wpcalx-slider';
            slider.value = '50';

            const valueDisplay = document.createElement('span');
            valueDisplay.className = 'wpcalx-slider-value';

            container.appendChild(slider);
            container.appendChild(valueDisplay);

            previewRenderer.setupSliderHandlers(container);

            // Change slider value
            slider.value = '75';
            slider.dispatchEvent(new Event('input'));

            expect(valueDisplay.textContent).toBe('75');
        });

        test('should handle sliders without value display', () => {
            const container = document.createElement('div');
            const slider = document.createElement('input');
            slider.type = 'range';
            slider.className = 'wpcalx-slider';

            container.appendChild(slider);

            // Should not throw
            expect(() => {
                previewRenderer.setupSliderHandlers(container);
            }).not.toThrow();
        });
    });

    describe('Static Methods', () => {
        test('should generate preview HTML without modal', () => {
            const components = [
                createMockComponent('text'),
                createMockComponent('number')
            ];

            const html = PreviewRenderer.getPreviewHTML(components);

            expect(html).toContain('wpcalx-preview-form');
            expect(html).toContain('Test text Field');
            expect(html).toContain('Test number Field');
        });

        test('should wrap components in preview form div', () => {
            const components = [createMockComponent('text')];

            const html = PreviewRenderer.getPreviewHTML(components);

            expect(html).toMatch(/^<div class="wpcalx-preview-form">/);
            expect(html).toMatch(/<\/div>$/);
        });
    });

    describe('Event Listeners', () => {
        test('should close modal on backdrop click', () => {
            const components = [createMockComponent('text')];
            previewRenderer.open(components);

            // Click the modal backdrop (not the content)
            previewRenderer.modal.click();

            expect(previewRenderer.modal.style.display).toBe('none');
        });

        test('should close modal on close button click', () => {
            const components = [createMockComponent('text')];
            previewRenderer.open(components);

            const closeBtn = previewRenderer.modal.querySelector('.wpcalx-preview-modal-close');
            closeBtn.click();

            expect(previewRenderer.modal.style.display).toBe('none');
        });

        test('should close modal on ESC key press when open', () => {
            const components = [createMockComponent('text')];
            previewRenderer.open(components);

            const escEvent = new KeyboardEvent('keydown', { key: 'Escape' });
            document.dispatchEvent(escEvent);

            expect(previewRenderer.modal.style.display).toBe('none');
        });

        test('should not close modal on ESC key when already closed', () => {
            const closeSpy = jest.spyOn(previewRenderer, 'close');

            const escEvent = new KeyboardEvent('keydown', { key: 'Escape' });
            document.dispatchEvent(escEvent);

            expect(closeSpy).not.toHaveBeenCalled();
        });
    });
});

/**
 * @jest-environment jsdom
 */

import { ChartEditorModal } from '../editor/ChartEditorModal.js';

// Mock DOMUtils.showNotification
const originalShowNotification = null;

// Simple mock function creator
function createMock() {
    const calls = [];
    const fn = function(...args) {
        calls.push(args);
    };
    fn.calls = calls;
    fn.toHaveBeenCalled = () => calls.length > 0;
    fn.toHaveBeenCalledWith = (...expected) => {
        return calls.some(call => JSON.stringify(call) === JSON.stringify(expected));
    };
    return fn;
}

beforeAll(() => {
    // Mock showNotification if it exists
    if (typeof window !== 'undefined') {
        global.DOMUtils = {
            showNotification: () => {}
        };
    }
});

describe('ChartEditorModal', () => {
    let editor;

    beforeEach(() => {
        // Clear body
        document.body.innerHTML = '';

        // Create editor
        editor = new ChartEditorModal();
    });

    afterEach(() => {
        if (editor && editor.modal) {
            editor.modal.remove();
        }
    });

    describe('Initialization', () => {
        test('should create modal on initialization', () => {
            expect(editor.modal).not.toBeNull();
            expect(editor.modal.classList.contains('wpcalx-chart-editor-modal')).toBe(true);
        });

        test('should have modal hidden by default', () => {
            expect(editor.modal.style.display).toBe('none');
        });

        test('should initialize properties as null', () => {
            expect(editor.series).toBeNull();
            expect(editor.seriesIndex).toBe(-1);
            expect(editor.saveCallback).toBeNull();
        });

        test('should create form with all required fields', () => {
            const form = editor.modal.querySelector('.wpcalx-series-form');
            expect(form).not.toBeNull();
            expect(form.querySelector('[name="label"]')).not.toBeNull();
            expect(form.querySelector('[name="formula"]')).not.toBeNull();
            expect(form.querySelector('[name="color"]')).not.toBeNull();
            expect(form.querySelector('[name="borderColor"]')).not.toBeNull();
        });
    });

    describe('Opening Modal', () => {
        test('should open with new series', () => {
            const callback = () => {};
            editor.open(null, -1, callback);

            expect(editor.modal.style.display).toBe('block');
            expect(editor.seriesIndex).toBe(-1);
            expect(editor.saveCallback).toBe(callback);
        });

        test('should open with existing series', () => {
            const series = {
                label: 'Test Series',
                formula: '=A1+B1',
                color: '#ff0000',
                borderColor: '#990000'
            };

            editor.open(series, 0, () => {});

            expect(editor.modal.style.display).toBe('block');
            expect(editor.seriesIndex).toBe(0);

            const form = editor.modal.querySelector('.wpcalx-series-form');
            expect(form.querySelector('[name="label"]').value).toBe('Test Series');
            expect(form.querySelector('[name="formula"]').value).toBe('=A1+B1');
            expect(form.querySelector('[name="color"]').value).toBe('#ff0000');
            expect(form.querySelector('[name="borderColor"]').value).toBe('#990000');
        });

        test('should update title for new series', () => {
            editor.open(null, -1, () => {});

            const title = editor.modal.querySelector('.wpcalx-chart-editor-header h3');
            expect(title.textContent).toBe('Add Series');
        });

        test('should update title for existing series', () => {
            editor.open({ label: 'Test' }, 0, () => {});

            const title = editor.modal.querySelector('.wpcalx-chart-editor-header h3');
            expect(title.textContent).toBe('Edit Series');
        });

        test('should use default colors for new series', () => {
            editor.open(null, -1, () => {});

            const form = editor.modal.querySelector('.wpcalx-series-form');
            expect(form.querySelector('[name="color"]').value).toBe('#3498db');
            expect(form.querySelector('[name="borderColor"]').value).toBe('#2980b9');
        });

        test('should handle series with value instead of formula', () => {
            const series = {
                label: 'Test',
                value: '100',
                color: '#00ff00'
            };

            editor.open(series, 0, () => {});

            const form = editor.modal.querySelector('.wpcalx-series-form');
            expect(form.querySelector('[name="formula"]').value).toBe('100');
        });
    });

    describe('Closing Modal', () => {
        test('should close modal', () => {
            editor.open(null, -1, () => {});
            editor.close();

            expect(editor.modal.style.display).toBe('none');
            expect(editor.series).toBeNull();
            expect(editor.seriesIndex).toBe(-1);
            expect(editor.saveCallback).toBeNull();
        });

        test('should close on close button click', () => {
            editor.open(null, -1, () => {});

            const closeBtn = editor.modal.querySelector('.wpcalx-chart-editor-close');
            closeBtn.click();

            expect(editor.modal.style.display).toBe('none');
        });

        test('should close on backdrop click', () => {
            editor.open(null, -1, () => {});

            // Click the modal backdrop
            editor.modal.click();

            expect(editor.modal.style.display).toBe('none');
        });

        test('should close on ESC key', () => {
            editor.open(null, -1, () => {});

            const escEvent = new KeyboardEvent('keydown', { key: 'Escape' });
            document.dispatchEvent(escEvent);

            expect(editor.modal.style.display).toBe('none');
        });
    });

    describe('Saving Series', () => {
        test('should save new series with valid data', () => {
            const callback = createMock();
            editor.open(null, -1, callback);

            const form = editor.modal.querySelector('.wpcalx-series-form');
            form.querySelector('[name="label"]').value = 'New Series';
            form.querySelector('[name="formula"]').value = '=A1*2';
            form.querySelector('[name="color"]').value = '#ff0000';
            form.querySelector('[name="borderColor"]').value = '#990000';

            editor.save();

            expect(callback.toHaveBeenCalledWith({
                label: 'New Series',
                formula: '=A1*2',
                value: '=A1*2',
                color: '#ff0000',
                borderColor: '#990000'
            })).toBe(true);
            expect(editor.modal.style.display).toBe('none');
        });

        test('should save updated series', () => {
            const callback = createMock();
            const series = { label: 'Old', formula: '100' };
            editor.open(series, 0, callback);

            const form = editor.modal.querySelector('.wpcalx-series-form');
            form.querySelector('[name="label"]').value = 'Updated';
            form.querySelector('[name="formula"]').value = '200';

            editor.save();

            expect(callback.toHaveBeenCalled()).toBe(true);
        });

        test('should validate label is required', () => {
            editor.open(null, -1, () => {});

            const form = editor.modal.querySelector('.wpcalx-series-form');
            form.querySelector('[name="label"]').value = '';
            form.querySelector('[name="formula"]').value = '100';

            editor.save();

            expect(editor.modal.style.display).toBe('block');
        });

        test('should validate formula is required', () => {
            editor.open(null, -1, () => {});

            const form = editor.modal.querySelector('.wpcalx-series-form');
            form.querySelector('[name="label"]').value = 'Test';
            form.querySelector('[name="formula"]').value = '';

            editor.save();

            expect(editor.modal.style.display).toBe('block');
        });

        test('should trim whitespace from inputs', () => {
            const callback = createMock();
            editor.open(null, -1, callback);

            const form = editor.modal.querySelector('.wpcalx-series-form');
            form.querySelector('[name="label"]').value = '  Trimmed  ';
            form.querySelector('[name="formula"]').value = '  100  ';

            editor.save();

            expect(callback.calls[0][0].label).toBe('Trimmed');
            expect(callback.calls[0][0].formula).toBe('100');
        });

        test('should handle save button click', () => {
            const callback = createMock();
            editor.open(null, -1, callback);

            const form = editor.modal.querySelector('.wpcalx-series-form');
            form.querySelector('[name="label"]').value = 'Test';
            form.querySelector('[name="formula"]').value = '100';

            const saveBtn = editor.modal.querySelector('.wpcalx-chart-editor-save');
            saveBtn.click();

            expect(callback.toHaveBeenCalled()).toBe(true);
        });
    });

    describe('Color Picker Synchronization', () => {
        test('should sync color input to text input', () => {
            editor.open(null, -1, () => {});

            const colorInput = editor.modal.querySelector('[name="color"]');
            const colorText = editor.modal.querySelector('[name="colorText"]');

            colorInput.value = '#aabbcc';
            colorInput.dispatchEvent(new Event('input'));

            expect(colorText.value).toBe('#aabbcc');
        });

        test('should sync text input to color input with valid hex', () => {
            editor.open(null, -1, () => {});

            const colorInput = editor.modal.querySelector('[name="color"]');
            const colorText = editor.modal.querySelector('[name="colorText"]');

            colorText.value = '#ddeeff';
            colorText.dispatchEvent(new Event('input'));

            expect(colorInput.value).toBe('#ddeeff');
        });

        test('should not sync text input with invalid hex', () => {
            editor.open(null, -1, () => {});

            const colorInput = editor.modal.querySelector('[name="color"]');
            const colorText = editor.modal.querySelector('[name="colorText"]');

            const originalColor = colorInput.value;
            colorText.value = 'invalid';
            colorText.dispatchEvent(new Event('input'));

            expect(colorInput.value).toBe(originalColor);
        });

        test('should sync border color inputs', () => {
            editor.open(null, -1, () => {});

            const borderColorInput = editor.modal.querySelector('[name="borderColor"]');
            const borderColorText = editor.modal.querySelector('[name="borderColorText"]');

            borderColorInput.value = '#112233';
            borderColorInput.dispatchEvent(new Event('input'));

            expect(borderColorText.value).toBe('#112233');
        });
    });

    describe('Modal Structure', () => {
        test('should have correct header structure', () => {
            const header = editor.modal.querySelector('.wpcalx-chart-editor-header');
            expect(header).not.toBeNull();
            expect(header.querySelector('h3')).not.toBeNull();
            expect(header.querySelector('.wpcalx-chart-editor-close')).not.toBeNull();
        });

        test('should have correct body structure', () => {
            const body = editor.modal.querySelector('.wpcalx-chart-editor-body');
            expect(body).not.toBeNull();
            expect(body.querySelector('.wpcalx-series-form')).not.toBeNull();
        });

        test('should have correct footer structure', () => {
            const footer = editor.modal.querySelector('.wpcalx-chart-editor-footer');
            expect(footer).not.toBeNull();
            expect(footer.querySelector('.button-secondary')).not.toBeNull();
            expect(footer.querySelector('.button-primary')).not.toBeNull();
        });

        test('should have help text for all fields', () => {
            const form = editor.modal.querySelector('.wpcalx-series-form');
            const helpTexts = form.querySelectorAll('.wpcalx-field-help');
            expect(helpTexts.length).toBeGreaterThanOrEqual(4);
        });
    });
});

/**
 * Component Classes Tests
 * Test specific component implementations
 */

import { jest } from '@jest/globals';
import { TextComponent, NumberComponent, CurrencyComponent, DateComponent, SliderComponent } from '../components/InputComponents.js';
import { SelectComponent, RadioComponent, CheckboxComponent } from '../components/SelectionComponents.js';
import { ResultComponent, DisplayComponent } from '../components/DisplayComponents.js';
import { HeadingComponent, ParagraphComponent, DividerComponent, RowComponent, SectionComponent, FieldsetComponent } from '../components/LayoutComponents.js';
import { EditorModal } from '../editor/EditorModal.js';
import { DOMUtils } from '../utils/DOMUtils.js';
import { TableComponent, ChartComponent } from '../components/AdvancedComponents.js';

describe('Input Components', () => {
    describe('TextComponent', () => {
        test('should have correct type', () => {
            const component = new TextComponent({});
            expect(component.getType()).toBe('text');
        });

        test('should be in input category', () => {
            const component = new TextComponent({});
            expect(component.getCategory()).toBe('input');
        });

        test('should be in Text & Number section', () => {
            const component = new TextComponent({});
            expect(component.getSection()).toBe('Text & Number');
        });

        test('should generate canvas component with placeholder', () => {
            const component = new TextComponent({ placeholder: 'Enter text' });
            const html = component.getCanvasComponent();
            expect(html).toContain('Enter text');
        });
    });

    describe('NumberComponent', () => {
        test('should have correct type', () => {
            const component = new NumberComponent({});
            expect(component.getType()).toBe('number');
        });

        test('should handle min/max values', () => {
            const component = new NumberComponent({ min: 0, max: 100 });
            const html = component.getCanvasComponent();
            expect(html).toContain('0 to 100');
        });
    });

    describe('SliderComponent', () => {
        test('should have correct type', () => {
            const component = new SliderComponent({});
            expect(component.getType()).toBe('slider');
        });

        test('should be in Text & Number section', () => {
            const component = new SliderComponent({});
            expect(component.getSection()).toBe('Text & Number');
        });
    });
});

describe('Selection Components', () => {
    describe('SelectComponent', () => {
        test('should have correct type', () => {
            const component = new SelectComponent({});
            expect(component.getType()).toBe('select');
        });

        test('should be in Selection section', () => {
            const component = new SelectComponent({});
            expect(component.getSection()).toBe('Selection');
        });

        test('should show options count', () => {
            const options = [
                { label: 'Option 1', value: '1' },
                { label: 'Option 2', value: '2' }
            ];
            const component = new SelectComponent({ options });
            const html = component.getCanvasComponent();
            expect(html).toContain('2 options');
        });
    });

    describe('RadioComponent', () => {
        test('should have correct type', () => {
            const component = new RadioComponent({});
            expect(component.getType()).toBe('radio');
        });

        test('should be in Selection section', () => {
            const component = new RadioComponent({});
            expect(component.getSection()).toBe('Selection');
        });
    });

    describe('CheckboxComponent', () => {
        test('should have correct type', () => {
            const component = new CheckboxComponent({});
            expect(component.getType()).toBe('checkbox');
        });

        test('should be in Selection section', () => {
            const component = new CheckboxComponent({});
            expect(component.getSection()).toBe('Selection');
        });
    });
});

describe('Display Components', () => {
    describe('ResultComponent', () => {
        test('should have correct type', () => {
            const component = new ResultComponent({});
            expect(component.getType()).toBe('result');
        });

        test('should be in display category', () => {
            const component = new ResultComponent({});
            expect(component.getCategory()).toBe('display');
        });

        test('should be in Results section', () => {
            const component = new ResultComponent({});
            expect(component.getSection()).toBe('Results');
        });
    });

    describe('DisplayComponent', () => {
        test('should have correct type', () => {
            const component = new DisplayComponent({});
            expect(component.getType()).toBe('display');
        });

        test('should be in Results section', () => {
            const component = new DisplayComponent({});
            expect(component.getSection()).toBe('Results');
        });
    });
});

describe('Layout Components', () => {
    describe('RowComponent', () => {
        test('should have correct type', () => {
            const component = new RowComponent({});
            expect(component.getType()).toBe('row');
        });

        test('should be droppable', () => {
            const component = new RowComponent({});
            expect(component.isDroppable()).toBe(true);
        });

        test('should be in Structure section', () => {
            const component = new RowComponent({});
            expect(component.getSection()).toBe('Structure');
        });
    });

    describe('SectionComponent', () => {
        test('should have correct type', () => {
            const component = new SectionComponent({});
            expect(component.getType()).toBe('section');
        });

        test('should be droppable', () => {
            const component = new SectionComponent({});
            expect(component.isDroppable()).toBe(true);
        });

        test('should be in Structure section', () => {
            const component = new SectionComponent({});
            expect(component.getSection()).toBe('Structure');
        });
    });

    describe('FieldsetComponent', () => {
        test('should have correct type', () => {
            const component = new FieldsetComponent({});
            expect(component.getType()).toBe('fieldset');
        });

        test('should be droppable', () => {
            const component = new FieldsetComponent({});
            expect(component.isDroppable()).toBe(true);
        });

        test('should be in Structure section', () => {
            const component = new FieldsetComponent({});
            expect(component.getSection()).toBe('Structure');
        });

        test('should include legend in canvas', () => {
            const component = new FieldsetComponent({ legend: 'Personal Info' });
            const html = component.getCanvasComponent();
            expect(html).toContain('Personal Info');
        });
    });

    describe('HeadingComponent', () => {
        test('should have correct type', () => {
            const component = new HeadingComponent({});
            expect(component.getType()).toBe('heading');
        });

        test('should be in Content section', () => {
            const component = new HeadingComponent({});
            expect(component.getSection()).toBe('Content');
        });
    });

    describe('ParagraphComponent', () => {
        test('should have correct type', () => {
            const component = new ParagraphComponent({});
            expect(component.getType()).toBe('paragraph');
        });

        test('should be in Content section', () => {
            const component = new ParagraphComponent({});
            expect(component.getSection()).toBe('Content');
        });
    });

    describe('DividerComponent', () => {
        test('should have correct type', () => {
            const component = new DividerComponent({});
            expect(component.getType()).toBe('divider');
        });

        test('should be in Content section', () => {
            const component = new DividerComponent({});
            expect(component.getSection()).toBe('Content');
        });

        test('should show its settings on the canvas, also a margin of 0', () => {
            const html = new DividerComponent({ thickness: 4, lineStyle: 'dashed', color: '#ff0000', marginTop: 0, width: 50, align: 'left' }).getCanvasComponent();
            expect(html).toContain('border-top: 4px dashed #ff0000; width: 50%; margin: 0px auto 24px 0;');
        });

        test('should have the defaults in the editor', () => {
            const fields = new DividerComponent({}).getEditorFields().flatMap(group => group.fields);
            expect(fields.map(({ value }) => value)).toEqual(['solid', 1, '#e0e0e0', 100, 'center', 24, 24, '']);
        });
    });
});

describe('Display Components - Advanced', () => {
    describe('TableComponent', () => {
        test('should show the content of the first rows on the canvas', () => {
            const canvas = document.createElement('div');
            canvas.innerHTML = new TableComponent({
                rows: 7,
                cols: 2,
                startAddress: 'B2',
                headers: [{ text: 'Item', style: { align: 'right' } }],
                cells: { T1_B2: { text: 'a "b" <i>' }, T1_C2: { formula: 'B2*2' } }
            }).getCanvasComponent();

            const texts = selector => Array.from(canvas.querySelectorAll(selector), cell => cell.textContent);
            expect(texts('th')).toEqual(['Item', 'C']);
            expect(texts('tbody tr:first-child td')).toEqual(['a "b" <i>', '=B2*2']);
            expect(texts('tbody tr:nth-child(2) td')).toEqual(['B3', 'C3']);
            expect(canvas.querySelector('td').title).toBe('a "b" <i>');
            expect(canvas.querySelector('th').style.textAlign).toBe('right');
            expect(texts('tbody tr:last-child td')).toEqual(['2 more rows']);
        });

        test('should have correct type', () => {
            const component = new TableComponent({});
            expect(component.getType()).toBe('table');
        });

        test('should be in display category', () => {
            const component = new TableComponent({});
            expect(component.getCategory()).toBe('display');
        });

        test('should be in Advanced section', () => {
            const component = new TableComponent({});
            expect(component.getSection()).toBe('Advanced');
        });
    });

    describe('ChartComponent', () => {
        test('should show the alignment and ratio on the canvas', () => {
            const info = config => new ChartComponent(config).getInfo();
            expect(info({})).toBe('0 data series, aligned left');
            expect(info({ align: 'full', ratio: '16:9' })).toBe('0 data series, full width, ratio 16:9');
        });

        test('should be saved by the edit dialog, with its series', () => {
            const saved = [];
            const chart = new ChartComponent({ id: 'comp-1', dataSource: [{ label: 'A', formula: '1' }] });
            const modal = new EditorModal();
            modal.open(chart, data => saved.push(data));
            modal.modal.querySelector('[name="align"]').value = 'center';
            jest.spyOn(DOMUtils, 'showNotification').mockImplementation(() => {});
            modal.save();
            expect(saved).toHaveLength(1);
            expect(saved[0].align).toBe('center');
            expect(modal.isOpen()).toBe(false);
        });

        test('should have correct type', () => {
            const component = new ChartComponent({});
            expect(component.getType()).toBe('chart');
        });

        test('should be in display category', () => {
            const component = new ChartComponent({});
            expect(component.getCategory()).toBe('display');
        });

        test('should be in Advanced section', () => {
            const component = new ChartComponent({});
            expect(component.getSection()).toBe('Advanced');
        });
    });
});

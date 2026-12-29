/**
 * Component Classes Tests
 * Test specific component implementations
 */

import { TextComponent, NumberComponent, CurrencyComponent, DateComponent, SliderComponent } from '../components/InputComponents.js';
import { SelectComponent, RadioComponent, CheckboxComponent } from '../components/SelectionComponents.js';
import { ResultComponent, DisplayComponent } from '../components/DisplayComponents.js';
import { HeadingComponent, ParagraphComponent, DividerComponent, RowComponent, SectionComponent, FieldsetComponent } from '../components/LayoutComponents.js';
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
    });
});

describe('Display Components - Advanced', () => {
    describe('TableComponent', () => {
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

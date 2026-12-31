/**
 * The JSON of a calculator, as includes/class-calxiform-transfer.php reads it
 */

import { CalxBuilder } from '../core/CalxBuilder.js';
import { ConfigurationManager } from '../core/ConfigurationManager.js';

test('the JSON has the format, its version and the calculator', () => {
    window.calxiformAdmin = { exportFormat: { format: 'calxiform', schemaVersion: 1 } };
    document.body.innerHTML = `
        <div id="canvas"></div>
        <input id="calxiform-calculator-name" value="Loan">
        <input id="calxiform-calculator-shortcode" value="loan">
        <textarea id="calxiform-calculator-description">Monthly payment</textarea>`;

    const builder = new CalxBuilder({ canvasSelector: '#canvas', drawerSelector: '#drawer' });
    builder.loadConfiguration({ components: [{ id: 'comp-1', type: 'number', name: 'price' }], settings: { ranges: [{ name: 'costs', range: 'A1:A3' }] } });
    const file = JSON.parse(new ConfigurationManager(builder).exportJSON());

    expect(file).toMatchObject({ format: 'calxiform', schemaVersion: 1 });
    expect(file.calculators).toHaveLength(1);
    expect(file.calculators[0]).toMatchObject({ name: 'Loan', shortcode: 'loan', description: 'Monthly payment' });
    expect(file.calculators[0].config.settings.ranges).toEqual([{ name: 'costs', range: 'A1:A3' }]);
    expect(file.calculators[0].config.components).toMatchObject([{ id: 'comp-1', type: 'number', name: 'price' }]);
});

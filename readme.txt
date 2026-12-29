=== CalxiForm ===
Contributors: xsanisty
Tags: calculator, forms, spreadsheet, chart, pdf
Requires at least: 6.3
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.1.0
License: MIT
License URI: https://opensource.org/licenses/MIT

Build calculators with spreadsheet formulas, and put them on your pages.

== Description ==

CalxiForm adds a visual builder for calculators to WordPress. Drag fields, results, tables and charts to the canvas, and write formulas as in a spreadsheet. The results change while the visitor types.

* Text, number, currency, date, slider, select, radio and checkbox fields
* Results, tables and charts
* Formulas that use field names or cell addresses such as A1
* Variables, named ranges, custom functions and circular references
* Conditional formatting
* Buttons to reset, save and print a calculator as PDF
* Usage for each calculator, without data about the visitors
* A button and a block for the page editors, and a shortcode for other places
* Six sample calculators

It uses Calx: https://calx.xsanisty.com

== Installation ==

1. Upload the plugin files to `/wp-content/plugins/calxiform/`
2. Activate the plugin in the 'Plugins' menu
3. Open 'CalxiForm' in the admin menu. It has six sample calculators to try, change or delete

== Usage ==

1. Choose 'CalxiForm > Add New', and build the calculator
2. Click 'Preview' to check it, then 'Save Configuration'
3. Edit a page, and click the calculator button 'CalxiForm' in the toolbar
4. Click 'Insert' next to the calculator

In other places, such as a page builder, use the shortcode `[calxiform id="my-calculator"]`.

To let users see what they saved on a page of your site, use `[calxiform_saved]`.

'CalxiForm > Documentation' explains everything with pictures.

== Frequently Asked Questions ==

= Do I have to write code? =

No. You drag components to the canvas, and write formulas as in a spreadsheet, such as `price * quantity`.

= Which functions can I use? =

The common spreadsheet functions, such as SUM, IF, ROUND and PMT. 'CalxiForm > Documentation' has a list with examples. You can also add functions of your own in JavaScript.

= Can visitors save their calculation? =

Yes, with the save button. They have to be logged in. They find what they saved under 'My Saved Calculators', or on a page with `[calxiform_saved]`.

= What data does the plugin keep? =

The calculators, and the values that logged-in users save, until they, you or the deletion of their account removes them. For the usage it only keeps totals for each day, nothing about the visitor. All of it stays in the database of your site, and is deleted when you delete the plugin.

= Does it load anything from other servers? =

No. All scripts are part of the plugin.

== Screenshots ==

1. The builder, with the components on the right
2. The settings of a component
3. A calculator on the site, with a chart and buttons
4. Insert a calculator from the page editor
5. The calculator as a PDF
6. The usage of the calculators

== Source Code ==

The plugin is developed at https://github.com/xsanisty/calxiform. These libraries are part of it in their minified form:

* Calx 3.1.2 (MIT): https://github.com/xsanisty/calx.js
* Chart.js 4.4.0 (MIT): https://github.com/chartjs/Chart.js/tree/v4.4.0
* DataTables 1.13.7 (MIT): https://github.com/DataTables/DataTables/tree/1.13.7
* jsPDF 4.2.1 (MIT): https://github.com/parallax/jsPDF/tree/v4.2.1

== Changelog ==

= 1.1.0 =
* New calculator builder, with a preview that calculates
* Tables, charts and conditional formatting
* Variables, named ranges, custom functions and circular references
* Label positions and cell addresses
* Reset, save and print buttons, saved calculators and usage
* Button and block for the page editors
* Sample calculators and documentation
* All scripts are part of the plugin

= 1.0.0 =
* Initial release

== Upgrade Notice ==

= 1.1.0 =
New calculator builder. Calculators made with 1.0.0 are not converted, so make them again.

=== WP CalxJS ===
Contributors: xsanisty
Tags: calculator, spreadsheet, forms, calculations
Requires at least: 5.0
Tested up to: 7.2
Stable tag: 1.1.0
License: MIT
License URI: https://opensource.org/licenses/MIT

Build calculators with spreadsheet formulas, and put them on your pages.

== Description ==

WP CalxJS adds a visual builder for calculators to WordPress. Drag fields, results, tables and charts to the canvas, and write formulas as in a spreadsheet. The results change while the visitor types.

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

1. Upload the plugin files to `/wp-content/plugins/wpcalx/`
2. Activate the plugin in the 'Plugins' menu
3. Open 'CalxJS' in the admin menu. It has six sample calculators to try, change or delete

== Usage ==

1. Choose 'CalxJS > Add New', and build the calculator
2. Click 'Preview' to check it, then 'Save Configuration'
3. Edit a page, and click the calculator button 'WP Calx' in the toolbar
4. Click 'Insert' next to the calculator

In other places, such as a page builder, use the shortcode `[wpcalx id="my-calculator"]`.

To let users see what they saved on a page of your site, use `[wpcalx_saved]`.

'CalxJS > Documentation' explains everything with pictures.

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

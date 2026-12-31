<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<h2>Tables</h2>
<p>Set the number of rows and columns, and click a cell or header to edit it.</p>
<?php $this->documentation_image('table-settings', 'The settings of a table, with its cells'); ?>

<p>A cell has a text or a formula. With a number format it shows <code>1234.5</code> as <code>$1,234.50</code>, and other formulas still use the number. The other tabs are for its style and <a href="<?php echo esc_url($this->documentation_url('conditional-formatting')); ?>">conditional formatting</a>.</p>
<?php $this->documentation_image('table-cell', 'The dialog of a table cell with the formula product*quantity'); ?>
<?php $this->documentation_image('table', 'The table on the page'); ?>

<h2>Addresses of cells</h2>
<ul>
    <li>In the same table, use cells as in a spreadsheet: <code>A1 * B1</code>. The header is not counted, so <code>A1</code> is the first cell below it.</li>
    <li>Elsewhere, put the table ID in front: <code>SUM(T1_B1:T1_B4)</code></li>
    <li>Give each table its own ID, such as <code>T1</code> and <code>T2</code>.</li>
</ul>

<h3>On the sheet of the form</h3>
<p>The form works as one sheet of a spreadsheet. Like a field, a table can have a place on it: enter the address of its first cell as <strong>Cell Address</strong>.</p>
<ul>
    <li>With <code>D5</code>, the first cell is both <code>T1_A1</code> and <code>D5</code>, and the cell to its right is <code>T1_B1</code> and <code>E5</code>.</li>
    <li>All formulas can use both, also in a range with fields: <code>SUM(A1:E8)</code></li>
    <li>In the formulas of this table, <code>A1</code> is then the cell <code>A1</code> of the form. Use <code>T1_A1</code> for its own first cell.</li>
    <li>Tables and fields can't use the same address.</li>
</ul>

<h2>Charts</h2>
<p>Add a series for each bar, line point or slice. Its formula can use fields, results and table cells.</p>
<?php $this->documentation_image('chart-series', 'The list of series in the settings of a chart'); ?>
<?php $this->documentation_image('chart', 'A bar chart on the page'); ?>

<p>A chart can fill the width of the page, or have its own width and alignment. Choose a ratio to keep its shape on small screens.</p>

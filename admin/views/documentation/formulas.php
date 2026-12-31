<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>Results, displays, table cells and charts have formulas. They work as in a spreadsheet, and can use the names of fields or their cell addresses.</p>
<?php $this->documentation_image('formula', 'The settings of a result, with the formula price * quantity'); ?>

<h2>Names</h2>
<ul>
    <li>A name starts with a letter, and has letters, numbers and <code>_</code>.</li>
    <li>Upper and lower case are the same: <code>Price</code> is <code>price</code>.</li>
    <li>Each name can be used once in a calculator.</li>
    <li>Give a result a name to use it in other formulas.</li>
</ul>

<h2>Cell addresses</h2>
<p>A field, result or <a href="<?php echo esc_url($this->documentation_url('tables-and-charts')); ?>">table</a> can also have a <strong>Cell Address</strong>, such as <code>A1</code>. Formulas can then use it as in a spreadsheet:</p>
<?php $this->documentation_image('address', 'Three costs with the cell addresses A1, A2 and A3'); ?>
<ul>
    <li><code>A1 + A2</code> is the same as adding them by name.</li>
    <li><code>SUM(A1:A3)</code> adds all fields from <code>A1</code> to <code>A3</code>. Addresses without a field count as empty.</li>
    <li>In a table without a cell address, <code>A1</code> is the cell of that table. Use the name of a field there.</li>
    <li>Each address can be used once. The row is at most 9999.</li>
</ul>

<h2>Operators</h2>
<table class="widefat striped">
    <tbody>
        <tr><td><code>+ - * /</code></td><td>Add, subtract, multiply, divide</td></tr>
        <tr><td><code>^</code></td><td>Power: <code>size ^ 2</code></td></tr>
        <tr><td><code>= &lt;&gt; &lt; &gt; &lt;= &gt;=</code></td><td>Compare: <code>quantity &gt;= 10</code></td></tr>
        <tr><td><code>&amp;</code></td><td>Join texts: <code>"Hello " &amp; person</code></td></tr>
        <tr><td><code>( )</code></td><td>Calculate this part first: <code>(price + shipping) * 2</code></td></tr>
    </tbody>
</table>

<h2>Values</h2>
<ul>
    <li>Put texts in double quotes: <code>"yes"</code></li>
    <li>Write percentages as a number: <code>price * 0.2</code>, not <code>20%</code></li>
    <li>Subtract dates to get the days between them: <code>return_date - departure</code></li>
</ul>

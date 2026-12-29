<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>Click <strong>Formula Settings</strong> in the builder for variables, named ranges and your own functions.</p>

<h2>Variables</h2>
<p>A value with a name, for numbers that are used more than once or change now and then. Start with <code>=</code> for a formula.</p>
<?php $this->documentation_image('variables', 'A variable tax with the value 0.1, and subtotal with a formula'); ?>

<p>Use it by name: <code>subtotal * (1 + tax)</code></p>

<h2>Named ranges</h2>
<p>One name for several cells or fields.</p>
<?php $this->documentation_image('ranges', 'A range costs with three fields, and lines with table cells'); ?>

<p>Use it in a function: <code>SUM(costs)</code></p>

<h2>Custom functions</h2>
<p>Your own functions, in JavaScript. Enter the inputs with commas between them. For a single calculation, <code>price * (1 - percent)</code> is enough. Longer code needs a <code>return</code>.</p>
<?php $this->documentation_image('functions', 'A function DISCOUNT that gives a discount on prices from 50'); ?>

<p>Use it in a formula: <code>DISCOUNT(price, 0.2)</code></p>
<ul>
    <li>The cells of a range are given as one array.</li>
    <li>Only users who may add unfiltered HTML, such as administrators, can change functions.</li>
</ul>

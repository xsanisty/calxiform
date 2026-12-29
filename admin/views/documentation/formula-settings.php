<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>Click <strong>Formula Settings</strong> in the builder for variables, named ranges and circular references.</p>

<h2>Variables</h2>
<p>A value with a name, for numbers that are used more than once or change now and then. Start with <code>=</code> for a formula.</p>
<?php $this->documentation_image('variables', 'A variable tax with the value 0.1, and subtotal with a formula'); ?>

<p>Use it by name: <code>subtotal * (1 + tax)</code></p>

<h2>Named ranges</h2>
<p>One name for several cells or fields.</p>
<?php $this->documentation_image('ranges', 'A range costs with three fields, and lines with table cells'); ?>

<p>Use it in a function: <code>SUM(costs)</code></p>

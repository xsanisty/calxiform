<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>Results, displays and table cells can change their look with their value.</p>
<?php $this->documentation_image('conditions', 'Three conditions: less than 0 is bad, less than 100 is a warning, at least 100 is good'); ?>

<p>The first condition that is met is used, so put the strictest one first. With the conditions above, the same result looks like this:</p>
<?php $this->documentation_image('conditions-result', 'A red, a yellow and a green result'); ?>

<p>To compare with a formula instead of a number, start with <code>=</code>, such as <code>=income</code> or <code>=income * 0.5</code>.</p>
<p>For a table cell, click the cell in the table settings and open the <strong>Conditions</strong> tab.</p>

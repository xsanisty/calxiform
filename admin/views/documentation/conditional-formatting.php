<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>Fields, results, displays and table cells can change their look with their value.</p>
<?php $this->documentation_image('conditions', 'Three conditions: less than 0 is bad, less than 100 is a warning, at least 100 is good'); ?>

<p>The first condition that is met is used, so put the strictest one first. With the conditions above, the same result looks like this:</p>
<?php $this->documentation_image('conditions-result', 'A red, a yellow and a green result'); ?>

<p>To compare with a formula instead of a number, start with <code>=</code>, such as <code>=income</code> or <code>=income * 0.5</code>.</p>
<p>Compare dates as <code>2027-01-31</code>, or with a formula such as <code>=TODAY()</code>.</p>
<p>A field that is empty has no formatting.</p>

<h2>Fields</h2>
<p>Use it to warn visitors about a value while they type:</p>
<?php $this->documentation_image('conditions-fields', 'A yellow number field, a red slider and a green choice'); ?>

<h2>Table cells</h2>
<p>For a table cell, click the cell in the table settings and open the <strong>Conditions</strong> tab.</p>

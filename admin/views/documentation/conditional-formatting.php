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

<h2>Hide</h2>
<p>Results, displays and table rows can also be hidden, on the page and in the printed PDF. Choose <strong>Hide</strong> for a result or display, or <strong>Hide the row</strong> for a table cell.</p>
<p>For example, a payment schedule has 360 rows, but a loan of 20 years needs only 240. In the payment column, add the condition <em>equal to</em> <code>0</code> with <strong>Hide the row</strong>.</p>
<p>What is hidden is still calculated, so a sum includes the hidden rows.</p>

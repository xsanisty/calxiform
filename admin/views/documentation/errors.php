<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>A formula that can't be calculated shows one of these:</p>
<?php $this->documentation_image('errors', 'Five results with an error'); ?>

<table class="widefat striped">
    <tbody>
        <tr><td><code>#NAME?</code></td><td>A name or function does not exist. Check the spelling, and that the field has this name.</td></tr>
        <tr><td><code>#DIV/0!</code></td><td>The formula divides by zero or by an empty field. Use <code>IFERROR(total / people, 0)</code>.</td></tr>
        <tr><td><code>NaN</code></td><td>The formula calculates with a text. Check that the field is a number field.</td></tr>
        <tr><td><code>#ERROR!</code></td><td>The formula has a mistake, often a missing bracket or quote.</td></tr>
    </tbody>
</table>

<h2>The calculator is not on the page</h2>
<ul>
    <li>Check that the shortcode is the same as under <strong>Calculator Settings</strong>.</li>
    <li>Click <strong>Save Configuration</strong> in the builder. Changes in a dialog are not on the page until then.</li>
</ul>

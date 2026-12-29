<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<h2>Label position</h2>
<p>Choose the default position under <strong>Calculator Settings</strong>. A field or result can have another position in its own settings.</p>
<?php $this->documentation_image('calculator-settings', 'The calculator settings'); ?>

<h3>Above</h3>
<?php $this->documentation_image('label-top', 'Labels above the fields'); ?>

<h3>Left or right</h3>
<p>If there is no room, such as on a phone, the labels move above the fields.</p>
<?php $this->documentation_image('label-left', 'Labels left of the fields'); ?>

<h3>Floating</h3>
<p>The label is in the field, and moves up when the field is used. Sliders, radio buttons and checkboxes keep it above.</p>
<?php $this->documentation_image('label-floating', 'Labels inside the fields'); ?>

<h3>Hidden</h3>
<p>The label is not shown, but screen readers still read it.</p>

<h2>Increment</h2>
<p>Number and currency fields and sliders have an <strong>Increment</strong>: how much the arrows or the slider change the value. In a field, visitors can still type values in between.</p>

<h2>Rows and groups</h2>
<ul>
    <li>A <strong>Row</strong> puts components next to each other, in columns.</li>
    <li>A <strong>Fieldset</strong> puts a border and a title around components.</li>
    <li>A <strong>Divider</strong> is a line between components. Set its style, thickness, color, width and the space above and below it.</li>
</ul>

<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>A calculator is made of fields for the visitor, and results that use those fields. This example multiplies a price by a quantity.</p>

<h2>1. Add components</h2>
<p>Drag components from the right panel to the canvas. Drag them on the canvas to change their order.</p>
<?php $this->documentation_image('builder', 'The builder, with a price, a quantity and a total on the canvas'); ?>

<h2>2. Set them up</h2>
<p>Click the pencil of a component to edit it. Give each field a <strong>name</strong>, such as <code>quantity</code>. Formulas use this name.</p>
<?php $this->documentation_image('component', 'The settings of a number field'); ?>

<h2>3. Add a result</h2>
<p>Add a <strong>Result</strong> from the Outputs tab, and use the names in its formula: <code>price * quantity</code></p>

<h2>4. Check it</h2>
<p><strong>Preview</strong> shows the calculator as visitors see it, without saving it.</p>
<?php $this->documentation_image('preview', 'The preview of the calculator'); ?>

<h2>5. Put it on a page</h2>
<p>Click <strong>Save Configuration</strong>. Then edit the page, and choose the calculator with the calculator button in the toolbar. You can also add the <strong>Calculator</strong> block.</p>
<?php $this->documentation_image('insert-block', 'The calculator button in the block editor, with a list of calculators'); ?>

<p>The classic editor has a <strong>Calculator</strong> button too, which adds the shortcode:</p>
<?php $this->documentation_image('insert-classic', 'The Calculator button in the classic editor'); ?>

<p>In other places, such as a page builder, enter the shortcode yourself. You find it under <strong>Calculator Settings</strong>:</p>
<p><code>[wpcalx id="my-calculator"]</code></p>

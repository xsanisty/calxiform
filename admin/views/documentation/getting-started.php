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
<p>Click <strong>Save Configuration</strong>. Then edit the page, put the cursor where the calculator should come, and click the calculator button <strong>CalxiForm</strong> in the toolbar.</p>
<p>In the classic editor:</p>
<?php $this->documentation_image('insert-classic', 'The toolbar of the classic editor with the button CalxiForm'); ?>

<p>In the block editor:</p>
<?php $this->documentation_image('insert-block', 'The toolbar of the block editor with the button CalxiForm'); ?>

<p>Choose a calculator from the list. <strong>Preview</strong> shows it first, <strong>Insert</strong> adds it to the page and closes the list.</p>
<?php $this->documentation_image('insert-dialog', 'The list of calculators, each with a Preview and an Insert button'); ?>

<ul>
    <li>The classic editor adds a shortcode. The calculator is shown on the page, not in the editor.</li>
    <li>The block editor adds a <strong>Calculator</strong> block, which shows the calculator. You can also add this block with the <strong>+</strong> button.</li>
    <li>In other places, such as a page builder, enter the shortcode yourself: <code>[calxiform id="my-calculator"]</code>. You find it under <strong>Calculator Settings</strong>.</li>
</ul>
<p>Changes that you save in the builder are shown on all pages with the calculator.</p>

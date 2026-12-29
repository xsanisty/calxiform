<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>Formulas that depend on each other are a circular reference. An example is a fee of 3% of the total, when the total includes the fee:</p>
<ul>
    <li><code>fee</code> is <code>total * 0.03</code></li>
    <li><code>total</code> is <code>amount + fee</code></li>
</ul>
<p>Under <strong>Formula Settings</strong> you choose what happens:</p>
<?php $this->documentation_image('circular', 'The settings for circular references'); ?>

<dl>
    <dt>Calculate once</dt>
    <dd>Each formula is calculated one time. This is the standard, and is not exact for formulas like these.</dd>
    <dt>Repeat until the results settle</dt>
    <dd>Calculates again until the results hardly change. This is right for most cases, such as the fee.</dd>
    <dt>Repeat until a condition is met</dt>
    <dd>Calculates again until a formula is true, such as <code>balance &gt;= 5000</code>.</dd>
</dl>
<p>With both ways of repeating, it stops after the number of rounds that you set. The fee, repeated until it settles:</p>
<?php $this->documentation_image('circular-result', 'An amount of 100, with a fee of 3.09 and a total of 103.09'); ?>

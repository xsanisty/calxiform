<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>The <strong>Inputs</strong> tab has three buttons for visitors. Buttons that follow each other are on one line.</p>
<?php $this->documentation_image('buttons', 'A calculator with the buttons Reset, Save and Print'); ?>

<h2>Reset</h2>
<p>Puts the first values back in all fields.</p>

<h2>Save</h2>
<p>Keeps the values for later. Visitors have to be logged in. Others are asked to log in first, and their values are kept while they do.</p>
<?php $this->documentation_image('save-dialog', 'The dialog of the Save button, with a name for the saved calculator'); ?>

<h3>For users</h3>
<p>If a calculator has a Save button, users find what they saved under <strong>My Saved Calculators</strong> in the admin menu, and in the menu with their name in the toolbar. <strong>Open</strong> shows the calculator on its page with the saved values. Saving it again can change it or make a new one.</p>
<?php $this->documentation_image('my-saved', 'The list My Saved Calculators'); ?>
<p>If your users don't see the admin area, put the list on a page: <code>[calxiform_saved]</code></p>

<h3>For administrators</h3>
<p>In the list of calculators, <strong>Saved Data</strong> shows what all users saved with a calculator.</p>
<?php $this->documentation_image('saved-data', 'The saved data of a calculator, with the values of a user'); ?>
<p>If you delete a calculator, a user or the plugin, the saved data is deleted too.</p>

<h2>Print</h2>
<p>Downloads the calculator as a PDF, with the values and charts of that moment. Set the title, paper size and orientation in the settings of the button.</p>
<?php $this->documentation_image('pdf', 'The PDF of a calculator'); ?>
<p>Images in paragraphs are left out.</p>

<h2>Usage</h2>
<p><strong>CalxiForm &gt; Usage</strong> shows how often the calculators are used, saved and printed.</p>
<?php $this->documentation_image('usage', 'The usage of the calculators in the last 30 days'); ?>
<ul>
    <li>A calculator is used when a visitor changes a value. That is counted once each time the page is opened.</li>
    <li>Previews are not counted, but your own visits to the site are.</li>
    <li>Only the numbers for each day are kept, nothing about the visitor.</li>
</ul>

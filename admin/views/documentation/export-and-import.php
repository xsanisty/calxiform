<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>Share a calculator with others, or take it to another site. The file is JSON, which is plain text.</p>
<?php $this->documentation_image('export-and-import', 'The list of calculators, with the buttons Import, Export All and Export'); ?>

<h2>Export</h2>
<p>In the list of calculators, click <strong>Export</strong> next to a calculator. <strong>Export All</strong> puts all calculators in one file.</p>
<p>To export some of them, select them, choose <strong>Export</strong> under <strong>Bulk actions</strong> and click <strong>Apply</strong>. <strong>Delete</strong> is there too. The selection stays when you go to another page of the list.</p>
<p>What users saved and the usage are not in the file.</p>

<h2>Import</h2>
<p>Click <strong>Import</strong> and choose the file. The calculators in it are added, and never replace the ones you have. If a shortcode is already in use, the new calculator gets another one, such as <code>loan-calculator-2</code>.</p>
<p>The file is checked first. If something is wrong with it, nothing is imported.</p>

<h2>Versions</h2>
<p>The file has the version of its format, so newer versions of CalxiForm can still read it. If a file is newer than your plugin, update the plugin first.</p>

<?php
/**
 * Page shown in the preview of the builder
 *
 * @var string $calculator HTML of the calculator
 */

if (!defined('ABSPATH')) {
    exit;
}
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="utf-8">
    <title>Preview</title>
    <?php wp_print_styles('wpcalx-frontend'); ?>
    <style>
        /* The theme sets the font on the site */
        body, input, select { font-family: sans-serif; }
    </style>
</head>
<body>
    <?php echo $calculator; ?>
    <?php wp_print_scripts(array('chartjs', 'wpcalx-frontend', 'wpcalx-buttons')); ?>
</body>
</html>

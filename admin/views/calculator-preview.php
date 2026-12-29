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
    <?php wp_print_styles('calxiform-frontend'); ?>
    <style>
        /* The theme sets the font on the site */
        body, input, select { font-family: sans-serif; }
    </style>
</head>
<body>
    <?php echo $calculator; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by the renderer ?>
    <?php wp_print_scripts(array('chartjs', 'calxiform-frontend', 'calxiform-buttons')); ?>
</body>
</html>

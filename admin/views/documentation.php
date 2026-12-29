<?php
/**
 * Documentation page: a menu, and the section from admin/views/documentation/
 */

if (!defined('ABSPATH')) {
    exit;
}

$slugs = array_keys($sections);
$position = array_search($current, $slugs, true);
?>
<div class="wrap wpcalx-documentation">
    <nav class="wpcalx-documentation-menu" aria-label="Documentation">
        <?php foreach ($sections as $slug => $section) : ?>
            <a href="<?php echo esc_url($this->documentation_url($slug)); ?>" <?php echo $slug === $current ? 'aria-current="page"' : ''; ?>>
                <?php echo esc_html($section['title']); ?>
            </a>
        <?php endforeach; ?>
    </nav>

    <div class="wpcalx-documentation-content">
        <h1><?php echo esc_html($sections[$current]['title']); ?></h1>
        <hr class="wp-header-end">

        <?php include WPCALX_PLUGIN_DIR . 'admin/views/documentation/' . $current . '.php'; ?>

        <div class="wpcalx-documentation-next">
            <?php foreach (array('Previous' => $position - 1, 'Next' => $position + 1) as $label => $index) : ?>
                <?php if (isset($slugs[$index])) : ?>
                    <a class="button" href="<?php echo esc_url($this->documentation_url($slugs[$index])); ?>">
                        <?php echo esc_html($label . ': ' . $sections[$slugs[$index]]['title']); ?>
                    </a>
                <?php endif; ?>
            <?php endforeach; ?>
        </div>
    </div>
</div>

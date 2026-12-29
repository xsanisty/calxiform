<?php
if (!defined('ABSPATH')) {
    exit;
}

$is_edit = isset($calculator) && $calculator;
$title = $is_edit ? 'Edit Calculator' : 'Add New Calculator';
?>

<div class="wrap">
    <h1><?php echo esc_html($title); ?></h1>

    <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" id="calxiform-calculator-form">
        <?php wp_nonce_field('calxiform_save_calculator'); ?>
        <input type="hidden" name="action" value="calxiform_save_calculator">
        <?php if ($is_edit): ?>
            <input type="hidden" name="calculator_id" value="<?php echo esc_attr($calculator->id); ?>">
        <?php endif; ?>

        <table class="form-table">
            <tr>
                <th scope="row">
                    <label for="calculator-name">Calculator Name *</label>
                </th>
                <td>
                    <input type="text"
                           id="calculator-name"
                           name="name"
                           class="regular-text"
                           value="<?php echo $is_edit ? esc_attr($calculator->name) : ''; ?>"
                           required>
                    <p class="description">Enter a descriptive name for this calculator</p>
                </td>
            </tr>

            <tr>
                <th scope="row">
                    <label for="calculator-shortcode">Shortcode ID *</label>
                </th>
                <td>
                    <input type="text"
                           id="calculator-shortcode"
                           name="shortcode"
                           class="regular-text"
                           value="<?php echo $is_edit ? esc_attr($calculator->shortcode) : ''; ?>"
                           pattern="[a-z0-9-]+"
                           required>
                    <p class="description">Use lowercase letters, numbers, and hyphens only (e.g., loan-calculator)</p>
                    <?php if ($is_edit): ?>
                        <p class="description"><strong>Shortcode:</strong> <code>[calxiform id="<?php echo esc_attr($calculator->shortcode); ?>"]</code></p>
                    <?php endif; ?>
                </td>
            </tr>

            <tr>
                <th scope="row">
                    <label for="calculator-description">Description</label>
                </th>
                <td>
                    <textarea id="calculator-description"
                              name="description"
                              rows="3"
                              class="large-text"><?php echo $is_edit ? esc_textarea($calculator->description) : ''; ?></textarea>
                    <p class="description">Brief description of what this calculator does</p>
                </td>
            </tr>

            <?php if (!$is_edit): ?>
            <tr>
                <th scope="row">
                    <label>Calculator Configuration</label>
                </th>
                <td>
                    <p class="description">After creating the calculator, use the <strong>Builder</strong> to configure components and formulas.</p>
                </td>
            </tr>
            <?php endif; ?>
        </table>

        <p class="submit">
            <input type="submit" name="submit" id="submit" class="button button-primary" value="<?php echo $is_edit ? 'Update Calculator' : 'Create Calculator'; ?>">
            <a href="<?php echo esc_url(admin_url('admin.php?page=calxiform')); ?>" class="button">Cancel</a>
            <?php if ($is_edit): ?>
                <a href="<?php echo esc_url(admin_url('admin.php?page=calxiform-build&id=' . $calculator->id)); ?>" class="button button-secondary">
                    <span class="dashicons dashicons-admin-generic" style="vertical-align: middle;"></span> Open Builder
                </a>
            <?php endif; ?>
        </p>
    </form>
</div>

<script>

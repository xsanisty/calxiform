<?php
/**
 * List of saved calculations, in the admin area and for [calxiform_saved]
 *
 * @var array $saves
 * @var int   $page
 * @var int   $pages
 * @var bool  $show_user Show who saved it, instead of the calculator
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!$saves) {
    echo '<p>' . ($show_user ? 'Nobody has saved this calculator yet.' : 'You have no saved calculators yet. Use the Save button of a calculator.') . '</p>';
    return;
}

// The site has no styles for the buttons of the admin area
$button = is_admin() ? 'button button-small' : 'calxiform-button calxiform-button-secondary';
$date_format = get_option('date_format') . ' ' . get_option('time_format');
?>
<div class="calxiform-saves">
    <table class="wp-list-table widefat striped">
        <thead>
            <tr>
                <th>Name</th>
                <th><?php echo $show_user ? 'User' : 'Calculator'; ?></th>
                <th>Values</th>
                <th>Saved</th>
                <th><span class="screen-reader-text">Actions</span></th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($saves as $save) : ?>
                <?php
                $data = json_decode($save->data, true);
                $user = $show_user ? get_userdata($save->user_id) : null;
                ?>
                <tr>
                    <td><strong><?php echo esc_html($save->name); ?></strong></td>
                    <td><?php echo esc_html($show_user ? ($user ? $user->display_name : 'Unknown') : $save->calculator); ?></td>
                    <td>
                        <?php if (!empty($data['summary'])) : ?>
                            <details>
                                <summary>Show values</summary>
                                <dl>
                                    <?php foreach ($data['summary'] as $item) : ?>
                                        <div>
                                            <dt><?php echo esc_html($item['label']); ?></dt>
                                            <dd><?php echo esc_html($item['text']); ?></dd>
                                        </div>
                                    <?php endforeach; ?>
                                </dl>
                            </details>
                        <?php endif; ?>
                    </td>
                    <td><?php echo esc_html(get_date_from_gmt($save->updated_at, $date_format)); ?></td>
                    <td><div class="calxiform-buttons">
                        <a class="<?php echo esc_attr($button); ?>" href="<?php echo esc_url(add_query_arg('calxiform_saved', $save->id, $save->url)); ?>">Open</a>
                        <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" onsubmit="return confirm('Delete this saved calculator?')">
                            <input type="hidden" name="action" value="calxiform_delete_values">
                            <input type="hidden" name="id" value="<?php echo esc_attr($save->id); ?>">
                            <?php wp_nonce_field('calxiform_delete_values_' . $save->id, '_wpnonce', true); ?>
                            <button type="submit" class="<?php echo esc_attr($button); ?> button-link-delete">Delete</button>
                        </form>
                    </div></td>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
    <?php if ($pages > 1) : ?>
        <p class="calxiform-saves-pages">
            <?php echo wp_kses_post(paginate_links(array('base' => add_query_arg('saved_page', '%#%'), 'format' => '', 'current' => $page, 'total' => $pages))); ?>
        </p>
    <?php endif; ?>
</div>

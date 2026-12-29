<?php
/**
 * Usage page: a chart by day and the totals by calculator
 *
 * @var int   $period      Number of days
 * @var array $days        Totals by day
 * @var array $totals      Totals by calculator ID
 * @var array $calculators
 */

if (!defined('ABSPATH')) {
    exit;
}
?>
<div class="wrap">
    <h1>Usage</h1>
    <p>
        <?php foreach (array(7, 30, 90, 365) as $count) : ?>
            <a class="button <?php echo $count === $period ? 'button-primary' : ''; ?>"
               href="<?php echo esc_url(admin_url('admin.php?page=calxiform-usage&days=' . $count)); ?>">Last <?php echo (int) $count; ?> days</a>
        <?php endforeach; ?>
    </p>

    <div class="calxiform-usage-chart">
        <canvas id="calxiform-usage-chart" data-days="<?php echo esc_attr(wp_json_encode($days)); ?>"></canvas>
    </div>

    <table class="wp-list-table widefat striped calxiform-usage-table">
        <thead>
            <tr><th>Calculator</th><th>Used</th><th>Saved</th><th>Printed</th></tr>
        </thead>
        <tbody>
            <?php foreach ($calculators as $calculator) : ?>
                <?php $usage = isset($totals[$calculator->id]) ? $totals[$calculator->id] : array_fill_keys(CalxiForm_Usage::EVENTS, 0); ?>
                <tr>
                    <td><strong><?php echo esc_html($calculator->name); ?></strong></td>
                    <?php foreach (CalxiForm_Usage::EVENTS as $event) : ?>
                        <td><?php echo esc_html(number_format_i18n($usage[$event])); ?></td>
                    <?php endforeach; ?>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
    <p class="description">A calculator is used when a visitor changes a value, counted once each time the page is opened. Previews are not counted.</p>
</div>

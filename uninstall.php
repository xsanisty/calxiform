<?php
/**
 * Deletes everything the plugin saved, when it is deleted in WordPress
 */

if (!defined('WP_UNINSTALL_PLUGIN')) {
    exit;
}

function calxiform_uninstall_site() {
    global $wpdb;

    foreach (array('calculators', 'saves', 'usage') as $table) {
        $wpdb->query($wpdb->prepare('DROP TABLE IF EXISTS %i', $wpdb->prefix . 'calxiform_' . $table));
    }

    delete_option('calxiform_db_version');
    delete_option('calxiform_samples_installed');
}

if (is_multisite()) {
    foreach (get_sites(array('fields' => 'ids', 'number' => 0)) as $calxiform_site) {
        switch_to_blog($calxiform_site);
        calxiform_uninstall_site();
        restore_current_blog();
    }
} else {
    calxiform_uninstall_site();
}

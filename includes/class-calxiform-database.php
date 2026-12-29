<?php
/**
 * Database handler for CalxiForm
 */

if (!defined('ABSPATH')) {
    exit;
}

class CalxiForm_Database {
    // Change it when the tables change
    const VERSION = 2;

    private static $instance = null;
    private $table_name;

    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        global $wpdb;
        $this->table_name = $wpdb->prefix . 'calxiform_calculators';
    }

    /**
     * Create database tables
     */
    public static function create_tables() {
        global $wpdb;

        $table_name = $wpdb->prefix . 'calxiform_calculators';
        $charset_collate = $wpdb->get_charset_collate();

        $sql = "CREATE TABLE IF NOT EXISTS $table_name (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            name varchar(255) NOT NULL,
            description text,
            config longtext NOT NULL,
            shortcode varchar(100) NOT NULL,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            UNIQUE KEY shortcode (shortcode)
        ) $charset_collate;";

        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);

        // Values that users saved, the times are in GMT
        dbDelta("CREATE TABLE {$wpdb->prefix}calxiform_saves (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            calculator_id bigint(20) NOT NULL,
            user_id bigint(20) NOT NULL,
            name varchar(200) NOT NULL,
            data longtext NOT NULL,
            url text NOT NULL,
            created_at datetime NOT NULL,
            updated_at datetime NOT NULL,
            PRIMARY KEY  (id),
            KEY calculator_id (calculator_id),
            KEY user_id (user_id)
        ) $charset_collate;");

        // Totals by day
        dbDelta("CREATE TABLE {$wpdb->prefix}calxiform_usage (
            calculator_id bigint(20) NOT NULL,
            day date NOT NULL,
            event varchar(20) NOT NULL,
            total bigint(20) NOT NULL DEFAULT 0,
            PRIMARY KEY  (calculator_id,day,event)
        ) $charset_collate;");

        update_option('calxiform_db_version', self::VERSION);
    }

    /**
     * Add the new tables after an update, as WordPress only activates a plugin once
     */
    public static function maybe_upgrade() {
        if ((int) get_option('calxiform_db_version') !== self::VERSION) {
            self::create_tables();
        }
    }

    /**
     * Get all calculators
     */
    public function get_all_calculators() {
        global $wpdb;
        return $wpdb->get_results($wpdb->prepare('SELECT * FROM %i ORDER BY created_at DESC', $this->table_name));
    }

    /**
     * Get calculator by ID
     */
    public function get_calculator($id) {
        global $wpdb;
        return $wpdb->get_row($wpdb->prepare(
            'SELECT * FROM %i WHERE id = %d',
            $this->table_name,
            $id
        ));
    }

    /**
     * Get calculator by shortcode
     */
    public function get_calculator_by_shortcode($shortcode) {
        global $wpdb;
        return $wpdb->get_row($wpdb->prepare(
            'SELECT * FROM %i WHERE shortcode = %s',
            $this->table_name,
            $shortcode
        ));
    }

    /**
     * Create calculator
     */
    public function create_calculator($data) {
        global $wpdb;

        $wpdb->insert(
            $this->table_name,
            array(
                'name' => sanitize_text_field($data['name']),
                'description' => sanitize_textarea_field($data['description']),
                'config' => $data['config'],
                'shortcode' => sanitize_text_field($data['shortcode'])
            ),
            array('%s', '%s', '%s', '%s')
        );

        return $wpdb->insert_id;
    }

    /**
     * Update calculator
     */
    public function update_calculator($id, $data) {
        global $wpdb;

        // Build the update data array - only include fields that are provided
        $updated_data = array();
        $updated_formats = array();

        if (isset($data['name'])) {
            $updated_data['name'] = sanitize_text_field($data['name']);
            $updated_formats[] = '%s';
        }

        if (isset($data['description'])) {
            $updated_data['description'] = sanitize_textarea_field($data['description']);
            $updated_formats[] = '%s';
        }

        if (isset($data['shortcode'])) {
            $updated_data['shortcode'] = sanitize_text_field($data['shortcode']);
            $updated_formats[] = '%s';
        }

        if (isset($data['config'])) {
            $updated_data['config'] = $data['config'];
            $updated_formats[] = '%s';
        }

        // Only proceed if there's something to update
        if (empty($updated_data)) {
            return false;
        }

        return $wpdb->update(
            $this->table_name,
            $updated_data,
            array('id' => $id),
            $updated_formats,
            array('%d')
        );
    }

    /**
     * Delete calculator, with what users saved and its usage
     */
    public function delete_calculator($id) {
        global $wpdb;

        CalxiForm_Saves::get_instance()->delete_for_calculator($id);
        CalxiForm_Usage::get_instance()->delete_for_calculator($id);

        return $wpdb->delete(
            $this->table_name,
            array('id' => $id),
            array('%d')
        );
    }
}

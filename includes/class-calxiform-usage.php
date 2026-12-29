<?php
/**
 * Counts how often calculators are used, saved and printed
 *
 * There is one number per calculator, event and day, and nothing about the visitor.
 */

if (!defined('ABSPATH')) {
    exit;
}

class CalxiForm_Usage {
    const EVENTS = array('used', 'saved', 'printed');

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
        $this->table_name = $wpdb->prefix . 'calxiform_usage';

        add_action('wp_ajax_calxiform_track', array($this, 'ajax_track'));
        add_action('wp_ajax_nopriv_calxiform_track', array($this, 'ajax_track'));
    }

    /**
     * Called by the calculators on the site. Without a nonce, as a cached page would have an old one
     */
    public function ajax_track() {
        // phpcs:disable WordPress.Security.NonceVerification.Missing -- Open to visitors, it only adds one to a number
        $event = isset($_POST['event']) ? sanitize_key($_POST['event']) : '';
        $id = isset($_POST['calculator']) ? intval($_POST['calculator']) : 0;
        // phpcs:enable

        // Saving is counted when it is done, see CalxiForm_Saves
        if (!in_array($event, array('used', 'printed'), true) || !CalxiForm_Database::get_instance()->get_calculator($id)) {
            wp_send_json_error('Unknown event', 400);
        }

        $this->count($id, $event);
        wp_send_json_success();
    }

    public function count($calculator_id, $event) {
        global $wpdb;
        $wpdb->query($wpdb->prepare(
            'INSERT INTO %i (calculator_id, day, event, total) VALUES (%d, %s, %s, 1)
            ON DUPLICATE KEY UPDATE total = total + 1',
            $this->table_name,
            $calculator_id,
            current_time('Y-m-d'),
            $event
        ));
    }

    /**
     * Totals by calculator ID, as array('used' => 0, 'saved' => 0, 'printed' => 0)
     *
     * @param string $since First day, all days if it is empty
     */
    public function get_totals($since = '') {
        global $wpdb;
        $rows = $wpdb->get_results($wpdb->prepare(
            'SELECT calculator_id, event, SUM(total) AS total FROM %i
            WHERE day >= %s GROUP BY calculator_id, event',
            $this->table_name,
            $since ?: '1970-01-01'
        ));

        $totals = array();
        foreach ($rows as $row) {
            $totals += array($row->calculator_id => array_fill_keys(self::EVENTS, 0));
            $totals[$row->calculator_id][$row->event] = (int) $row->total;
        }

        return $totals;
    }

    /**
     * Totals of all calculators for each of the last days, as array('2027-01-31' => array('used' => 0, ...))
     */
    public function get_days($count) {
        global $wpdb;
        $today = strtotime(current_time('Y-m-d') . ' UTC');

        $days = array();
        for ($i = $count - 1; $i >= 0; $i--) {
            $days[gmdate('Y-m-d', $today - $i * DAY_IN_SECONDS)] = array_fill_keys(self::EVENTS, 0);
        }

        $rows = $wpdb->get_results($wpdb->prepare(
            'SELECT day, event, SUM(total) AS total FROM %i WHERE day >= %s GROUP BY day, event',
            $this->table_name,
            key($days)
        ));
        foreach ($rows as $row) {
            if (isset($days[$row->day])) {
                $days[$row->day][$row->event] = (int) $row->total;
            }
        }

        return $days;
    }

    public function delete_for_calculator($calculator_id) {
        global $wpdb;
        $wpdb->delete($this->table_name, array('calculator_id' => $calculator_id), array('%d'));
    }
}

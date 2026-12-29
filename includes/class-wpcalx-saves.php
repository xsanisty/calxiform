<?php
/**
 * Calculations that visitors save with the Save button
 *
 * They belong to a user, so visitors have to log in. Users find theirs under
 * "My saved calculators" in the admin menu, or on a page with [wpcalx_saved].
 */

if (!defined('ABSPATH')) {
    exit;
}

class WPCalx_Saves {
    const PER_PAGE = 20;
    const MAX_SIZE = 65536;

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
        $this->table_name = $wpdb->prefix . 'wpcalx_saves';

        add_action('wp_ajax_wpcalx_save_values', array($this, 'ajax_save'));
        add_action('wp_ajax_wpcalx_get_values', array($this, 'ajax_get'));
        add_action('admin_post_wpcalx_delete_values', array($this, 'handle_delete'));
        add_action('admin_menu', array($this, 'add_menu'), 20);
        add_action('admin_bar_menu', array($this, 'add_toolbar_link'));
        add_action('deleted_user', array($this, 'delete_for_user'));
        add_shortcode('wpcalx_saved', array($this, 'render_shortcode'));
    }

    /* ---------- Data ---------- */

    public function get($id) {
        global $wpdb;
        return $wpdb->get_row($wpdb->prepare("SELECT * FROM {$this->table_name} WHERE id = %d", $id));
    }

    /**
     * One page of the saved calculations, the last changed ones first
     *
     * @param string $column 'user_id' or 'calculator_id'
     * @param int    $id
     * @param int    $page   From 1
     * @return array Rows, and the number of pages
     */
    private function get_page($column, $id, $page) {
        global $wpdb;
        $where = $wpdb->prepare($column === 'user_id' ? 's.user_id = %d' : 's.calculator_id = %d', $id);
        $total = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$this->table_name} s WHERE $where");
        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT s.*, c.name AS calculator FROM {$this->table_name} s
            LEFT JOIN {$wpdb->prefix}wpcalx_calculators c ON c.id = s.calculator_id
            WHERE $where ORDER BY s.updated_at DESC, s.id DESC LIMIT %d OFFSET %d",
            self::PER_PAGE,
            ($page - 1) * self::PER_PAGE
        ));

        return array($rows, (int) ceil($total / self::PER_PAGE));
    }

    /**
     * Number of saved calculations by calculator ID
     */
    public function get_counts() {
        global $wpdb;
        $rows = $wpdb->get_results("SELECT calculator_id, COUNT(*) AS total FROM {$this->table_name} GROUP BY calculator_id");
        return array_map('intval', wp_list_pluck($rows, 'total', 'calculator_id'));
    }

    public function delete_for_calculator($calculator_id) {
        global $wpdb;
        $wpdb->delete($this->table_name, array('calculator_id' => $calculator_id), array('%d'));
    }

    public function delete_for_user($user_id) {
        global $wpdb;
        $wpdb->delete($this->table_name, array('user_id' => $user_id), array('%d'));
    }

    /**
     * Users can open and delete their own, administrators all
     */
    private function can_access($save) {
        return $save && ((int) $save->user_id === get_current_user_id() || current_user_can('manage_options'));
    }

    /* ---------- Requests ---------- */

    /**
     * Ajax: Save the values of a calculator, as a new one or over one of the user
     */
    public function ajax_save() {
        global $wpdb;
        check_ajax_referer('wpcalx_saves');

        $post = wp_unslash($_POST);
        $calculator = WPCalx_Database::get_instance()->get_calculator(isset($post['calculator']) ? intval($post['calculator']) : 0);
        $data = isset($post['data']) && strlen($post['data']) <= self::MAX_SIZE ? json_decode($post['data'], true) : null;

        if (!$calculator || !is_array($data)) {
            wp_send_json_error('The calculator can\'t be saved', 400);
        }

        $name = isset($post['name']) ? trim(wp_check_invalid_utf8($post['name'])) : '';
        $row = array(
            'name' => mb_substr($name === '' ? $calculator->name : $name, 0, 200),
            'data' => wp_json_encode($this->sanitize_data($data)),
            'url' => esc_url_raw(wp_validate_redirect(isset($post['url']) ? $post['url'] : '', home_url('/'))),
            'updated_at' => current_time('mysql', true),
        );

        $id = isset($post['id']) ? intval($post['id']) : 0;
        if ($id) {
            $save = $this->get($id);
            if (!$save || (int) $save->user_id !== get_current_user_id() || $save->calculator_id !== $calculator->id) {
                wp_send_json_error('The saved calculator was not found', 404);
            }
            $done = $wpdb->update($this->table_name, $row, array('id' => $id));
        } else {
            $done = $wpdb->insert($this->table_name, $row + array(
                'calculator_id' => $calculator->id,
                'user_id' => get_current_user_id(),
                'created_at' => $row['updated_at'],
            ));
            $id = $wpdb->insert_id;
        }

        if ($done === false) {
            wp_send_json_error('The calculator can\'t be saved', 500);
        }

        WPCalx_Usage::get_instance()->count($calculator->id, 'saved');
        wp_send_json_success(array('id' => $id, 'name' => $row['name']));
    }

    /**
     * Keep only the expected texts, as they were typed. They are escaped where they are shown
     *
     * @param array $data 'values' by component ID to fill in the calculator, 'summary' to show in the lists
     */
    private function sanitize_data($data) {
        $clean = array('values' => array(), 'summary' => array());

        foreach (isset($data['values']) ? (array) $data['values'] : array() as $id => $value) {
            $clean['values'][$id] = is_array($value) ? array_map(array($this, 'to_text'), array_values($value)) : $this->to_text($value);
        }

        foreach (isset($data['summary']) ? (array) $data['summary'] : array() as $item) {
            if (isset($item['label'], $item['text'])) {
                $clean['summary'][] = array('label' => $this->to_text($item['label']), 'text' => $this->to_text($item['text']));
            }
        }

        // An empty list has to stay an object
        $clean['values'] = (object) $clean['values'];
        return $clean;
    }

    private function to_text($value) {
        return is_scalar($value) ? (string) $value : '';
    }

    /**
     * Ajax: Get saved values to fill in the calculator
     */
    public function ajax_get() {
        check_ajax_referer('wpcalx_saves');
        $save = $this->get(isset($_POST['id']) ? intval($_POST['id']) : 0);

        if (!$this->can_access($save)) {
            wp_send_json_error('The saved calculator was not found', 404);
        }

        $data = json_decode($save->data);
        wp_send_json_success(array(
            'id' => (int) $save->id,
            'calculator' => (int) $save->calculator_id,
            'name' => $save->name,
            'values' => $data->values,
            'own' => (int) $save->user_id === get_current_user_id(),
        ));
    }

    public function handle_delete() {
        global $wpdb;
        $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
        check_admin_referer('wpcalx_delete_values_' . $id);

        if (!$this->can_access($this->get($id))) {
            wp_die('The saved calculator was not found', '', array('response' => 404));
        }

        $wpdb->delete($this->table_name, array('id' => $id), array('%d'));
        wp_safe_redirect(wp_get_referer() ?: $this->my_url());
        exit;
    }

    /* ---------- Lists ---------- */

    public function my_url() {
        return admin_url('admin.php?page=wpcalx-saved');
    }

    /**
     * Administrators have it in the menu of the plugin, other users don't see that menu
     */
    public function add_menu() {
        $page = array('My Saved Calculators', 'My Saved Calculators', 'read', 'wpcalx-saved', array($this, 'render_my_page'));

        if (current_user_can('manage_options')) {
            add_submenu_page('wpcalx', ...$page);
        } else {
            add_menu_page(...array_merge($page, array('dashicons-calculator', 30)));
        }

        // Opened with the button in the list of calculators
        add_submenu_page('', 'Saved Data', 'Saved Data', 'manage_options', 'wpcalx-saved-data', array($this, 'render_admin_page'));
    }

    /**
     * Link in the menu with the name of the user, also on the site
     */
    public function add_toolbar_link($toolbar) {
        if (is_user_logged_in()) {
            $toolbar->add_node(array(
                'parent' => 'user-actions',
                'id' => 'wpcalx-saved',
                'title' => 'My saved calculators',
                'href' => $this->my_url(),
            ));
        }
    }

    public function render_my_page() {
        echo '<div class="wrap"><h1>My Saved Calculators</h1>';
        echo $this->render_list('user_id', get_current_user_id());
        echo '</div>';
    }

    public function render_admin_page() {
        $calculator = WPCalx_Database::get_instance()->get_calculator(isset($_GET['id']) ? intval($_GET['id']) : 0);
        if (!$calculator) {
            wp_die('Calculator not found');
        }

        echo '<div class="wrap"><h1 class="wp-heading-inline">Saved Data: ' . esc_html($calculator->name) . '</h1>';
        echo ' <a class="page-title-action" href="' . esc_url(admin_url('admin.php?page=wpcalx')) . '">Back to List</a><hr class="wp-header-end">';
        echo $this->render_list('calculator_id', $calculator->id);
        echo '</div>';
    }

    /**
     * [wpcalx_saved], the list of the user on a page of the site
     */
    public function render_shortcode() {
        if (!is_user_logged_in()) {
            return '<p class="wpcalx-saves-login"><a href="' . esc_url(wp_login_url(get_permalink() ?: home_url('/'))) . '">Log in</a> to see your saved calculators.</p>';
        }

        return $this->render_list('user_id', get_current_user_id());
    }

    private function render_list($column, $id) {
        $page = isset($_GET['saved_page']) ? max(1, intval($_GET['saved_page'])) : 1;
        list($saves, $pages) = $this->get_page($column, $id, $page);
        $show_user = $column === 'calculator_id';

        ob_start();
        include WPCALX_PLUGIN_DIR . 'includes/views/saved-list.php';
        return ob_get_clean();
    }
}

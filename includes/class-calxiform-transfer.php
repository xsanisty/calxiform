<?php
/**
 * Export and import of calculators, as a JSON file to share with others
 *
 * {
 *     "format": "calxiform",
 *     "schemaVersion": 1,
 *     "calculators": [{ "name": "", "shortcode": "", "description": "", "config": { "settings": {}, "components": [] } }]
 * }
 *
 * A file can come from anybody, so nothing of it is saved without a check. The builder
 * shows many settings as they are, see clean_text().
 */

if (!defined('ABSPATH')) {
    exit;
}

class CalxiForm_Transfer {
    const FORMAT = 'calxiform';

    // Raise it when older versions of the plugin can't read a file anymore, and change older files in upgrade()
    const SCHEMA_VERSION = 1;

    // In bytes
    const MAX_SIZE = 5242880;

    // Components that can be imported, as in assets/js/builder/core/ComponentRegistry.js
    const TYPES = array(
        'text', 'number', 'currency', 'date', 'slider', 'select', 'radio', 'checkbox', 'reset', 'save', 'print',
        'result', 'display', 'row', 'section', 'fieldset', 'heading', 'paragraph', 'divider', 'table', 'chart',
    );

    // Settings that can have any text, as they are always escaped
    const TEXTS = array(
        'label', 'helpText', 'placeholder', 'text', 'title', 'legend', 'formula', 'name', 'currency', 'currencySymbol',
        'value', 'defaultValue', 'checkedValue', 'uncheckedValue', 'operator', 'range', 'stopWhen',
    );

    // Settings that are a list, each has a check of its own
    const LISTS = array('options', 'dataSource', 'headers', 'cells', 'conditions', 'components');

    // Smallest and largest value
    const LIMITS = array('rows' => array(1, 1000), 'cols' => array(1, 100), 'columns' => array(1, 4), 'column' => array(0, 3));

    private static $instance = null;

    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_action('admin_post_calxiform_export', array($this, 'handle_export'));
        add_action('wp_ajax_calxiform_import', array($this, 'ajax_import'));
    }

    /* ---------- Export ---------- */

    /**
     * Address that downloads all calculators, or some of them with &id=1,2
     */
    public function export_url() {
        return admin_url('admin-post.php?action=calxiform_export&_wpnonce=' . wp_create_nonce('calxiform_export'));
    }

    public function handle_export() {
        check_admin_referer('calxiform_export');

        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized');
        }

        $db = CalxiForm_Database::get_instance();
        $name = 'calculators-' . wp_date('Y-m-d');

        if (isset($_GET['id'])) {
            $ids = wp_parse_id_list(sanitize_text_field(wp_unslash($_GET['id'])));
            $calculators = array_values(array_filter(array_map(array($db, 'get_calculator'), $ids)));
            if (!$calculators) {
                wp_die('Calculator not found');
            }
            if (count($calculators) === 1) {
                $name = $calculators[0]->shortcode;
            }
        } else {
            $calculators = $db->get_all_calculators();
        }

        nocache_headers();
        header('Content-Type: application/json; charset=utf-8');
        header('Content-Disposition: attachment; filename="calxiform-' . sanitize_file_name($name) . '.json"');
        echo wp_json_encode($this->export($calculators), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }

    /**
     * @param array $calculators Rows of the database
     * @return array Content of the file
     */
    public function export($calculators) {
        return array(
            'format' => self::FORMAT,
            'schemaVersion' => self::SCHEMA_VERSION,
            'calculators' => array_map(function ($calculator) {
                // Decoded to objects, as an array would turn an empty {} into []
                $config = json_decode($calculator->config);

                return array(
                    'name' => $calculator->name,
                    'shortcode' => $calculator->shortcode,
                    'description' => (string) $calculator->description,
                    'config' => array(
                        'settings' => isset($config->settings) ? $config->settings : new stdClass(),
                        'components' => isset($config->components) ? $config->components : array(),
                    ),
                );
            }, $calculators),
        );
    }

    /* ---------- Import ---------- */

    public function ajax_import() {
        check_ajax_referer('calxiform_ajax_nonce', 'nonce');

        if (!current_user_can('manage_options')) {
            wp_send_json_error('Unauthorized');
        }

        try {
            // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON, checked in read()
            $calculators = $this->read(isset($_POST['data']) ? wp_unslash($_POST['data']) : '');
            wp_send_json_success(array('message' => $this->import($calculators)));
        } catch (InvalidArgumentException $error) {
            wp_send_json_error($error->getMessage());
        }
    }

    /**
     * Add the calculators. They never replace existing ones
     *
     * @param array $calculators From read()
     * @return string Message for the user
     */
    private function import($calculators) {
        $db = CalxiForm_Database::get_instance();
        $renamed = array();

        foreach ($calculators as $calculator) {
            $shortcode = $calculator['shortcode'];
            for ($i = 2; $db->get_calculator_by_shortcode($calculator['shortcode']); $i++) {
                $calculator['shortcode'] = $shortcode . '-' . $i;
            }

            if (!$db->create_calculator($calculator)) {
                // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- shown as text by admin.js
                throw new InvalidArgumentException('"' . $calculator['name'] . '" can\'t be saved');
            }
            if ($calculator['shortcode'] !== $shortcode) {
                $renamed[] = $calculator['shortcode'];
            }
        }

        $count = count($calculators);
        $message = $count === 1 ? '"' . $calculators[0]['name'] . '" is imported.' : $count . ' calculators are imported.';

        return $message . ($renamed ? ' New shortcode, as the one in the file is in use: ' . implode(', ', $renamed) : '');
    }

    /**
     * Read and check a file
     *
     * @param string $json
     * @return array Calculators for CalxiForm_Database::create_calculator()
     * @throws InvalidArgumentException With a message for the user
     */
    public function read($json) {
        if (strlen($json) > self::MAX_SIZE) {
            throw new InvalidArgumentException('The file is too large');
        }

        $data = json_decode($json, true, 64);
        if (!is_array($data) || !isset($data['format'], $data['schemaVersion']) || $data['format'] !== self::FORMAT
            || !is_int($data['schemaVersion']) || $data['schemaVersion'] < 1) {
            throw new InvalidArgumentException('This is not a file with CalxiForm calculators');
        }
        if ($data['schemaVersion'] > self::SCHEMA_VERSION) {
            throw new InvalidArgumentException('The file is made with a newer version of CalxiForm. Update the plugin, and import it again');
        }

        $data = $this->upgrade($data);
        if (empty($data['calculators']) || !is_array($data['calculators'])) {
            throw new InvalidArgumentException('The file has no calculators');
        }

        return array_map(array($this, 'clean_calculator'), array_values($data['calculators']));
    }

    /**
     * Change the data of an older file to the current schema, one version after the other:
     * if ($data['schemaVersion'] < 2) { ... }
     */
    private function upgrade($data) {
        return $data;
    }

    private function clean_calculator($calculator) {
        $config = $this->get_array($calculator, 'config');
        $name = mb_substr(sanitize_text_field($this->get_text($calculator, 'name')), 0, 200);

        if ($name === '' || !isset($config['components']) || !is_array($config['components'])) {
            throw new InvalidArgumentException('The file has a calculator without a name or components');
        }

        $shortcode = $this->get_text($calculator, 'shortcode');
        $shortcode = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($shortcode === '' ? $name : $shortcode)), '-');
        $ids = array();

        return array(
            'name' => $name,
            'shortcode' => $shortcode === '' ? 'calculator' : trim(substr($shortcode, 0, 80), '-'),
            'description' => $this->get_text($calculator, 'description'),
            'config' => wp_json_encode(array(
                'settings' => $this->clean_settings($this->get_array($config, 'settings')),
                'components' => $this->clean_components($config['components'], $ids),
            )),
        );
    }

    private function clean_settings($settings) {
        $circular = $this->get_array($settings, 'circular');
        $mode = $this->get_text($circular, 'mode');

        return array(
            'labelPosition' => $this->clean_text('labelPosition', $this->get_text($settings, 'labelPosition')) ?: 'top',
            'variables' => $this->clean_names($this->get_array($settings, 'variables'), 'value'),
            'ranges' => $this->clean_names($this->get_array($settings, 'ranges'), 'range'),
            'circular' => array(
                'mode' => in_array($mode, array('settle', 'until'), true) ? $mode : 'once',
                'maxIterations' => min(10000, max(1, (int) $this->get_text($circular, 'maxIterations', 100))),
                'maxChange' => max(0, (float) $this->get_text($circular, 'maxChange', 0.001)),
                'stopWhen' => $this->get_text($circular, 'stopWhen'),
            ),
        );
    }

    /**
     * Variables or named ranges
     */
    private function clean_names($items, $key) {
        $names = array();
        foreach ($items as $item) {
            $name = $this->get_text($item, 'name');
            if ($name !== '') {
                $names[] = array('name' => $name, $key => $this->get_text($item, $key));
            }
        }
        return $names;
    }

    /**
     * @param array $components
     * @param array $ids        IDs in use, as keys
     */
    private function clean_components($components, &$ids) {
        $clean = array();

        foreach (array_values($components) as $c) {
            $type = $this->get_text($c, 'type');
            if (!in_array($type, self::TYPES, true)) {
                // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- shown as text by admin.js
                throw new InvalidArgumentException('The file has a component that CalxiForm does not know: ' . mb_substr($type, 0, 50));
            }

            $id = $this->get_text($c, 'id');
            while (!preg_match('/^[a-z][\w-]{0,50}$/iD', $id) || isset($ids[$id])) {
                $id = wp_unique_id('imported-');
            }
            $ids[$id] = true;

            $clean[] = array('id' => $id, 'type' => $type) + $this->clean_component($c, $type, $ids);
        }

        return $clean;
    }

    private function clean_component($c, $type, &$ids) {
        $clean = $this->clean_values($c);

        if ($type === 'paragraph') {
            $clean['text'] = wp_kses_post($this->get_text($c, 'text'));
        }
        if ($type === 'heading' && (!isset($clean['level']) || !preg_match('/^h[1-6]$/D', $clean['level']))) {
            $clean['level'] = 'h2';
        }

        // These are numbers, and not escaped in the builder
        if (in_array($type, array('number', 'currency', 'slider'), true) && isset($clean['defaultValue'])) {
            $clean['defaultValue'] = is_numeric($clean['defaultValue']) ? $clean['defaultValue'] : '';
        }

        foreach (array('options' => 'value', 'dataSource' => 'formula') as $key => $needed) {
            if (isset($c[$key]) && is_array($c[$key])) {
                $clean[$key] = array();
                foreach (array_filter($c[$key], 'is_array') as $item) {
                    $clean[$key][] = $this->clean_values($item) + array('label' => '', $needed => '');
                }
            }
        }

        // Cells by address, and the headers in their order
        if ($type === 'table') {
            $clean['headers'] = array_map(array($this, 'clean_cell'), array_values($this->get_array($c, 'headers')));
            $clean['cells'] = new stdClass();
            foreach ($this->get_array($c, 'cells') as $address => $cell) {
                if (preg_match('/^\w+$/D', $address)) {
                    $clean['cells']->$address = $this->clean_cell($cell);
                }
            }
        }

        $clean += $this->clean_conditions($c);

        if (in_array($type, array('row', 'section', 'fieldset'), true)) {
            $clean['components'] = $this->clean_components($this->get_array($c, 'components'), $ids);
            if ($type === 'row') {
                foreach ($clean['components'] as $i => $child) {
                    $clean['components'][$i] += array('column' => 0);
                }
            }
        }

        return $clean;
    }

    private function clean_cell($cell) {
        $cell = is_array($cell) ? $cell : array();
        return array('style' => (object) $this->clean_values($this->get_array($cell, 'style')))
            + $this->clean_values($cell)
            + $this->clean_conditions($cell);
    }

    private function clean_conditions($data) {
        $conditions = array();
        foreach (array_filter($this->get_array($data, 'conditions'), 'is_array') as $rule) {
            $conditions[] = $this->clean_values($rule) + array('operator' => '=', 'value' => '', 'preset' => '');
        }
        return $conditions ? array('conditions' => $conditions) : array();
    }

    /**
     * Texts, numbers and yes or no, without the lists
     */
    private function clean_values($data) {
        $clean = array();

        foreach ($data as $key => $value) {
            if (!is_scalar($value) || in_array((string) $key, self::LISTS, true) || !preg_match('/^\w+$/D', $key)) {
                continue;
            }
            if (isset(self::LIMITS[$key])) {
                $value = min(max((int) $value, self::LIMITS[$key][0]), self::LIMITS[$key][1]);
            }
            $clean[$key] = is_string($value) ? $this->clean_text($key, $value) : $value;
        }

        return $clean;
    }

    /**
     * Settings such as a color, a size or a CSS class don't need characters that mean something in HTML.
     * This includes settings that are added later, unless they are in TEXTS.
     */
    private function clean_text($key, $value) {
        return in_array($key, self::TEXTS, true) ? $value : preg_replace('~[^\p{L}\p{N}\s_#%.,:()/+-]~u', '', $value);
    }

    /**
     * Read from data that can have any shape
     */
    private function get_text($data, $key, $default = '') {
        return is_array($data) && isset($data[$key]) && is_scalar($data[$key]) ? (string) $data[$key] : (string) $default;
    }

    private function get_array($data, $key) {
        return is_array($data) && isset($data[$key]) && is_array($data[$key]) ? $data[$key] : array();
    }
}

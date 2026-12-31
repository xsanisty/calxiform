<?php
/**
 * Turns a calculator made in the builder into HTML
 *
 * assets/js/frontend.js starts Calx on the result.
 */

if (!defined('ABSPATH')) {
    exit;
}

class CalxiForm_Form_Renderer {
    // Rows between two tables, so each table has its own cells
    const TABLE_ROWS = 10000;

    // Components that are a button, with their standard text
    const BUTTONS = array('reset' => 'Reset', 'save' => 'Save', 'print' => 'Print');

    private $components;

    // Variables, named ranges and circular references
    private $settings;

    // Makes the element IDs unique, also when a page shows a calculator twice
    private $prefix;

    // Calx address by component ID
    private $addresses = array();

    // Calx address by the name used in formulas, in lower case
    private $names = array();

    // Addresses that are set in the builder, by address in lower case
    private $own_addresses = array();

    // Address of each cell by component ID and local address, such as A1
    private $table_addresses = array();

    private $has_chart = false;

    private $has_buttons = false;

    private $name;

    private $calculator_id;

    /**
     * @param array  $config        Saved configuration, with the list of components
     * @param string $name          Name of the calculator, for saving and printing
     * @param int    $calculator_id 0 in a preview, which is not counted and can't be saved
     */
    public function __construct($config, $name = '', $calculator_id = 0) {
        $this->name = $name;
        $this->calculator_id = (int) $calculator_id;
        $this->components = !empty($config['components']) ? $config['components'] : array();
        $this->prefix = wp_unique_id('calxiform-');
        $this->settings = !empty($config['settings']) ? $config['settings'] : array();

        foreach ($this->get($this->settings, 'variables', array()) as $variable) {
            $this->names[strtolower($variable['name'])] = $this->next_address('variable-' . $variable['name']);
        }

        $this->assign_addresses($this->components);

        // Translate all ranges before adding one, so a range never contains itself
        $ranges = array();
        foreach ($this->get($this->settings, 'ranges', array()) as $range) {
            $ranges[strtolower($range['name'])] = $this->translate($range['range']);
        }
        $this->names += $ranges;
    }

    /**
     * HTML of the calculator, started by assets/js/frontend.js
     */
    public function render_calculator() {
        return '<div class="calxiform-calculator-wrapper">'
            . $this->tag(
                'form',
                array(
                    'class' => 'calxiform-form',
                    'novalidate' => true,
                    'data-calculator' => $this->calculator_id ?: null,
                    'data-name' => $this->name,
                    'data-settings' => $this->script_settings(),
                ),
                $this->render_components($this->components) . $this->render_variables()
            )
            . '</div>';
    }

    /**
     * True if Chart.js is needed
     */
    public function has_chart() {
        return $this->has_chart;
    }

    /**
     * True if assets/js/buttons.js is needed
     */
    public function has_buttons() {
        return $this->has_buttons;
    }

    /* ---------- Addresses and formulas ---------- */

    /**
     * Give each field and table cell an address. Calx only accepts addresses like A1,
     * while the builder uses names such as "price" and "T1_A1".
     */
    private function assign_addresses($components) {
        foreach ($components as $c) {
            if (isset(self::BUTTONS[$c['type']])) {
                $this->has_buttons = true;
                continue;
            }

            if ($c['type'] === 'table') {
                $this->assign_table_addresses($c);
            } else {
                $address = $this->own_address($c) ?: $this->next_address($c['id']);
                $this->names[strtolower($this->get($c, 'name', $c['id']))] = $address;
            }

            if ($c['type'] === 'chart') {
                $this->has_chart = true;
            }

            $this->assign_addresses($this->get($c, 'components', array()));
        }
    }

    /**
     * Address that is set in the builder, null if there is none or it can't be used
     */
    private function own_address($c) {
        $address = strtoupper(trim($this->get($c, 'address')));
        if (!$this->is_free($address)) {
            return null;
        }

        $this->own_addresses[strtolower($address)] = $address;
        return $this->addresses[$c['id']] = $address;
    }

    /**
     * Rows from TABLE_ROWS are for tables without an address
     */
    private function is_free($address) {
        return preg_match('/^[A-Z]{1,3}[1-9]\d{0,3}$/', $address) && !isset($this->own_addresses[strtolower($address)]);
    }

    private function next_address($id) {
        return $this->addresses[$id] = 'FIELD' . (count($this->addresses) + 1);
    }

    /**
     * The cells of a table have a local address, such as T1_A1. With a cell address in the builder
     * they are also on the sheet of the form, as the fields are.
     */
    private function assign_table_addresses($c) {
        $table = $this->get($c, 'tableId', 'T1');
        $local = $this->table_cells($c, 'A1');
        $on_sheet = $this->table_cells($c, strtoupper(trim($this->get($c, 'address'))));
        $has_place = $on_sheet && array_filter(array_merge(...$on_sheet), array($this, 'is_free')) === array_merge(...$on_sheet);
        $offset = (count($this->table_addresses) + 1) * self::TABLE_ROWS;
        $this->table_addresses[$c['id']] = array();

        foreach ($local as $r => $row) {
            foreach ($row as $i => $cell) {
                $address = $has_place ? $on_sheet[$r][$i] : $this->move_down($cell, $offset);
                $this->table_addresses[$c['id']][$cell] = $address;
                $this->names[strtolower($table . '_' . $cell)] = $address;

                if ($has_place) {
                    $this->own_addresses[strtolower($address)] = $address;
                } else {
                    // Without the table ID, the first table that has the cell is used
                    $this->names += array(strtolower($cell) => $address);
                }
            }
        }
    }

    /**
     * Addresses of the cells of a table by row
     *
     * @param array  $c
     * @param string $start Address of the first cell
     */
    private function table_cells($c, $start) {
        if (!preg_match('/^([A-Z]{1,3})([1-9]\d*)$/', $start, $parts)) {
            return array();
        }

        $rows = array();
        for ($r = 0; $r < (int) $this->get($c, 'rows', 3); $r++) {
            $column = $parts[1];
            for ($i = 0; $i < (int) $this->get($c, 'cols', 3); $i++) {
                $rows[$r][] = $column . ($parts[2] + $r);
                $column++; // Z is followed by AA
            }
        }

        return $rows;
    }

    private function move_down($cell, $offset) {
        preg_match('/^([A-Z]+)(\d+)$/', $cell, $parts);
        return $parts[1] . ($parts[2] + $offset);
    }

    /**
     * Replace the names in a formula with addresses and ranges of this calculator
     *
     * @param string $formula
     * @param array  $own_names Names that go first, by lower case name
     */
    private function translate($formula, $own_names = array()) {
        $names = $own_names + $this->own_addresses + $this->names;

        // Matches texts to skip them, ranges of addresses, and names with the bracket of a function
        return preg_replace_callback(
            '/"[^"]*"|(?<![\w.])[a-z]{1,3}\d+:[a-z]{1,3}\d+(?!\w)|(?<![\w.])([a-z_][\w.]*+)(\s*\()?/i',
            function ($match) use ($names, $own_names) {
                if (!isset($match[1])) {
                    return $match[0][0] === '"' ? $match[0] : $this->translate_range($match[0], $names, $own_names);
                }

                $name = strtolower($match[1]);
                if (isset($match[2])) {
                    return $match[0];
                }

                return isset($names[$name]) ? $names[$name] : $match[0];
            },
            ltrim(trim($formula), '=')
        );
    }

    /**
     * Both ends of a range are fields or both are in a table, also when one of them does not exist
     */
    private function translate_range($range, $names, $own_names) {
        $ends = explode(':', strtolower($range));
        $in_table = array_intersect_key(array_flip($ends), $own_names);

        if (!$in_table && array_intersect_key(array_flip($ends), $this->own_addresses)) {
            return strtoupper($range);
        }

        foreach ($ends as $i => $end) {
            $ends[$i] = isset($names[$end]) ? $names[$end] : strtoupper($end);
        }

        return implode(':', $ends);
    }

    /* ---------- Settings ---------- */

    /**
     * Settings that frontend.js reads, null if there are none
     */
    private function script_settings() {
        $settings = array();

        $circular = $this->get($this->settings, 'circular', array());
        if ($this->get($circular, 'mode', 'once') !== 'once') {
            $settings['circular'] = array(
                'maxIterations' => max(1, (int) $this->get($circular, 'maxIterations', 100)),
                'maxChange' => (float) $this->get($circular, 'maxChange', 0.001),
                'stopWhen' => $circular['mode'] === 'until' ? $this->translate($this->get($circular, 'stopWhen')) : '',
            );
        }

        return $settings ? $this->json($settings) : null;
    }

    /**
     * Variables are hidden cells
     */
    private function render_variables() {
        $html = '';

        foreach ($this->get($this->settings, 'variables', array()) as $variable) {
            $value = trim($this->get($variable, 'value'));
            $is_formula = strpos($value, '=') === 0;
            $html .= $this->tag('span', array(
                'data-cell' => $this->addresses['variable-' . $variable['name']],
                'data-formula' => $is_formula ? $this->translate($value) : null,
            ), $is_formula ? '' : esc_html($value));
        }

        return $html === '' ? '' : '<div hidden>' . $html . '</div>';
    }

    /**
     * Rules for the conditional formatting of a cell, read by frontend.js
     */
    private function conditions($data, $own_names = array()) {
        $rules = array();

        foreach ($this->get($data, 'conditions', array()) as $rule) {
            $value = trim($this->get($rule, 'value'));
            $is_formula = strpos($value, '=') === 0;
            $rules[] = array(
                'operator' => $this->get($rule, 'operator'),
                'value' => $is_formula ? $this->translate($value, $own_names) : $value,
                'isFormula' => $is_formula,
                'preset' => sanitize_html_class($this->get($rule, 'preset')),
            );
        }

        return $rules ? $this->json($rules) : null;
    }

    /**
     * JSON for an attribute. esc_attr() would change an entity in a text otherwise
     */
    private function json($data) {
        return wp_json_encode($data, JSON_HEX_AMP | JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT);
    }

    /* ---------- Helpers ---------- */

    /**
     * Setting of a component, or the default if it is empty
     */
    private function get($component, $key, $default = '') {
        return isset($component[$key]) && $component[$key] !== '' ? $component[$key] : $default;
    }

    /**
     * Build an element. Attributes that are null, false or '' are left out, except value.
     *
     * @param string      $tag
     * @param array       $attributes
     * @param string|null $content    HTML, null for an element without content
     */
    private function tag($tag, $attributes, $content = null) {
        $html = '<' . $tag;

        foreach ($attributes as $name => $value) {
            if ($value === true) {
                $html .= ' ' . $name;
            } elseif ($value !== null && $value !== false && ($value !== '' || $name === 'value')) {
                $html .= ' ' . $name . '="' . esc_attr($value) . '"';
            }
        }

        return $html . '>' . ($content === null ? '' : $content . '</' . $tag . '>');
    }

    private function classes($class, $c) {
        return trim($class . ' ' . $this->get($c, 'cssClass'));
    }

    private function element_id($c) {
        return $this->prefix . '-' . $c['id'];
    }

    /**
     * Attributes that all inputs have
     */
    private function input_attributes($c, $attributes) {
        return $attributes + array(
            'id' => $this->element_id($c),
            'name' => $this->get($c, 'name', $c['id']),
            'class' => 'calxiform-input',
            'required' => !empty($c['required']),
            'data-id' => $c['id'],
            'data-cell' => $this->addresses[$c['id']],
            'data-conditions' => $this->conditions($c),
        );
    }

    /**
     * Add the label and help text to an input
     */
    private function field($c, $input, $label_for = true) {
        $position = $this->label_position($c);
        $class = 'calxiform-field calxiform-field-' . $c['type'];

        // Tables and charts can be aligned, 'full' needs no class
        if (in_array($this->get($c, 'align'), array('left', 'center', 'right'), true)) {
            $class .= ' calxiform-align-' . $c['align'];
        }

        if ($position !== 'top') {
            $class .= ' calxiform-label-' . $position;
        }

        $label = $position === 'floating' ? '' : $this->label($c, $label_for);
        $control = $input . $this->help($c);

        if ($position === 'left' || $position === 'right') {
            $control = $this->tag('div', array('class' => 'calxiform-control'), $control);
        }

        return $this->tag('div', array('class' => $class), $label . $control);
    }

    private function label($c, $label_for = true) {
        if ($this->get($c, 'label') === '') {
            return '';
        }

        $required = !empty($c['required']) ? ' <span class="calxiform-required">*</span>' : '';

        return $this->tag(
            $label_for ? 'label' : 'div',
            array('class' => 'calxiform-label', 'for' => $label_for ? $this->element_id($c) : null),
            esc_html($c['label']) . $required
        );
    }

    /**
     * Position of the label: the one of the component, or else of the calculator
     */
    private function label_position($c) {
        $floating = array('text', 'number', 'currency', 'date', 'select', 'result');
        $others = array('slider', 'radio', 'checkbox');

        if ($this->get($c, 'label') === '' || !in_array($c['type'], array_merge($floating, $others), true)) {
            return 'top';
        }

        $position = $this->get($c, 'labelPosition', $this->get($this->settings, 'labelPosition', 'top'));

        if (!in_array($position, array('left', 'right', 'floating', 'hidden'), true)
            || ($position === 'floating' && !in_array($c['type'], $floating, true))) {
            return 'top';
        }

        return $position;
    }

    /**
     * Put a floating label on an input. It comes after the input, so the CSS can follow its state
     */
    private function with_floating_label($c, $input, $label_for = true) {
        return $this->label_position($c) === 'floating'
            ? $this->tag('div', array('class' => 'calxiform-float'), $input . $this->label($c, $label_for))
            : $input;
    }

    /**
     * A floating label needs a placeholder to know if the input is empty
     */
    private function placeholder($c) {
        return $this->get($c, 'placeholder', $this->label_position($c) === 'floating' ? ' ' : '');
    }

    private function help($c) {
        $text = $this->get($c, 'helpText');
        return $text === '' ? '' : $this->tag('div', array('class' => 'calxiform-help'), esc_html($text));
    }

    private function render_components($components) {
        $html = '';
        $buttons = array();

        foreach ($components as $i => $c) {
            // Buttons that follow each other are next to each other
            if (isset(self::BUTTONS[$c['type']])) {
                $buttons[] = $c;
                if (!isset($components[$i + 1]) || !isset(self::BUTTONS[$components[$i + 1]['type']])) {
                    $html .= $this->render_buttons($buttons);
                    $buttons = array();
                }
                continue;
            }

            $method = 'render_' . $c['type'];
            if (method_exists($this, $method)) {
                $html .= $this->$method($c);
            }
        }

        return $html;
    }

    /* ---------- Inputs ---------- */

    private function render_text($c) {
        return $this->field($c, $this->with_floating_label($c, $this->tag('input', $this->input_attributes($c, array(
            'type' => 'text',
            'data-type' => 'text',
            'placeholder' => $this->placeholder($c),
        )))));
    }

    private function render_number($c) {
        return $this->field($c, $this->number_input($c, 1));
    }

    private function render_currency($c) {
        $symbol = $this->tag('span', array('class' => 'calxiform-currency-symbol'), esc_html($this->get($c, 'currency', '$')));
        $input = $this->number_input($c, 0.01);
        $after = $this->get($c, 'position') === 'after';

        return $this->field($c, $this->tag('div', array('class' => 'calxiform-currency'), $after ? $input . $symbol : $symbol . $input));
    }

    /**
     * @param float $step Increment if the component has none
     */
    private function number_input($c, $step) {
        return $this->with_floating_label($c, $this->tag('input', $this->input_attributes($c, array(
            'type' => 'number',
            'placeholder' => $this->placeholder($c),
            'min' => $this->get($c, 'min'),
            'max' => $this->get($c, 'max'),
            'step' => $this->get($c, 'step', $step),
            'value' => $this->get($c, 'defaultValue'),
        ))));
    }

    private function render_slider($c) {
        $min = $this->get($c, 'min', 0);
        $value = $this->get($c, 'defaultValue', $min);

        $html = $this->tag('input', $this->input_attributes($c, array(
            'type' => 'range',
            'class' => 'calxiform-slider',
            'min' => $min,
            'max' => $this->get($c, 'max', 100),
            'step' => $this->get($c, 'step', 1),
            'value' => $value,
        )));

        if ($this->get($c, 'showValue', true)) {
            $html .= $this->tag('output', array('class' => 'calxiform-slider-value', 'for' => $this->element_id($c)), esc_html($value));
        }

        return $this->field($c, $html);
    }

    private function render_date($c) {
        return $this->field($c, $this->with_floating_label($c, $this->tag('input', $this->input_attributes($c, array(
            'type' => 'date',
            'min' => $this->get($c, 'minDate'),
            'max' => $this->get($c, 'maxDate'),
            'value' => $this->get($c, 'defaultValue'),
        )))));
    }

    private function render_select($c) {
        $options = '';
        foreach ($this->get($c, 'options', array()) as $option) {
            $options .= $this->tag('option', array(
                'value' => $option['value'],
                'selected' => (string) $option['value'] === (string) $this->get($c, 'defaultValue'),
            ), esc_html($option['label']));
        }

        return $this->field($c, $this->with_floating_label($c, $this->tag('select', $this->input_attributes($c, array()), $options)));
    }

    private function render_radio($c) {
        return $this->field($c, $this->choices($c, 'radio', 'calxiform-choices-' . $this->get($c, 'layout', 'vertical')), false);
    }

    private function render_checkbox($c) {
        if ($this->get($c, 'checkboxType', 'single') === 'group') {
            return $this->field($c, $this->choices($c, 'checkbox', 'calxiform-choices-vertical'), false);
        }

        $checkbox = $this->tag('input', array(
            'type' => 'checkbox',
            'required' => !empty($c['required']),
            'checked' => !empty($c['defaultChecked']),
            'value' => $this->get($c, 'checkedValue', '1'),
        ));

        $html = $this->choice_group(
            $c,
            $this->tag('label', array('class' => 'calxiform-choice'), $checkbox . ' ' . esc_html($this->get($c, 'label'))),
            '',
            $this->get($c, 'uncheckedValue', '0')
        );

        return $this->field(array('label' => '') + $c, $html);
    }

    /**
     * Radio buttons, or a group of checkboxes
     */
    private function choices($c, $type, $class) {
        $html = '';
        foreach ($this->get($c, 'options', array()) as $option) {
            $input = $this->tag('input', array(
                'type' => $type,
                'name' => $this->element_id($c) . '-choice',
                'required' => $type === 'radio' && !empty($c['required']),
                'checked' => (string) $option['value'] === (string) $this->get($c, 'defaultValue'),
                'value' => $option['value'],
            ));
            $html .= $this->tag('label', array('class' => 'calxiform-choice'), $input . ' ' . esc_html($option['label']));
        }

        return $this->choice_group($c, $html, $class, $type === 'radio' ? '' : '0');
    }

    /**
     * Calx reads one value per cell, frontend.js keeps it in the hidden input
     */
    private function choice_group($c, $html, $class, $empty_value) {
        $hidden = $this->tag('input', array(
            'type' => 'hidden',
            'name' => $this->get($c, 'name', $c['id']),
            'value' => $empty_value,
            'data-id' => $c['id'],
            'data-cell' => $this->addresses[$c['id']],
            'data-conditions' => $this->conditions($c),
        ));

        return $this->tag('div', array('class' => trim('calxiform-choices ' . $class)), $html . $hidden);
    }

    /* ---------- Results ---------- */

    private function render_result($c) {
        return $this->field($c, $this->with_floating_label($c, $this->tag('div', $this->result_attributes($c, 'calxiform-result'), ''), false), false);
    }

    private function render_display($c) {
        return $this->tag('span', $this->result_attributes($c, $this->classes('calxiform-display', $c)), '');
    }

    private function result_attributes($c, $class) {
        return array(
            'class' => $class,
            'data-cell' => $this->addresses[$c['id']],
            'data-formula' => $this->translate($this->get($c, 'formula')),
            'data-format' => $this->number_format($c, 'number'),
            'data-conditions' => $this->conditions($c),
        );
    }

    /**
     * Number format of a result or table cell, read by frontend.js
     */
    private function number_format($data, $default) {
        $format = $this->get($data, 'format', $default);

        return $format === 'text' ? null : implode(':', array(
            $format,
            (int) $this->get($data, 'decimals', 2),
            $format === 'currency' ? $this->get($data, 'currencySymbol', '$') : '',
        ));
    }

    private function render_table($c) {
        $cells = $this->get($c, 'cells', array());
        $headers = $this->get($c, 'headers', array());
        $table = $this->get($c, 'tableId', 'T1');
        $addresses = $this->table_addresses[$c['id']];
        $rows = $this->table_cells($c, 'A1');

        // Formulas in a table can leave out the ID of their own table, but on the sheet A1 is A1 of the form
        $on_sheet = isset($this->own_addresses[strtolower(reset($addresses))]);
        $own_names = $on_sheet ? array() : array_change_key_case($addresses);

        $head = '';
        foreach ($rows[0] as $i => $cell) {
            $header = !empty($headers[$i]) ? $headers[$i] : array();
            $text = $this->get($header, 'text', rtrim($on_sheet ? $addresses[$cell] : $cell, '0..9'));
            $head .= $this->tag('th', $this->cell_attributes($header), esc_html($text));
        }

        $body = '';
        foreach ($rows as $row) {
            $body .= '<tr>';
            foreach ($row as $cell) {
                $data = $this->get($cells, $table . '_' . $cell, array());
                $formula = $this->get($data, 'formula');
                $body .= $this->tag('td', $this->cell_attributes($data) + array(
                    'data-cell' => $addresses[$cell],
                    'data-formula' => $formula === '' ? null : $this->translate($formula, $own_names),
                    'data-format' => $this->number_format($data, 'text'),
                    'data-conditions' => $this->conditions($data, $own_names),
                ), $formula === '' ? esc_html($this->get($data, 'text')) : '');
            }
            $body .= '</tr>';
        }

        $html = '<table class="calxiform-table"><thead><tr>' . $head . '</tr></thead><tbody>' . $body . '</tbody></table>';

        return $this->field($c, $this->tag('div', array('class' => 'calxiform-table-wrapper'), $html), false);
    }

    /**
     * Class and style of a table cell or header
     */
    private function cell_attributes($data) {
        $properties = array(
            'bgColor' => 'background-color',
            'textColor' => 'color',
            'align' => 'text-align',
            'weight' => 'font-weight',
            'fontStyle' => 'font-style',
            'fontSize' => 'font-size',
        );

        $css = '';
        foreach ($this->get($data, 'style', array()) as $key => $value) {
            if (isset($properties[$key]) && $value) {
                $css .= $properties[$key] . ': ' . $value . ';';
            }
        }

        return array('class' => $this->get($data, 'cssClass'), 'style' => safecss_filter_attr($css));
    }

    private function render_chart($c) {
        $address = $this->addresses[$c['id']];
        $chart = array('type' => $this->get($c, 'chartType', 'bar'), 'labels' => array(), 'colors' => array(), 'borders' => array());
        $values = '';

        // The values are cells too, frontend.js draws them
        foreach ($this->get($c, 'dataSource', array()) as $i => $series) {
            $chart['labels'][] = $this->get($series, 'label');
            $chart['colors'][] = $this->get($series, 'color', '#3498db');
            $chart['borders'][] = $this->get($series, 'borderColor', '#2980b9');
            $values .= $this->tag('span', array(
                'data-cell' => $this->move_down($address, ($i + 1) * self::TABLE_ROWS),
                'data-formula' => $this->translate($this->get($series, 'formula')),
            ), '');
        }

        $full = $this->get($c, 'align') === 'full';
        $size = 'width: ' . ($full ? '100%' : (int) $this->get($c, 'width', 400) . 'px');

        // With a ratio the height follows the width
        if (preg_match('/^(\d+):(\d+)$/', $this->get($c, 'ratio'), $ratio)) {
            $size .= '; aspect-ratio: ' . $ratio[1] . ' / ' . $ratio[2];
        } else {
            $size .= '; height: ' . (int) $this->get($c, 'height', 300) . 'px';
        }

        $html = $this->tag('div', array('class' => 'calxiform-chart', 'style' => $size, 'data-chart' => $this->json($chart)),
            '<canvas></canvas><div hidden>' . $values . '</div>');

        return $this->field($c, $html, false);
    }

    /* ---------- Buttons ---------- */

    /**
     * Buttons next to each other, the first one sets the alignment
     */
    private function render_buttons($buttons) {
        $align = $this->get($buttons[0], 'align', 'left');
        $class = 'calxiform-buttons' . (in_array($align, array('center', 'right'), true) ? ' calxiform-buttons-' . $align : '');

        $html = '';
        foreach ($buttons as $c) {
            $style = $this->get($c, 'style', $c['type'] === 'reset' ? 'secondary' : 'primary');
            $print = $c['type'] === 'print';

            $html .= $this->tag('button', array(
                'type' => 'button',
                'class' => $this->classes('calxiform-button calxiform-button-' . ($style === 'secondary' ? 'secondary' : 'primary'), $c),
                'data-action' => $c['type'],
                'data-title' => $print ? $this->get($c, 'title', $this->name) : null,
                'data-paper' => $print ? $this->get($c, 'paper', 'a4') : null,
                'data-orientation' => $print ? $this->get($c, 'orientation', 'portrait') : null,
            ), esc_html($this->get($c, 'label', self::BUTTONS[$c['type']])));
        }

        return $this->tag('div', array('class' => $class), $html);
    }

    /* ---------- Text and layout ---------- */

    private function render_heading($c) {
        $level = $this->get($c, 'level', 'h2');
        $level = preg_match('/^h[1-6]$/', $level) ? $level : 'h2';

        return $this->tag($level, array('class' => $this->classes('calxiform-heading', $c)), esc_html($this->get($c, 'text', 'Heading')));
    }

    private function render_paragraph($c) {
        // The visual editor saves paragraphs as blank lines, as in posts
        return $this->tag('div', array('class' => $this->classes('calxiform-paragraph', $c)), wpautop(wp_kses_post($this->get($c, 'text'))));
    }

    private function render_divider($c) {
        $line = $this->get($c, 'lineStyle', 'solid');
        $align = $this->get($c, 'align', 'center');

        $style = array(
            'border-top-style' => in_array($line, array('dashed', 'dotted', 'double'), true) ? $line : 'solid',
            'border-top-width' => max(1, (float) $this->get($c, 'thickness', 1)) . 'px',
            'border-top-color' => sanitize_hex_color($this->get($c, 'color')) ?: '#e0e0e0',
            'width' => min(100, max(1, (float) $this->get($c, 'width', 100))) . '%',
            'margin-top' => max(0, (float) $this->get($c, 'marginTop', 24)) . 'px',
            'margin-right' => $align === 'right' ? '0' : 'auto',
            'margin-bottom' => max(0, (float) $this->get($c, 'marginBottom', 24)) . 'px',
            'margin-left' => $align === 'left' ? '0' : 'auto',
        );

        // The defaults are in frontend.css, where a CSS class can change them
        $defaults = array('solid', '1px', '#e0e0e0', '100%', '24px', 'auto', '24px', 'auto');
        $css = '';
        foreach (array_diff_assoc($style, array_combine(array_keys($style), $defaults)) as $property => $value) {
            $css .= $property . ': ' . $value . ';';
        }

        return $this->tag('hr', array('class' => $this->classes('calxiform-divider', $c), 'style' => $css));
    }

    private function render_row($c) {
        $count = (int) $this->get($c, 'columns', 2);
        $layout = $this->get($c, 'layout', 'equal');

        if ($layout === 'custom') {
            $widths = explode(',', $this->get($c, 'customWidths'));
        } else {
            $widths = $layout === 'equal' ? array() : explode('-', $layout);
        }

        $columns = array_fill(0, $count, array());
        foreach ($this->get($c, 'components', array()) as $child) {
            $columns[min($child['column'], $count - 1)][] = $child;
        }

        $html = '';
        foreach ($columns as $i => $children) {
            // The widths are shares of the space, 1 for all if they are equal
            $width = count($widths) >= $count ? (float) $widths[$i] : 1;
            $html .= $this->tag('div', array('class' => 'calxiform-column', 'style' => 'flex-grow: ' . $width), $this->render_components($children));
        }

        return $this->tag('div', array('class' => $this->classes('calxiform-row', $c)), $html);
    }

    private function render_section($c) {
        $title = $this->get($c, 'title');
        $class = $this->classes('calxiform-section', $c);
        $html = $this->render_components($this->get($c, 'components', array()));

        if (!empty($c['collapsible'])) {
            $summary = $this->tag('summary', array('class' => 'calxiform-section-title'), esc_html($title === '' ? 'Details' : $title));
            return $this->tag('details', array('class' => $class, 'open' => empty($c['defaultCollapsed'])), $summary . $html);
        }

        if ($title !== '') {
            $html = $this->tag('h3', array('class' => 'calxiform-section-title'), esc_html($title)) . $html;
        }

        return $this->tag('section', array('class' => $class), $html);
    }

    private function render_fieldset($c) {
        $legend = $this->get($c, 'legend');
        $html = $legend === '' ? '' : $this->tag('legend', array(), esc_html($legend));

        return $this->tag('fieldset', array('class' => $this->classes('calxiform-fieldset', $c)),
            $html . $this->render_components($this->get($c, 'components', array())));
    }
}

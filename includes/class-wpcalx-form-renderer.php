<?php
/**
 * CalxJS Form Renderer
 * Renders calculator configuration into HTML forms with CalxJS integration
 */

if (!defined('ABSPATH')) {
    exit;
}

class WPCalx_Form_Renderer {
    private $calculator_id;
    private $config;
    private $component_counter = 0;

    public function __construct($calculator_id, $config) {
        $this->calculator_id = $calculator_id;
        $this->config = is_array($config) ? $config : json_decode($config, true);
    }

    /**
     * Render the complete calculator form
     */
    public function render() {
        if (empty($this->config) || !is_array($this->config)) {
            return '<div class="wpcalx-error">Invalid calculator configuration</div>';
        }

        $html = '<form class="wpcalx-form" data-calculator-id="' . esc_attr($this->calculator_id) . '">';

        // Render all components
        if (!empty($this->config['components']) && is_array($this->config['components'])) {
            foreach ($this->config['components'] as $component) {
                $html .= $this->render_component($component);
            }
        }

        $html .= '</form>';

        return $html;
    }

    /**
     * Render a single component
     */
    private function render_component($component) {
        if (empty($component['type'])) {
            return '';
        }

        $method = 'render_' . str_replace('-', '_', $component['type']);

        if (method_exists($this, $method)) {
            return $this->$method($component);
        }

        return '<!-- Unknown component type: ' . esc_html($component['type']) . ' -->';
    }

    /**
     * Render text input
     */
    private function render_text($component) {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $placeholder = !empty($component['placeholder']) ? $component['placeholder'] : '';
        $value = !empty($component['value']) ? $component['value'] : '';
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $dataFormula = !empty($component['dataFormula']) ? $component['dataFormula'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-text ' . esc_attr($cssClass) . '">';

        if ($label) {
            $html .= '<label for="' . esc_attr($id) . '">' . esc_html($label) . '</label>';
        }

        $html .= '<input type="text" ';
        $html .= 'id="' . esc_attr($id) . '" ';
        $html .= 'name="' . esc_attr($name) . '" ';
        $html .= 'class="wpcalx-input" ';

        if ($placeholder) {
            $html .= 'placeholder="' . esc_attr($placeholder) . '" ';
        }

        if ($value) {
            $html .= 'value="' . esc_attr($value) . '" ';
        }

        if ($dataCell) {
            $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
        }

        if ($dataFormula) {
            $html .= 'data-formula="' . esc_attr($dataFormula) . '" ';
        }

        $html .= '/>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render number input
     */
    private function render_number($component) {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $value = isset($component['value']) ? $component['value'] : '';
        $min = isset($component['min']) ? $component['min'] : '';
        $max = isset($component['max']) ? $component['max'] : '';
        $step = isset($component['step']) ? $component['step'] : '';
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $dataFormula = !empty($component['dataFormula']) ? $component['dataFormula'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-number ' . esc_attr($cssClass) . '">';

        if ($label) {
            $html .= '<label for="' . esc_attr($id) . '">' . esc_html($label) . '</label>';
        }

        $html .= '<input type="number" ';
        $html .= 'id="' . esc_attr($id) . '" ';
        $html .= 'name="' . esc_attr($name) . '" ';
        $html .= 'class="wpcalx-input" ';

        if ($value !== '') {
            $html .= 'value="' . esc_attr($value) . '" ';
        }

        if ($min !== '') {
            $html .= 'min="' . esc_attr($min) . '" ';
        }

        if ($max !== '') {
            $html .= 'max="' . esc_attr($max) . '" ';
        }

        if ($step !== '') {
            $html .= 'step="' . esc_attr($step) . '" ';
        }

        if ($dataCell) {
            $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
        }

        if ($dataFormula) {
            $html .= 'data-formula="' . esc_attr($dataFormula) . '" ';
        }

        $html .= '/>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render currency input
     */
    private function render_currency($component) {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $value = isset($component['value']) ? $component['value'] : '';
        $min = isset($component['min']) ? $component['min'] : '';
        $max = isset($component['max']) ? $component['max'] : '';
        $step = isset($component['step']) ? $component['step'] : '';
        $symbol = !empty($component['currencySymbol']) ? $component['currencySymbol'] : '$';
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $dataFormula = !empty($component['dataFormula']) ? $component['dataFormula'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-currency ' . esc_attr($cssClass) . '">';

        if ($label) {
            $html .= '<label for="' . esc_attr($id) . '">' . esc_html($label) . '</label>';
        }

        $html .= '<div class="wpcalx-currency-wrapper">';
        $html .= '<span class="wpcalx-currency-symbol">' . esc_html($symbol) . '</span>';
        $html .= '<input type="number" ';
        $html .= 'id="' . esc_attr($id) . '" ';
        $html .= 'name="' . esc_attr($name) . '" ';
        $html .= 'class="wpcalx-input wpcalx-input-currency" ';

        if ($value !== '') {
            $html .= 'value="' . esc_attr($value) . '" ';
        }

        if ($min !== '') {
            $html .= 'min="' . esc_attr($min) . '" ';
        }

        if ($max !== '') {
            $html .= 'max="' . esc_attr($max) . '" ';
        }

        if ($step !== '') {
            $html .= 'step="' . esc_attr($step) . '" ';
        }

        if ($dataCell) {
            $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
        }

        if ($dataFormula) {
            $html .= 'data-formula="' . esc_attr($dataFormula) . '" ';
        }

        $html .= '/>';
        $html .= '</div>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render slider
     */
    private function render_slider($component) {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $value = isset($component['value']) ? $component['value'] : '';
        $min = isset($component['min']) ? $component['min'] : 0;
        $max = isset($component['max']) ? $component['max'] : 100;
        $step = isset($component['step']) ? $component['step'] : 1;
        $showValue = !empty($component['showValue']);
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $dataFormula = !empty($component['dataFormula']) ? $component['dataFormula'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-slider ' . esc_attr($cssClass) . '">';

        if ($label) {
            $html .= '<label for="' . esc_attr($id) . '">' . esc_html($label);
            if ($showValue) {
                $html .= ' <span class="wpcalx-slider-value">' . esc_html($value) . '</span>';
            }
            $html .= '</label>';
        }

        $html .= '<input type="range" ';
        $html .= 'id="' . esc_attr($id) . '" ';
        $html .= 'name="' . esc_attr($name) . '" ';
        $html .= 'class="wpcalx-input wpcalx-slider" ';
        $html .= 'min="' . esc_attr($min) . '" ';
        $html .= 'max="' . esc_attr($max) . '" ';
        $html .= 'step="' . esc_attr($step) . '" ';

        if ($value !== '') {
            $html .= 'value="' . esc_attr($value) . '" ';
        }

        if ($dataCell) {
            $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
        }

        if ($dataFormula) {
            $html .= 'data-formula="' . esc_attr($dataFormula) . '" ';
        }

        if ($showValue) {
            $html .= 'data-show-value="true" ';
        }

        $html .= '/>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render date input
     */
    private function render_date($component) {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $value = !empty($component['value']) ? $component['value'] : '';
        $format = !empty($component['format']) ? $component['format'] : 'YYYY-MM-DD';
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $dataFormula = !empty($component['dataFormula']) ? $component['dataFormula'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-date ' . esc_attr($cssClass) . '">';

        if ($label) {
            $html .= '<label for="' . esc_attr($id) . '">' . esc_html($label) . '</label>';
        }

        $html .= '<input type="date" ';
        $html .= 'id="' . esc_attr($id) . '" ';
        $html .= 'name="' . esc_attr($name) . '" ';
        $html .= 'class="wpcalx-input" ';

        if ($value) {
            $html .= 'value="' . esc_attr($value) . '" ';
        }

        if ($dataCell) {
            $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
        }

        if ($dataFormula) {
            $html .= 'data-formula="' . esc_attr($dataFormula) . '" ';
        }

        if ($format) {
            $html .= 'data-format="' . esc_attr($format) . '" ';
        }

        $html .= '/>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render select dropdown
     */
    private function render_select($component) {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $value = !empty($component['value']) ? $component['value'] : '';
        $options = !empty($component['options']) ? $component['options'] : array();
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $dataFormula = !empty($component['dataFormula']) ? $component['dataFormula'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-select ' . esc_attr($cssClass) . '">';

        if ($label) {
            $html .= '<label for="' . esc_attr($id) . '">' . esc_html($label) . '</label>';
        }

        $html .= '<select ';
        $html .= 'id="' . esc_attr($id) . '" ';
        $html .= 'name="' . esc_attr($name) . '" ';
        $html .= 'class="wpcalx-input" ';

        if ($dataCell) {
            $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
        }

        if ($dataFormula) {
            $html .= 'data-formula="' . esc_attr($dataFormula) . '" ';
        }

        $html .= '>';

        foreach ($options as $option) {
            $optionValue = !empty($option['value']) ? $option['value'] : '';
            $optionLabel = !empty($option['label']) ? $option['label'] : $optionValue;
            $selected = ($optionValue == $value) ? ' selected' : '';

            $html .= '<option value="' . esc_attr($optionValue) . '"' . $selected . '>';
            $html .= esc_html($optionLabel);
            $html .= '</option>';
        }

        $html .= '</select>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render radio buttons
     */
    private function render_radio($component) {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $value = !empty($component['value']) ? $component['value'] : '';
        $options = !empty($component['options']) ? $component['options'] : array();
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $dataFormula = !empty($component['dataFormula']) ? $component['dataFormula'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-radio ' . esc_attr($cssClass) . '">';

        if ($label) {
            $html .= '<label>' . esc_html($label) . '</label>';
        }

        $html .= '<div class="wpcalx-radio-group">';

        $counter = 0;
        foreach ($options as $option) {
            $optionValue = !empty($option['value']) ? $option['value'] : '';
            $optionLabel = !empty($option['label']) ? $option['label'] : $optionValue;
            $checked = ($optionValue == $value) ? ' checked' : '';
            $radioId = $id . '-' . $counter;

            $html .= '<label class="wpcalx-radio-label">';
            $html .= '<input type="radio" ';
            $html .= 'id="' . esc_attr($radioId) . '" ';
            $html .= 'name="' . esc_attr($name) . '" ';
            $html .= 'value="' . esc_attr($optionValue) . '" ';
            $html .= 'class="wpcalx-radio" ';

            if ($dataCell) {
                $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
            }

            if ($dataFormula) {
                $html .= 'data-formula="' . esc_attr($dataFormula) . '" ';
            }

            $html .= $checked . '/>';
            $html .= ' <span>' . esc_html($optionLabel) . '</span>';
            $html .= '</label>';

            $counter++;
        }

        $html .= '</div>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render checkbox
     */
    private function render_checkbox($component) {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $checked = !empty($component['value']);
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $dataFormula = !empty($component['dataFormula']) ? $component['dataFormula'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-checkbox ' . esc_attr($cssClass) . '">';
        $html .= '<label class="wpcalx-checkbox-label">';
        $html .= '<input type="checkbox" ';
        $html .= 'id="' . esc_attr($id) . '" ';
        $html .= 'name="' . esc_attr($name) . '" ';
        $html .= 'class="wpcalx-checkbox" ';

        if ($checked) {
            $html .= 'checked ';
        }

        if ($dataCell) {
            $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
        }

        if ($dataFormula) {
            $html .= 'data-formula="' . esc_attr($dataFormula) . '" ';
        }

        $html .= '/>';
        $html .= ' <span>' . esc_html($label) . '</span>';
        $html .= '</label>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render result/display field
     */
    private function render_result($component) {
        return $this->render_display($component, 'result');
    }

    private function render_display($component, $type = 'display') {
        $id = 'wpcalx-' . $this->calculator_id . '-' . $component['id'];
        $name = !empty($component['name']) ? $component['name'] : 'component-' . $component['id'];
        $label = !empty($component['label']) ? $component['label'] : '';
        $formula = !empty($component['formula']) ? $component['formula'] : '';
        $format = !empty($component['format']) ? $component['format'] : '';
        $dataCell = !empty($component['dataCell']) ? $component['dataCell'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-field wpcalx-field-' . esc_attr($type) . ' ' . esc_attr($cssClass) . '">';

        if ($label) {
            $html .= '<label for="' . esc_attr($id) . '">' . esc_html($label) . '</label>';
        }

        $html .= '<div ';
        $html .= 'id="' . esc_attr($id) . '" ';
        $html .= 'class="wpcalx-display" ';

        if ($dataCell) {
            $html .= 'data-cell="' . esc_attr($dataCell) . '" ';
        }

        if ($formula) {
            $html .= 'data-formula="' . esc_attr($formula) . '" ';
        }

        if ($format) {
            $html .= 'data-format="' . esc_attr($format) . '" ';
        }

        $html .= '>0</div>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render heading
     */
    private function render_heading($component) {
        $text = !empty($component['text']) ? $component['text'] : '';
        $level = !empty($component['level']) ? $component['level'] : 'h2';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<' . esc_attr($level) . ' class="wpcalx-heading ' . esc_attr($cssClass) . '">';
        $html .= esc_html($text);
        $html .= '</' . esc_attr($level) . '>';

        return $html;
    }

    /**
     * Render paragraph
     */
    private function render_paragraph($component) {
        $text = !empty($component['text']) ? $component['text'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<p class="wpcalx-paragraph ' . esc_attr($cssClass) . '">';
        $html .= wp_kses_post($text);
        $html .= '</p>';

        return $html;
    }

    /**
     * Render divider
     */
    private function render_divider($component) {
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';
        return '<hr class="wpcalx-divider ' . esc_attr($cssClass) . '" />';
    }

    /**
     * Render row
     */
    private function render_row($component) {
        $columns = !empty($component['columns']) ? $component['columns'] : 2;
        $layout = !empty($component['layout']) ? $component['layout'] : 'equal';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';
        $children = !empty($component['children']) ? $component['children'] : array();

        // The builder saves one list, with the column of each component
        if (!empty($component['components']) && is_array($component['components'])) {
            $children = array();
            foreach ($component['components'] as $child) {
                $column = isset($child['column']) ? (int) $child['column'] : 0;
                $children[$column][] = $child;
            }
        }

        $html = '<div class="wpcalx-row wpcalx-row-' . esc_attr($layout) . ' wpcalx-row-columns-' . esc_attr($columns) . ' ' . esc_attr($cssClass) . '">';

        for ($i = 0; $i < $columns; $i++) {
            $html .= '<div class="wpcalx-column">';

            if (!empty($children[$i]) && is_array($children[$i])) {
                foreach ($children[$i] as $child) {
                    $html .= $this->render_component($child);
                }
            }

            $html .= '</div>';
        }

        $html .= '</div>';

        return $html;
    }

    /**
     * Render section
     */
    private function render_section($component) {
        $title = !empty($component['title']) ? $component['title'] : '';
        $bgColor = !empty($component['bgColor']) ? $component['bgColor'] : '';
        $showBorder = !empty($component['showBorder']);
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';
        $children = !empty($component['components']) ? $component['components'] : array();

        // Saved by an older version of the builder
        if (!$children && !empty($component['children'])) {
            $children = $component['children'];
        }

        $style = '';
        if ($bgColor) {
            $style = ' style="background-color: ' . esc_attr($bgColor) . ';"';
        }

        $borderClass = $showBorder ? ' wpcalx-section-bordered' : '';

        $html = '<div class="wpcalx-section' . $borderClass . ' ' . esc_attr($cssClass) . '"' . $style . '>';

        if ($title) {
            $html .= '<h3 class="wpcalx-section-title">' . esc_html($title) . '</h3>';
        }

        $html .= '<div class="wpcalx-section-content">';

        if (is_array($children)) {
            foreach ($children as $child) {
                $html .= $this->render_component($child);
            }
        }

        $html .= '</div>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render fieldset
     */
    private function render_fieldset($component) {
        $legend = !empty($component['legend']) ? $component['legend'] : '';
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';
        $children = !empty($component['components']) ? $component['components'] : array();

        $html = '<fieldset class="wpcalx-fieldset ' . esc_attr($cssClass) . '">';

        if ($legend) {
            $html .= '<legend class="wpcalx-fieldset-legend">' . esc_html($legend) . '</legend>';
        }

        $html .= '<div class="wpcalx-fieldset-inner">';

        if (is_array($children)) {
            foreach ($children as $child) {
                $html .= $this->render_component($child);
            }
        }

        $html .= '</div>';
        $html .= '</fieldset>';

        return $html;
    }

    /**
     * Render table
     */
    private function render_table($component) {
        $baseCell = !empty($component['baseCell']) ? $component['baseCell'] : 'A1';
        $rows = !empty($component['rows']) ? (int)$component['rows'] : 3;
        $columns = !empty($component['columns']) ? (int)$component['columns'] : 3;
        $showHeaders = !empty($component['showHeaders']);
        $headers = !empty($component['headers']) ? $component['headers'] : array();
        $cellData = !empty($component['cellData']) ? $component['cellData'] : array();
        $cellStyles = !empty($component['cellStyles']) ? $component['cellStyles'] : array();
        $headerStyles = !empty($component['headerStyles']) ? $component['headerStyles'] : array();
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-table-wrapper ' . esc_attr($cssClass) . '">';
        $html .= '<table class="wpcalx-table" data-base-cell="' . esc_attr($baseCell) . '">';

        // Render headers
        if ($showHeaders) {
            $html .= '<thead><tr>';
            for ($c = 0; $c < $columns; $c++) {
                $cellRef = $this->get_cell_reference($baseCell, $c, 0);
                $headerText = !empty($headers[$c]) ? $headers[$c] : 'Column ' . ($c + 1);
                $headerStyle = !empty($headerStyles[$c]) ? $headerStyles[$c] : array();

                $inlineStyle = $this->build_cell_style($headerStyle);
                $cellClass = !empty($headerStyle['cssClass']) ? ' ' . esc_attr($headerStyle['cssClass']) : '';

                $html .= '<th class="wpcalx-table-header' . $cellClass . '" data-cell="' . esc_attr($cellRef) . '"';
                if ($inlineStyle) {
                    $html .= ' style="' . esc_attr($inlineStyle) . '"';
                }
                $html .= '>' . esc_html($headerText) . '</th>';
            }
            $html .= '</tr></thead>';
        }

        // Render data rows
        $html .= '<tbody>';
        $startRow = $showHeaders ? 1 : 0;

        for ($r = 0; $r < $rows; $r++) {
            $html .= '<tr>';
            for ($c = 0; $c < $columns; $c++) {
                $cellRef = $this->get_cell_reference($baseCell, $c, $startRow + $r);
                $cellValue = isset($cellData[$cellRef]) ? (string) $cellData[$cellRef] : '';
                $cellStyle = !empty($cellStyles[$cellRef]) ? $cellStyles[$cellRef] : array();

                $inlineStyle = $this->build_cell_style($cellStyle);
                $cellClass = !empty($cellStyle['cssClass']) ? ' ' . esc_attr($cellStyle['cssClass']) : '';

                // The address belongs to the content, Calx replaces everything inside an element with an address
                $html .= '<td class="wpcalx-table-cell' . $cellClass . '"';
                if ($inlineStyle) {
                    $html .= ' style="' . esc_attr($inlineStyle) . '"';
                }
                $html .= '>';

                if ($cellValue !== '') {
                    // Check if it's a formula or formula reference
                    if (strpos($cellValue, '=') === 0) {
                        $html .= '<span data-cell="' . esc_attr($cellRef) . '" data-formula="' . esc_attr($cellValue) . '">0</span>';
                    } else {
                        // It's either an input cell or static value
                        $html .= '<input type="text" class="wpcalx-table-input" value="' . esc_attr($cellValue) . '" data-cell="' . esc_attr($cellRef) . '" />';
                    }
                } else {
                    // Empty cell - make it an input
                    $html .= '<input type="text" class="wpcalx-table-input" data-cell="' . esc_attr($cellRef) . '" />';
                }

                $html .= '</td>';
            }
            $html .= '</tr>';
        }

        $html .= '</tbody>';
        $html .= '</table>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Render chart
     */
    private function render_chart($component) {
        $id = 'wpcalx-chart-' . $this->calculator_id . '-' . $component['id'];
        $title = !empty($component['chartTitle']) ? $component['chartTitle'] : '';
        $type = !empty($component['chartType']) ? $component['chartType'] : 'bar';
        $width = !empty($component['width']) ? $component['width'] : 400;
        $height = !empty($component['height']) ? $component['height'] : 300;
        $dataSource = !empty($component['dataSource']) ? $component['dataSource'] : 'manual';
        $showLegend = !empty($component['showLegend']);
        $cssClass = !empty($component['cssClass']) ? $component['cssClass'] : '';

        $html = '<div class="wpcalx-chart-wrapper ' . esc_attr($cssClass) . '">';

        if ($title) {
            $html .= '<h4 class="wpcalx-chart-title">' . esc_html($title) . '</h4>';
        }

        $html .= '<canvas id="' . esc_attr($id) . '" ';
        $html .= 'class="wpcalx-chart" ';
        $html .= 'width="' . esc_attr($width) . '" ';
        $html .= 'height="' . esc_attr($height) . '" ';
        $html .= 'data-chart-type="' . esc_attr($type) . '" ';
        $html .= 'data-data-source="' . esc_attr($dataSource) . '" ';

        if ($showLegend) {
            $html .= 'data-show-legend="true" ';
        }

        if ($dataSource === 'manual' && !empty($component['labels']) && !empty($component['dataValues'])) {
            $html .= 'data-labels="' . esc_attr(json_encode($component['labels'])) . '" ';
            $html .= 'data-values="' . esc_attr(json_encode($component['dataValues'])) . '" ';
        } elseif ($dataSource === 'cells' && !empty($component['cellRange'])) {
            $html .= 'data-cell-range="' . esc_attr($component['cellRange']) . '" ';
        }

        $html .= '></canvas>';
        $html .= '</div>';

        return $html;
    }

    /**
     * Helper: Get cell reference from base cell and offsets
     */
    private function get_cell_reference($baseCell, $colOffset, $rowOffset) {
        // Parse base cell (e.g., "A1" -> col=0, row=0)
        preg_match('/([A-Z]+)(\d+)/', $baseCell, $matches);
        $baseCol = $this->column_index_from_string($matches[1]);
        $baseRow = (int)$matches[2] - 1;

        $newCol = $baseCol + $colOffset;
        $newRow = $baseRow + $rowOffset + 1;

        return $this->column_string_from_index($newCol) . $newRow;
    }

    /**
     * Helper: Convert column letter to index (A=0, B=1, etc.)
     */
    private function column_index_from_string($col) {
        $col = strtoupper($col);
        $index = 0;
        $length = strlen($col);

        for ($i = 0; $i < $length; $i++) {
            $index = $index * 26 + (ord($col[$i]) - ord('A') + 1);
        }

        return $index - 1;
    }

    /**
     * Helper: Convert column index to letter (0=A, 1=B, etc.)
     */
    private function column_string_from_index($index) {
        $column = '';

        while ($index >= 0) {
            $column = chr(($index % 26) + ord('A')) . $column;
            $index = floor($index / 26) - 1;
        }

        return $column;
    }

    /**
     * Helper: Build inline style from cell style object
     */
    private function build_cell_style($style) {
        if (empty($style)) {
            return '';
        }

        $css = array();

        if (!empty($style['bgColor'])) {
            $css[] = 'background-color: ' . $style['bgColor'];
        }

        if (!empty($style['textColor'])) {
            $css[] = 'color: ' . $style['textColor'];
        }

        if (!empty($style['align'])) {
            $css[] = 'text-align: ' . $style['align'];
        }

        if (!empty($style['weight'])) {
            $css[] = 'font-weight: ' . $style['weight'];
        }

        if (!empty($style['fontStyle'])) {
            $css[] = 'font-style: ' . $style['fontStyle'];
        }

        return implode('; ', $css);
    }
}

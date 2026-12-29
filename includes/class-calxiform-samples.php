<?php
/**
 * Adds the sample calculators in the samples folder
 *
 * Each file has the name, description and config of one calculator.
 */

if (!defined('ABSPATH')) {
    exit;
}

class CalxiForm_Samples {
    const OPTION = 'calxiform_samples_installed';

    /**
     * Add the samples once, so samples that were deleted do not come back
     */
    public static function install() {
        if (get_option(self::OPTION)) {
            return;
        }

        $db = CalxiForm_Database::get_instance();

        foreach (glob(CALXIFORM_PLUGIN_DIR . 'samples/*.json') as $file) {
            // Decoded to objects, as an array would turn an empty {} into []
            $sample = json_decode(file_get_contents($file));
            $shortcode = 'sample-' . basename($file, '.json');

            if (!$sample || $db->get_calculator_by_shortcode($shortcode)) {
                continue;
            }

            $db->create_calculator(array(
                'name' => $sample->name,
                'description' => $sample->description,
                'config' => wp_json_encode($sample->config),
                'shortcode' => $shortcode,
            ));
        }

        update_option(self::OPTION, CALXIFORM_VERSION, false);
    }
}

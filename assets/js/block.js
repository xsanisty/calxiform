/**
 * Calculator block, and a button in the toolbar of the block editor that adds one
 */
(function(wp, settings) {
    'use strict';

    const { createElement: el, Fragment, createPortal, useEffect, useRef, useState } = wp.element;
    const { Button, Dropdown, ExternalLink, MenuGroup, MenuItem, PanelBody, Placeholder, SelectControl } = wp.components;
    const { InspectorControls, useBlockProps } = wp.blockEditor;

    const BLOCK = 'wpcalx/calculator';
    const { calculators, previewUrl, manageUrl } = settings;

    /* ---------- Block ---------- */

    function CalculatorSelect({ id, onChange }) {
        const options = calculators.map(calculator => ({ value: calculator.id, label: calculator.name }));

        // Also shown when the calculator was deleted or has another shortcode now
        if (!calculators.some(calculator => calculator.id === id)) {
            options.unshift({ value: id, label: id ? `${id} (not found)` : 'Choose a calculator' });
        }

        return el(SelectControl, { label: 'Calculator', value: id, options, onChange });
    }

    /**
     * The calculator in a frame, which keeps the styles of the editor out. The frame sends its height,
     * see show_calculator() in class-wpcalx-page-editor.php
     */
    function Preview({ id }) {
        const [height, setHeight] = useState(200);
        const frame = useRef();

        useEffect(() => {
            const page = frame.current.ownerDocument.defaultView;
            const onMessage = ({ source, data }) => {
                if (source === frame.current?.contentWindow && data?.wpcalxHeight > 0) {
                    setHeight(data.wpcalxHeight);
                }
            };

            page.addEventListener('message', onMessage);
            return () => page.removeEventListener('message', onMessage);
        }, []);

        return el('iframe', {
            ref: frame,
            title: 'Calculator',
            src: `${previewUrl}&id=${encodeURIComponent(id)}`,
            // Clicks select the block
            style: { display: 'block', width: '100%', height, border: 0, pointerEvents: 'none' },
            tabIndex: -1
        });
    }

    function Edit({ attributes: { id }, setAttributes }) {
        const select = el(CalculatorSelect, { id, onChange: value => setAttributes({ id: value }) });
        const link = manageUrl && el(ExternalLink, { href: manageUrl }, 'Manage calculators');
        const isFound = calculators.some(calculator => calculator.id === id);

        return el('div', useBlockProps(),
            el(InspectorControls, null, el(PanelBody, null, select, link)),
            isFound
                ? el(Preview, { id })
                : el(Placeholder, { icon: 'calculator', label: 'Calculator' }, el('div', null, select, link))
        );
    }

    wp.blocks.registerBlockType(BLOCK, {
        edit: Edit,
        save: () => null, // Rendered by PHP
        transforms: {
            from: [{
                type: 'shortcode',
                tag: 'wpcalx',
                attributes: {
                    id: { type: 'string', shortcode: ({ named }) => named.id }
                }
            }]
        }
    });

    /* ---------- Toolbar button ---------- */

    function insertCalculator(id) {
        const { getBlockInsertionPoint, getSelectedBlock } = wp.data.select('core/block-editor');
        const { insertBlocks, replaceBlocks } = wp.data.dispatch('core/block-editor');
        const block = wp.blocks.createBlock(BLOCK, { id });
        const selected = getSelectedBlock();

        // Use the empty line of the cursor
        if (selected && wp.blocks.isUnmodifiedDefaultBlock(selected)) {
            replaceBlocks(selected.clientId, block);
        } else {
            const { index, rootClientId } = getBlockInsertionPoint();
            insertBlocks(block, index, rootClientId);
        }
    }

    function CalculatorMenu({ onClose }) {
        return el(Fragment, null,
            el(MenuGroup, { label: 'Insert a calculator' },
                calculators.length
                    ? calculators.map(({ id, name }) => el(MenuItem, {
                        key: id,
                        onClick: () => {
                            insertCalculator(id);
                            onClose();
                        }
                    }, name))
                    : el('p', null, 'There are no calculators yet.')
            ),
            manageUrl && el(MenuGroup, null, el(ExternalLink, { href: manageUrl, style: { display: 'block', padding: 8 } }, 'Manage calculators'))
        );
    }

    /**
     * WordPress has no place for buttons in this toolbar, so the button is put there by its class
     */
    function ToolbarButton() {
        const [container] = useState(() => {
            const element = document.createElement('div');
            element.className = 'wpcalx-toolbar-button';
            return element;
        });

        useEffect(() => {
            const place = () => {
                if (!container.isConnected) {
                    document.querySelector('.edit-post-header__toolbar, .editor-header__toolbar')?.append(container);
                }
            };

            place();
            return wp.data.subscribe(place); // The toolbar can be drawn again
        }, []);

        return createPortal(el(Dropdown, {
            position: 'bottom right',
            renderToggle: ({ isOpen, onToggle }) => el(Button, {
                icon: 'calculator',
                label: 'Insert a calculator',
                showTooltip: true,
                'aria-expanded': isOpen,
                onClick: onToggle
            }),
            renderContent: ({ onClose }) => el(CalculatorMenu, { onClose })
        }), container);
    }

    wp.plugins.registerPlugin('wpcalx-toolbar-button', { render: ToolbarButton });
})(window.wp, window.wpcalxEditor);

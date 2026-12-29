/**
 * DOM manipulation utilities
 */

export const DOMUtils = {
    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped HTML
     */
    escapeHtml(text) {
        if (text === null || text === undefined) {
            return '';
        }
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML.replace(/"/g, '&quot;'); // Also safe in an attribute
    },

    /**
     * First words of a formatted text, without the HTML
     * @param {string} html - Text with HTML
     * @param {number} length - Longest excerpt
     * @returns {string} Plain text
     */
    getExcerpt(html, length = 100) {
        // A line or paragraph ends a word
        const page = new DOMParser().parseFromString(html.replace(/<(br|\/p|\/li|\/h\d|\/div)\b/gi, ' $&'), 'text/html');
        const text = page.body.textContent.replace(/\s+/g, ' ').trim();
        return text.length > length ? text.slice(0, length) + '...' : text;
    },

    /**
     * Create element from HTML string
     * @param {string} html - HTML string
     * @returns {Element} Created element
     */
    createElement(html) {
        const template = document.createElement('template');
        template.innerHTML = html.trim();
        return template.content.firstChild;
    },

    /**
     * Build inline style string from style object
     * @param {Object} styleObj - Style object
     * @returns {string} Inline style string
     */
    buildStyle(styleObj) {
        if (!styleObj) return '';

        const styles = [];
        if (styleObj.bgColor) styles.push(`background-color: ${styleObj.bgColor}`);
        if (styleObj.textColor) styles.push(`color: ${styleObj.textColor}`);
        if (styleObj.align) styles.push(`text-align: ${styleObj.align}`);
        if (styleObj.weight) styles.push(`font-weight: ${styleObj.weight}`);
        if (styleObj.fontStyle) styles.push(`font-style: ${styleObj.fontStyle}`);

        return styles.join('; ');
    },

    /**
     * Show notification message
     * @param {string} message - Message text
     * @param {string} type - Message type (success, error, info)
     */
    showNotification(message, type = 'success') {
        const $notice = jQuery(`
            <div class="notice notice-${type} is-dismissible" style="position: fixed; top: 32px; right: 20px; z-index: 999999; max-width: 400px;">
                <p>${this.escapeHtml(message)}</p>
                <button type="button" class="notice-dismiss"></button>
            </div>
        `);

        jQuery('body').append($notice);

        $notice.find('.notice-dismiss').on('click', function() {
            $notice.fadeOut(200, function() {
                jQuery(this).remove();
            });
        });

        setTimeout(() => {
            $notice.fadeOut(200, function() {
                jQuery(this).remove();
            });
        }, 3000);
    },

    /**
     * Debounce function calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in ms
     * @returns {Function} Debounced function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Generate unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return 'comp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }
};

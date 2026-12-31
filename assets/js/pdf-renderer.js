/**
 * Draws a calculator on the page as a PDF
 *
 * The other renderer, includes/class-calxiform-form-renderer.php, makes the HTML. This one follows
 * that HTML, with a method for each kind of element, so the PDF has the values the visitor sees.
 */
(function() {
    'use strict';

    // In points, of which an inch has 72
    const MARGIN = 48;
    const LINE = 1.4;
    const GAP = 12;
    const COLUMN_GAP = 20;
    const PIXEL = 0.75;

    const TEXT = [29, 35, 39];
    const MUTED = [100, 105, 112];
    const LINE_COLOR = [208, 211, 214];

    // Sizes of the headings
    const HEADINGS = { H1: 20, H2: 17, H3: 14, H4: 12, H5: 11, H6: 11 };

    // Characters in the fonts of a PDF, other ones are drawn as an image
    const IN_FONT = /^[\x20-\x7e\xa0-\xff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]*$/;

    class CalxiFormPdfRenderer {
        /**
         * @param {HTMLFormElement} form - Calculator on the page
         * @param {Object} options - title, paper, orientation, and readField() from buttons.js
         */
        constructor(form, { title, paper, orientation, readField }) {
            this.form = form;
            this.title = title || '';
            this.readField = readField;
            this.doc = new jspdf.jsPDF({ unit: 'pt', format: paper, orientation, compress: true });
            this.canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

            this.x = MARGIN;
            this.y = MARGIN;
            this.width = this.doc.internal.pageSize.getWidth() - 2 * MARGIN;
            this.bottom = this.doc.internal.pageSize.getHeight() - MARGIN;

            // The first one that fits is used
            this.renderers = [
                ['.calxiform-buttons, [hidden]', () => {}],
                ['.calxiform-section-title, legend', this.renderTitle],
                ['.calxiform-heading', this.renderHeading],
                ['.calxiform-paragraph', this.renderParagraph],
                ['.calxiform-divider', this.renderDivider],
                ['.calxiform-display', this.renderDisplay],
                ['.calxiform-row', this.renderRow],
                ['.calxiform-field-table', this.renderTable],
                ['.calxiform-field-chart', this.renderChart],
                ['.calxiform-field', this.renderField]
            ];
        }

        /**
         * Download the PDF
         */
        async save() {
            // Closed sections have no size on the page
            const closed = Array.from(this.form.querySelectorAll('details:not([open])'));
            closed.forEach(details => { details.open = true; });
            if (closed.length) await new Promise(resolve => setTimeout(resolve, 100));

            try {
                if (this.title) {
                    this.drawText([{ text: this.title, bold: true }], { size: 20 });
                }
                this.drawText([{ text: new Date().toLocaleDateString(undefined, { dateStyle: 'long' }), color: MUTED }], { size: 9 });
                this.y += GAP;

                this.renderChildren(this.form);
                this.drawPageNumbers();
            } finally {
                closed.forEach(details => { details.open = false; });
            }

            const name = this.title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
            this.doc.save((name || 'calculator') + '.pdf');
        }

        renderChildren(parent) {
            Array.from(parent.children).forEach(element => {
                const renderer = this.renderers.find(([selector]) => element.matches(selector));
                renderer ? renderer[1].call(this, element) : this.renderChildren(element);
            });
        }

        /* ---------- Components ---------- */

        renderTitle(element) {
            this.y += GAP / 2;
            this.ensure(60); // Stay with what follows
            this.drawText(this.readRuns(element, { bold: true, color: TEXT }), { size: 13 });
            this.drawLine(LINE_COLOR, 1);
            this.y += GAP;
        }

        renderHeading(element) {
            const size = HEADINGS[element.tagName];
            this.ensure(size * LINE + 40);
            this.drawText(this.readRuns(element, { bold: true, color: TEXT }), { size });
            this.y += GAP / 2;
        }

        renderParagraph(element) {
            Array.from(element.children).forEach(block => {
                if (block.matches('ul, ol')) {
                    Array.from(block.children).forEach((item, i) => {
                        const mark = block.tagName === 'OL' ? (i + 1) + '.' : '•';
                        this.drawText([{ text: mark + ' ', color: TEXT }, ...this.readRuns(item, { color: TEXT })], { size: 10 });
                    });
                } else {
                    this.drawText(this.readRuns(block, { color: TEXT }), { size: HEADINGS[block.tagName] || 10 });
                }
                this.y += GAP / 2;
            });
        }

        renderDivider(element) {
            const style = getComputedStyle(element);
            this.y += GAP / 2;
            this.drawLine(this.toColor(style.borderTopColor), parseFloat(style.borderTopWidth) * PIXEL);
            this.y += GAP;
        }

        renderDisplay(element) {
            this.drawText([{ text: element.textContent, bold: true, color: this.toColor(getComputedStyle(element).color) }]);
            this.y += GAP / 2;
        }

        /**
         * Columns start at the same height, and what follows starts below the longest one
         */
        renderRow(element) {
            const { x, width } = this;
            const columns = Array.from(element.children);
            const shares = columns.map(column => parseFloat(column.style.flexGrow) || 1);
            const total = shares.reduce((sum, share) => sum + share, 0);
            const space = width - COLUMN_GAP * (columns.length - 1);

            this.ensure(40);
            const start = { page: this.getPage(), y: this.y };
            let end = start;

            columns.forEach((column, i) => {
                this.doc.setPage(start.page);
                this.y = start.y;
                this.width = space * shares[i] / total;
                this.renderChildren(column);

                const page = this.getPage();
                if (page > end.page || (page === end.page && this.y > end.y)) {
                    end = { page, y: this.y };
                }
                this.x += this.width + COLUMN_GAP;
            });

            this.doc.setPage(end.page);
            Object.assign(this, { x, width, y: end.y });
        }

        renderField(element) {
            const { label, text } = this.readField(element);
            const result = element.querySelector('.calxiform-result');
            const formatted = element.querySelector('[class*="calxiform-format-"]');
            const color = result || formatted ? this.toColor(getComputedStyle(formatted || result).color) : TEXT;

            this.ensure(36);
            this.drawLabel(label);
            this.drawText([{ text: text || '-', bold: !!result, color }], { size: result ? 12 : 11 });
            this.y += GAP;
        }

        drawLabel(label) {
            if (label) this.drawText([{ text: label, color: MUTED }], { size: 9 });
        }

        renderTable(element) {
            const rows = Array.from(element.querySelectorAll('tr:not([hidden])'), row => Array.from(row.cells));
            const table = element.querySelector('table');
            const available = table.offsetWidth ? Math.min(this.width, table.offsetWidth * PIXEL) : this.width;

            // A table with the full width of the page has it in the PDF too
            const isFull = !element.matches('.calxiform-align-left, .calxiform-align-center, .calxiform-align-right');
            const width = isFull ? this.width : available;
            const widths = rows[0].map(cell => width * (table.offsetWidth ? cell.offsetWidth / table.offsetWidth : 1 / rows[0].length));

            this.ensure(60);
            this.drawLabel(this.readLabel(element));
            this.y += 3;

            const [head, ...body] = rows;
            this.drawTableRow(head, widths);
            body.forEach(row => this.drawTableRow(row, widths, head));
            this.y += GAP;
        }

        /**
         * @param {HTMLElement[]} cells
         * @param {number[]} widths
         * @param {HTMLElement[]} head - Header to repeat on a new page
         */
        drawTableRow(cells, widths, head = null) {
            const size = 9.5;
            const padding = 5;
            const content = cells.map((cell, i) => {
                const style = getComputedStyle(cell);
                return {
                    align: { center: 'center', right: 'right', end: 'right' }[style.textAlign] || 'left',
                    background: this.toColor(style.backgroundColor, true),
                    lines: this.layout([{
                        text: cell.textContent,
                        bold: parseInt(style.fontWeight, 10) >= 600,
                        italic: style.fontStyle === 'italic',
                        color: this.toColor(style.color)
                    }], widths[i] - 2 * padding, size)
                };
            });
            const height = Math.max(1, ...content.map(({ lines }) => lines.length)) * size * LINE + 2 * padding;

            if (this.ensure(height) && head) this.drawTableRow(head, widths);

            let x = this.x;
            content.forEach(({ align, background, lines }, i) => {
                this.doc.setDrawColor(...LINE_COLOR).setLineWidth(0.5);
                if (background) this.doc.setFillColor(...background);
                this.doc.rect(x, this.y, widths[i], height, background ? 'FD' : 'S');
                lines.forEach((line, n) => {
                    this.drawLineOfText(line, x + padding, this.y + padding + n * size * LINE, widths[i] - 2 * padding, size, align);
                });
                x += widths[i];
            });
            this.y += height;
        }

        renderChart(element) {
            const chart = Chart.getChart(element.querySelector('canvas'));
            const { devicePixelRatio, animation } = chart.options;

            // Draw it with more pixels for a moment, to be sharp on paper
            chart.options.animation = false;
            chart.options.devicePixelRatio = 3;
            chart.resize();
            chart.update('none');
            const image = chart.toBase64Image();
            const ratio = chart.height / chart.width;
            const wanted = chart.width * PIXEL;
            chart.options.devicePixelRatio = devicePixelRatio;
            chart.options.animation = animation;
            chart.resize();
            chart.update('none');

            const maxHeight = this.bottom - MARGIN - 30;
            const width = Math.min(wanted, this.width, maxHeight / ratio);
            const height = width * ratio;
            const space = this.width - width;
            const x = this.x + (element.matches('.calxiform-align-right') ? space : element.matches('.calxiform-align-center') ? space / 2 : 0);

            this.ensure(height + 30);
            this.drawLabel(this.readLabel(element));
            this.y += 3;
            this.doc.addImage(image, 'PNG', x, this.y, width, height);
            this.y += height + GAP;
        }

        readLabel(field) {
            return field.querySelector('.calxiform-label')?.textContent.trim() || '';
        }

        /* ---------- Pages ---------- */

        getPage() {
            return this.doc.getCurrentPageInfo().pageNumber;
        }

        /**
         * Go to the next page if there is not enough room
         * @returns {boolean} True on a new page
         */
        ensure(height) {
            if (this.y + height <= this.bottom || this.y === MARGIN) return false;

            // Another column can have added the page already
            const page = this.getPage();
            page < this.doc.getNumberOfPages() ? this.doc.setPage(page + 1) : this.doc.addPage();
            this.y = MARGIN;
            return true;
        }

        drawPageNumbers() {
            const count = this.doc.getNumberOfPages();
            for (let page = 1; count > 1 && page <= count; page++) {
                this.doc.setPage(page);
                this.doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...MUTED);
                this.doc.text(page + ' / ' + count, this.x + this.width, this.bottom + 24, { align: 'right' });
            }
        }

        drawLine(color, thickness) {
            this.doc.setDrawColor(...color).setLineWidth(thickness);
            this.doc.line(this.x, this.y, this.x + this.width, this.y);
        }

        /* ---------- Text ---------- */

        /**
         * Parts of a text with their own style, and { isBreak: true } for a line break
         */
        readRuns(element, { bold = false, color }) {
            const runs = [];
            const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);

            while (walker.nextNode()) {
                const node = walker.currentNode;
                if (node.nodeName === 'BR') {
                    runs.push({ isBreak: true });
                } else if (node.nodeType === Node.TEXT_NODE) {
                    const style = getComputedStyle(node.parentElement);
                    runs.push({
                        text: node.textContent,
                        bold: bold || parseInt(style.fontWeight, 10) >= 600,
                        italic: style.fontStyle === 'italic',
                        color
                    });
                }
            }

            return runs;
        }

        drawText(runs, { size = 10 } = {}) {
            this.layout(runs, this.width, size).forEach(line => {
                this.ensure(size * LINE);
                this.drawLineOfText(line, this.x, this.y, this.width, size, 'left');
                this.y += size * LINE;
            });
        }

        /**
         * Divide a text into lines
         * @returns {Array<Array<Object>>} Lines with words, each with its place on the line
         */
        layout(runs, width, size) {
            const lines = [[]];
            let end = 0;
            let space = false;

            const newLine = () => {
                lines.push([]);
                end = 0;
                space = false;
            };

            runs.forEach(run => {
                if (run.isBreak) return newLine();

                run.text.split(/([ \t\r\n]+)/).filter(Boolean).forEach(text => {
                    if (!text.trim() && text !== '\xa0') {
                        space = end > 0;
                        return;
                    }

                    this.splitWord(text, run, width, size).forEach(part => {
                        const gap = space ? this.measure(' ', run, size) : 0;
                        const partWidth = this.measure(part, run, size);
                        if (end && end + gap + partWidth > width) newLine();

                        const x = end ? end + gap : 0;
                        lines[lines.length - 1].push({ ...run, text: part, x, width: partWidth });
                        end = x + partWidth;
                        space = false;
                    });
                });
            });

            return lines;
        }

        /**
         * Cut a word that is longer than a line
         */
        splitWord(word, run, width, size) {
            if (this.measure(word, run, size) <= width) return [word];

            const parts = [''];
            for (const character of word) {
                const last = parts.length - 1;
                if (parts[last] && this.measure(parts[last] + character, run, size) > width) {
                    parts.push(character);
                } else {
                    parts[last] += character;
                }
            }
            return parts;
        }

        setFont({ bold, italic }, size) {
            this.doc.setFont('helvetica', bold && italic ? 'bolditalic' : bold ? 'bold' : italic ? 'italic' : 'normal').setFontSize(size);
            this.canvas.font = `${italic ? 'italic' : ''} ${bold ? 'bold' : ''} ${size}px Helvetica, Arial, sans-serif`;
        }

        /**
         * Measured by the browser, as jsPDF has no width for characters such as €
         */
        measure(text, run, size) {
            this.setFont(run, size);
            return this.canvas.measureText(text).width;
        }

        drawLineOfText(words, x, y, width, size, align) {
            const last = words[words.length - 1];
            const space = last ? width - last.x - last.width : 0;
            const left = x + (align === 'right' ? space : align === 'center' ? space / 2 : 0);

            words.forEach(word => {
                if (IN_FONT.test(word.text)) {
                    this.setFont(word, size);
                    this.doc.setTextColor(...(word.color || TEXT));
                    this.doc.text(word.text, left + word.x, y + size);
                } else {
                    this.drawWordImage(word, left + word.x, y, size);
                }
            });
        }

        /**
         * Draw a word with the fonts of the browser
         */
        drawWordImage(word, x, y, size) {
            const scale = 4;
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(word.width * scale) + scale;
            canvas.height = Math.ceil(size * LINE * scale);

            this.setFont(word, size);
            const context = canvas.getContext('2d');
            context.scale(scale, scale);
            context.font = this.canvas.font;
            context.fillStyle = `rgb(${(word.color || TEXT).join()})`;
            context.fillText(word.text, 0, size);
            this.doc.addImage(canvas.toDataURL(), 'PNG', x, y, canvas.width / scale, canvas.height / scale);
        }

        /**
         * Color of the page as [red, green, blue]
         * @param {string} color - Any CSS color
         * @param {boolean} canBeEmpty - Return null if it is transparent
         */
        toColor(color, canBeEmpty = false) {
            const { canvas } = this;
            canvas.clearRect(0, 0, 1, 1);
            canvas.fillStyle = color;
            canvas.fillRect(0, 0, 1, 1);
            const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;

            return canBeEmpty && alpha === 0 ? null : [red, green, blue];
        }
    }

    window.CalxiFormPdfRenderer = CalxiFormPdfRenderer;
})();

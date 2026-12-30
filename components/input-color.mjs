/**
 * AUTODOC:START
 * Component: <input-color>
 * Class: InputColor
 * Overview: Compact color input that shows the current color as its background and opens the full color picker on click.
 *
 * Features:
 * - Same control size as a regular text input.
 * - Shows the current color as the input background.
 * - `format` attribute selects the output color format: hex, cmyk, rgb, rgba, hsl, hsla, or hsb.
 * - Default value is the hex color `#000000`.
 * - Click opens `input-color-picker` set to the same format, with a close button.
 *
 * Example:
 * `<input-color label="Background" value="#2563eb" format="rgb"></input-color>`
 *
 * Attribute Reference:
 * - `format`: Output color format (`hex`, `cmyk`, `rgb`, `rgba`, `hsl`, `hsla`, `hsb`). Default `hex`.
 * - `value`: Color value. Accepts hex, cmyk, rgb, rgba, hsl, hsla, or hsb strings.
 * - Inherits base InputComponent attributes.
 *
 * Property Reference:
 * - `value`: Current formatted color string.
 * - Inherits base properties (`label`, `disabled`, `nativeInput`, ...).
 *
 * CSS Variables:
 * - `--color-field-bg`: Current color shown as the input background.
 * - `--color-field-text`: Contrasting text color for the input value.
 * - Inherits shared InputComponent variables.
 *
 * Part Names:
 * - `input-wrapper` (inherited from InputComponent).
 * AUTODOC:END
 */

import InputComponent from "./input-component.mjs";
import { COLOR_FORMATS, parseColor, formatColor } from "./input-color-picker.mjs";

class InputColor extends InputComponent {
    static config = {
        value: { type: "string", default: "#000000" },
        native: {
            tag: "input",
            attrs: {
                type: "text",
                autocomplete: "off",
                readonly: ""
            }
        }
    };

    /**
     * Returns the component attribute names observed for runtime updates.
     * @returns {*} Observed attribute list.
     */
    static get observed() {
        return ["format"];
    }

    /**
     * Initializes component state and default behavior.
     * @returns {*} void.
     */
    constructor() {
        super({ _layout: "label:input:>:native:status:<:validation" });
        this.inputType = "color";
    }

    /**
     * Returns component-scoped style definitions used to generate CSS.
     * @returns {*} Style definition map used for generated component CSS.
     */
    static get styles() {
        return {
            ":host": {
                "--color-field-bg": "#000000",
                "--color-field-text": "#ffffff"
            },
            ":host, .input-root, .input-container, .input-wrapper": {
                overflow: "visible"
            },
            ".input-wrapper": {
                background: "var(--color-field-bg)",
                backgroundColor: "var(--color-field-bg)",
                overflow: "visible"
            },
            ".native-wrapper": {
                width: "100%",
                flex: "1 1 auto",
                minWidth: 0
            },
            ".native-wrapper input.native": {
                width: "100%",
                background: "transparent",
                color: "var(--color-field-text)",
                cursor: "pointer",
                caretColor: "transparent",
                fontFamily: "var(--form-input-font-family, inherit)",
                fontSize: "var( --input-font-size, var(--form-font-size, inherit ) )",
                paddingLeft: "var(--input-text-indent, 0px)"
            },
            ".native-wrapper input.native::selection": {
                background: "transparent",
                color: "var(--color-field-text)"
            },
            ".color-field": {
                position: "absolute",
                left: "0",
                top: "calc(100% + 6px)",
                zIndex: 1200,
                display: "flex",
                flexDirection: "column",
                width: "min(340px, 90vw)",
                background: "#ffffff",
                color: "#0f172a",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                boxShadow: "0 14px 32px rgba(15, 23, 42, 0.22)",
                boxSizing: "border-box"
            },
            ".color-field[hidden]": {
                display: "none"
            },
            ".color-field .picker-head": {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "6px 8px 6px 12px",
                borderBottom: "1px solid #e2e8f0",
                fontSize: "12px",
                fontWeight: "600",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: "#475569"
            },
            ".color-field .picker-close": {
                width: "28px",
                height: "28px",
                padding: 0,
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                background: "#ffffff",
                color: "#0f172a",
                font: "inherit",
                lineHeight: 1,
                cursor: "pointer"
            },
            ".color-field input-color-picker": {
                display: "block",
                width: "100%",
                maxWidth: "100%"
            }
        };
    }

    /**
     * Returns the normalized active color format.
     * @returns {string} Active format name.
     */
    get colorFormat() {
        const raw = String(this.getAttribute("format") || "hex").toLowerCase();
        return COLOR_FORMATS.includes(raw) ? raw : "hex";
    }

    /**
     * Synchronizes the output value and background when a watched attribute changes.
     * @param {string} name - Attribute name.
     * @param {string|null} oldValue - Previous value.
     * @param {string|null} newValue - New value.
     * @returns {*} void.
     */
    attributeChangedCallback(name, oldValue, newValue) {
        super.attributeChangedCallback(name, oldValue, newValue);
        if (oldValue === newValue || this._isSyncing) return;
        if (name === "format" && this._dom?.picker) {
            this._dom.picker.setAttribute("format", this.colorFormat);
        }
    }

    /**
     * Builds the popup wrapper with the color picker and close button.
     * @returns {*} void.
     */
    _renderDefault() {
        if (this._dom.default) return;

        const wrap = document.createElement("div");
        wrap.className = "color-field";
        wrap.hidden = true;
        wrap.innerHTML = `
            <div class="picker-head">
                <span class="picker-title">Color picker</span>
                <button class="picker-close" type="button" aria-label="Close color picker">&times;</button>
            </div>
            <input-color-picker></input-color-picker>
        `;

        this._dom.default = wrap;
        this._dom.picker = wrap.querySelector("input-color-picker");
        this._dom.pickerClose = wrap.querySelector(".picker-close");

        this._dom.pickerClose.addEventListener("click", (event) => {
            event.stopPropagation();
            this.closePicker();
        });

        const onPickerValue = () => this._onPickerValue();
        this._dom.picker.addEventListener("input", onPickerValue);
        this._dom.picker.addEventListener("change", onPickerValue);
    }

    /**
     * Sets up the click behavior and initial default color after connect.
     * @returns {*} void.
     */
    _afterConnected() {
        const native = this._dom.native;
        if (native) native.readOnly = true;
        if (native && !native._colorClickBound) {
            native._colorClickBound = true;
            native.addEventListener("click", (event) => {
                event.preventDefault();
                this.openPicker();
            });
            native.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    this.openPicker();
                }
            });
        }

        const initial = this.getAttribute("value");
        const start = initial == null || initial === "" ? "#000000" : initial;
        this._setColor(start, { emit: false });
    }

    /**
     * Opens the color picker popup with the same format as this input.
     * @returns {*} void.
     */
    openPicker() {
        if (!this._dom?.default || !this._dom.picker) return;
        const format = this.colorFormat;
        this._dom.picker.setAttribute("format", format);
        this._dom.picker.setAttribute("value", formatColor(parseColor(this.value || "#000000"), format));
        this._dom.default.hidden = false;
    }

    /**
     * Closes the color picker popup.
     * @returns {*} void.
     */
    closePicker() {
        if (this._dom?.default) this._dom.default.hidden = true;
    }

    /**
     * Copies the picker value into the compact color input.
     * @returns {*} void.
     */
    _onPickerValue() {
        if (!this._dom?.picker) return;
        this._setColor(this._dom.picker.value || "#000000", { emit: true });
    }

    /**
     * Applies a color as the value and background.
     * @param {*} input - Color string.
     * @param {object} options - Options.
     * @returns {*} void.
     */
    _setColor(input, { emit = false } = {}) {
        if (!this._dom.native) return;
        const output = formatColor(parseColor(input), this.colorFormat);

        this._isSyncing = true;
        try {
            this._dom.native.value = output;
            if (this.getAttribute("value") !== output) this.setAttribute("value", output);
        } finally {
            this._isSyncing = false;
        }

        this._syncVisualState();
        this._applyFormatting({ syncHost: true });
        this._updateFormValue();
        this._queueValidation();

        if (emit) {
            this.dispatchEvent(new CustomEvent("input", { bubbles: true, composed: true }));
            this.dispatchEvent(new CustomEvent("change", { bubbles: true, composed: true }));
        }
    }

    /**
     * Updates the formatted value and the background color from the current color.
     * @returns {*} void.
     */
    _syncVisualState() {
        if (!this._dom.native) return;

        const format = this.colorFormat;
        const source = this._dom.native.value || this.getAttribute("value") || "#000000";
        const parsed = parseColor(source);
        const output = formatColor(parsed, format);

        if (this._dom.native.value !== output) {
            this._isSyncing = true;
            try {
                this._dom.native.value = output;
            } finally {
                this._isSyncing = false;
            }
        }

        if (this.getAttribute("value") !== output) {
            this._isSyncing = true;
            try {
                this.setAttribute("value", output);
            } finally {
                this._isSyncing = false;
            }
        }

        const r = Math.round(parsed.r);
        const g = Math.round(parsed.g);
        const b = Math.round(parsed.b);
        const a = Math.min(1, Math.max(0, Number(parsed.a ?? 1)));
        const bgR = r * a + 255 * (1 - a);
        const bgG = g * a + 255 * (1 - a);
        const bgB = b * a + 255 * (1 - a);
        const luminance = (0.2126 * bgR + 0.7152 * bgG + 0.0722 * bgB) / 255;

        this.style.setProperty("--color-field-bg", `rgba(${r}, ${g}, ${b}, ${a})`);
        this.style.setProperty("--color-field-text", luminance > 0.179 ? "#111827" : "#ffffff");
    }
}

customElements.define("input-color", InputColor);

export default InputColor;

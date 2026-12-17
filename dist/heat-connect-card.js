// Furnace Status Card
// Copyright (c) 2026 James Chaloupka
//
// Licensed under Creative Commons Attribution-NonCommercial 4.0 International.
// https://creativecommons.org/licenses/by-nc/4.0/
//
// connect: on is connected (red), off is disconnected (green), otherwise lime.
// yesno: on/yes is green, off/no is red, otherwise yellow.
// value: show the sensor state, such as high or low, with an icon instead of a lamp.
// number: show a value up to 4 characters, such as 10.0, with no lamp and no icon.
const HEAT_CONNECT_RED = "#e53935";
const HEAT_CONNECT_GREEN = "#43a047";
const HEAT_CONNECT_LIME = "#c6ff00";
const HEAT_CONNECT_YELLOW = "#f9a825";

class HeatConnectCard extends HTMLElement {
  static getStubConfig() {
    return {
      title: "Status",
      connected_when: "on",
      entities: [
        { entity: "binary_sensor.example_link", name: "Link", row: 1 },
        {
          entity: "binary_sensor.example_ready",
          name: "Ready",
          style: "yesno",
          row: 1,
        },
        {
          entity: "sensor.example_speed",
          name: "Speed",
          style: "value",
          icon: "mdi:fan",
          row: 2,
        },
      ],
    };
  }

  setConfig(config) {
    if (!config || !Array.isArray(config.entities) || config.entities.length === 0) {
      throw new Error("heat-connect-card needs at least one entity");
    }
    for (const row of config.entities) {
      const entity = typeof row === "string" ? row : row && row.entity;
      if (!entity) {
        throw new Error("heat-connect-card entity entries need an entity id");
      }
    }
    this._config = config;
    this._connectedWhen = config.connected_when === "off" ? "off" : "on";
    if (!this._card) {
      this._card = document.createElement("ha-card");
      this._card.innerHTML = `
        <style>
          .wrap {
            display: flex;
            flex-direction: column;
            gap: 14px;
            padding: 8px 16px 16px;
          }
          .line {
            display: flex;
            flex-wrap: nowrap;
            align-items: center;
            gap: 8px 22px;
          }
          .item {
            display: flex;
            align-items: center;
            gap: 10px;
            background: none;
            border: 0;
            padding: 0;
            color: var(--primary-text-color);
            font: inherit;
            text-align: left;
            cursor: pointer;
          }
          .lamp {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background: var(--lamp);
            box-shadow: 0 0 8px var(--lamp);
            flex: 0 0 auto;
          }
          .mark {
            --mdc-icon-size: 22px;
            width: 22px;
            height: 22px;
            color: var(--primary-text-color);
            flex: 0 0 auto;
          }
          .name {
            font-size: 1.05rem;
            line-height: 1.2;
          }
          .state {
            font-size: 1.05rem;
            line-height: 1.2;
          }
          .num {
            width: 4ch;
            flex: 0 0 4ch;
            font-size: 1.05rem;
            line-height: 1.2;
            font-variant-numeric: tabular-nums;
            text-align: right;
            white-space: nowrap;
          }
        </style>
        <div class="wrap"></div>
      `;
      this._rows = this._card.querySelector(".wrap");
      this.appendChild(this._card);
    }
    this._card.header = config.title || "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._ensureNames();
    this._render();
  }

  _ensureNames() {
    if (!this._hass || !this._hass.callWS || !this._config) {
      return;
    }
    const ids = this._rowsConfig()
      .map((row) => row.entity)
      .join("|");
    if (this._nameKey === ids) {
      return;
    }
    this._nameKey = ids;
    const hass = this._hass;
    Promise.all(
      this._rowsConfig().map(async (row) => {
        try {
          const entry = await hass.callWS({
            type: "config/entity_registry/get",
            entity_id: row.entity,
          });
          return [row.entity, entry.name || entry.original_name || ""];
        } catch (_err) {
          return [row.entity, ""];
        }
      })
    ).then((pairs) => {
      if (this._nameKey !== ids) {
        return;
      }
      this._registryNames = Object.fromEntries(pairs);
      this._render();
    });
  }

  getCardSize() {
    const count = this._config && this._config.entities ? this._config.entities.length : 1;
    return Math.max(2, Math.ceil(count / 2));
  }

  _nameText(name) {
    if (name === true) {
      return "on";
    }
    if (name === false) {
      return "off";
    }
    if (name === undefined || name === null) {
      return "";
    }
    return String(name);
  }

  _rowsConfig() {
    return this._config.entities.map((row) => {
      if (typeof row === "string") {
        return { entity: row, name: "", style: "connect", row: 1, icon: "" };
      }
      return {
        entity: row.entity,
        name: this._nameText(row.name),
        style: row.style || "connect",
        row: row.row || 1,
        icon: row.icon || "",
      };
    });
  }

  _numberText(state) {
    const text = String(state ?? "").trim();
    const value = Number(text);
    if (!Number.isFinite(value)) {
      return "—";
    }
    if (text.length <= 4) {
      return text;
    }
    const tenths = value.toFixed(1);
    return tenths.length <= 4 ? tenths : value.toFixed(0);
  }

  _appearance(style, state) {
    const value = String(state || "").toLowerCase();
    if (style === "number") {
      const text = this._numberText(state);
      return {
        color: "",
        word: text,
        showState: true,
        plain: true,
      };
    }
    if (style === "value") {
      return {
        color: "",
        word: state || "unknown",
        showState: true,
        plain: false,
      };
    }
    if (style === "yesno") {
      if (value === "yes" || value === "on") {
        return { color: HEAT_CONNECT_GREEN, word: "yes", showState: false, plain: false };
      }
      if (value === "no" || value === "off") {
        return { color: HEAT_CONNECT_RED, word: "no", showState: false, plain: false };
      }
      return { color: HEAT_CONNECT_YELLOW, word: state || "unknown", showState: false, plain: false };
    }
    if (value !== "on" && value !== "off") {
      return { color: HEAT_CONNECT_LIME, word: "unknown", showState: false, plain: false };
    }
    const connected = value === this._connectedWhen;
    return {
      color: connected ? HEAT_CONNECT_RED : HEAT_CONNECT_GREEN,
      word: connected ? "connected" : "disconnected",
      showState: false,
      plain: false,
    };
  }

  _render() {
    if (!this._rows || !this._config) {
      return;
    }
    const hass = this._hass;
    this._rows.replaceChildren();
    const lines = new Map();
    for (const row of this._rowsConfig()) {
      if (!lines.has(row.row)) {
        lines.set(row.row, []);
      }
      lines.get(row.row).push(row);
    }
    for (const rowNumber of [...lines.keys()].sort((a, b) => a - b)) {
      const line = document.createElement("div");
      line.className = "line";
      for (const row of lines.get(rowNumber)) {
        line.append(this._item(hass, row));
      }
      this._rows.append(line);
    }
  }

  _item(hass, row) {
      const stateObj = hass && hass.states[row.entity];
      const state = stateObj ? stateObj.state : "unavailable";
      const registryName = this._registryNames && this._registryNames[row.entity];
      const name =
        row.name ||
        registryName ||
        (stateObj && stateObj.attributes && stateObj.attributes.friendly_name) ||
        row.entity;
      const lamp = this._appearance(row.style, state);
      const button = document.createElement("button");
      button.className = "item";
      button.type = "button";
      button.style.setProperty("--lamp", lamp.color);
      button.setAttribute("aria-label", `${name} ${lamp.word}`);
      button.title = `${name}: ${lamp.word}`;
      button.addEventListener("click", () => {
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            bubbles: true,
            composed: true,
            detail: { entityId: row.entity },
          })
        );
      });

      const label = document.createElement("span");
      label.className = "name";
      label.textContent = name;

      if (!lamp.plain) {
        const dot = row.icon
          ? document.createElement("ha-icon")
          : document.createElement("span");
        if (row.icon) {
          dot.className = "mark";
          dot.setAttribute("icon", row.icon);
        } else {
          dot.className = "lamp";
          dot.setAttribute("aria-hidden", "true");
        }
        button.append(dot);
      }

      button.append(label);
      if (lamp.showState) {
        const reading = document.createElement("span");
        reading.className = lamp.plain ? "num" : "state";
        reading.textContent = lamp.plain ? lamp.word : state;
        button.append(reading);
      }
      return button;
  }
}

customElements.define("heat-connect-card", HeatConnectCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "heat-connect-card",
  name: "Furnace Status Card",
  description: "Status lamps for connection, yes or no, and a live value.",
});

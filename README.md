A Home Assistant card for ThermoPI furnace status. Each row can show a connection, a yes or no, or a live sensor value with an icon.

![Version](https://img.shields.io/github/v/release/SirGoodenough/Furnace-Status-Card) [![Community Forum](https://img.shields.io/badge/community-forum-orange.svg?style=for-the-badge)](https://community.home-assistant.io/t/raspi-python-mqtt-sensor-array-for-home-assistant/982594) [![GitHub Repo](https://img.shields.io/badge/GitHub-Repository-gold)](https://github.com/SirGoodenough/Furnace-Status-Card/)

[![GitHub issues](https://img.shields.io/github/issues-raw/SirGoodenough/Furnace-Status-Card?style=for-the-badge)](https://github.com/SirGoodenough/Furnace-Status-Card/issues?q=is%3Aopen+is%3Aissue) [![GitHub closed issues](https://img.shields.io/github/issues-closed-raw/SirGoodenough/Furnace-Status-Card?style=for-the-badge)](https://github.com/SirGoodenough/Furnace-Status-Card/issues?q=is%3Aissue+is%3Aclosed) [![GitHub contributors](https://img.shields.io/github/contributors/SirGoodenough/Furnace-Status-Card?style=for-the-badge)](https://github.com/SirGoodenough/Furnace-Status-Card/graphs/contributors)

# Furnace Status Card

![Sample output](image.png)

The card type is `custom:heat-connect-card`.

Developed by SirGoodenough and Grok.

Licensed under [Creative Commons Attribution-NonCommercial 4.0 International](https://creativecommons.org/licenses/by-nc/4.0/).

This card is tied to [ThermoPI-Furnace](https://github.com/SirGoodenough/ThermoPI-Furnace). The status sensors it shows were added in the release [Anpiel, v2026.12.13](https://github.com/SirGoodenough/ThermoPI-Furnace/releases/tag/v2026.12.13): `Pellet_Feed`, `Wood`, `Wood_Fan`, `Oil`, and `Fan_Speed`. The card also uses the oil and wood enable sensors from that project.

The example below matches SirGoodenough's Home Assistant instance: the labels, the three rows, and the color meanings. The entity ids are not universal. Edit `entity`, and change `name` if you want different labels, before the card will match another system.

<!-- ha-marketplace:exclude-start -->
## Install

Home Assistant 2026.11 or newer. This is a dashboard card, so the Marketplace category is `plugin`.

When this repository is in the Marketplace catalog, this My Link opens it directly:

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=SirGoodenough&repository=Furnace-Status-Card&category=plugin)

Until then, add it as a custom repository. Open the custom repositories page:

[![Open your Home Assistant instance and show the custom repositories you added to the Marketplace.](https://my.home-assistant.io/badges/marketplace_repositories.svg)](https://my.home-assistant.io/redirect/marketplace_repositories/)

Then, in **Settings** > **Marketplace**, select **Add from link** and enter:

`https://github.com/SirGoodenough/Furnace-Status-Card`

Select **Add**, install the card, and reload the browser. Search the Marketplace for `Furnace-Status-Card` if it does not open on its own.

The Marketplace copies `heat-connect-card.js` to `www/community/Furnace-Status-Card/` and registers it as a dashboard resource.
<!-- ha-marketplace:exclude-end -->

## Card

```yaml
type: custom:heat-connect-card
title: Heating Enable
connected_when: "on"
entities:
  - entity: binary_sensor.thermopi_furnace_oil_heat_disable
    name: Oil E
    row: 1
  - entity: binary_sensor.thermopi_furnace_pellet_stove_disable_2
    name: Wood E
    row: 1
  - entity: binary_sensor.thermopi_furnace_pellet_feed
    name: Pellet Feed
    style: yesno
    row: 1
  - entity: binary_sensor.thermopi_furnace_oil
    name: Oil T
    style: yesno
    row: 2
  - entity: binary_sensor.thermopi_furnace_wood
    name: Wood T
    style: yesno
    row: 2
  - entity: input_number.heat_on_offset
    name: "on"
    style: number
    row: 2
  - entity: input_number.heat_off_offset
    name: "off"
    style: number
    row: 2
  - entity: binary_sensor.thermopi_furnace_wood_fan
    name: Wood Fan
    style: yesno
    row: 3
  - entity: sensor.thermopi_furnace_fan_speed
    name: Fan Speed
    style: value
    icon: mdi:fan
    row: 3
```

Click a row to open the more-info dialog for that entity.

When `name` is omitted, the card uses the entity name from Home Assistant.

## Options

| Option | Values | What it does |
| --- | --- | --- |
| `title` | text | Card header. Omit it for no header. |
| `connected_when` | `on` or `off` | Which state counts as connected. Default is `on`. |
| `entities` | list | One entry per lamp. Required. |

Each entity entry:

| Option | Values | What it does |
| --- | --- | --- |
| `entity` | entity id | Required. |
| `name` | text | Label. Omit it to use the Home Assistant name. Quote `on` and `off`. |
| `row` | number | Items with the same number sit on one line. Default is `1`. |
| `style` | `connect`, `yesno`, `value`, `number` | How the state is drawn. Default is `connect`. |
| `icon` | MDI icon | Replaces the colored dot. Example: `mdi:fan`. |

## Colors

`connect` is red when connected, green when disconnected, and lime when the state is anything else, including unknown and unavailable.

`yesno` is green for `on` or `yes`, red for `off` or `no`, and yellow for any other state.

`value` prints the sensor state next to the label, such as `high` or `low`. Set `icon` when you do not want a colored dot.

`number` prints the value in a 4-character slot, wide enough for `10.0`. It has no colored dot and no icon. The word in `name` sits in front of the number, such as `on` or `off`.

## Files

`hacs.json` is the repository manifest the Marketplace reads. The card file is `dist/heat-connect-card.js`.

## 🧀 If you want to support me

Buy me a Coffee: https://www.buymeacoffee.com/SirGoodenough

PayPal one-off donation link: https://www.paypal.me/SirGoodenough

#WhatAreWeFixingToday  #SirGoodEnough

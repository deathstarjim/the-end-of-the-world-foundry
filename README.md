# Foundry Virtual Tabletop — The End of the World System

This package for [Foundry Virtual Tabletop](https://foundryvtt.com/) lets you play the role-playing game [The End of the World](https://www.fantasyflightgames.com/en/news/2016/8/19/its-the-end-of-the-world/), originally published by Fantasy Flight Games (the English version of the game is no longer in print).

**This package is fan-made and is not affiliated with Fantasy Flight Games.**

## Based On

This system is based on the original Foundry VTT implementation by Olivier Grech, available at:
[https://gitlab.com/olivier-grech/the-end-of-the-world](https://gitlab.com/olivier-grech/the-end-of-the-world)

All credit for the original system design and implementation goes to Olivier Grech. This fork updates the system to be compatible with **Foundry VTT v13+**.

## Changes from the Original

- Updated to Foundry VTT v13 compatibility (ApplicationV2 / HandlebarsApplicationMixin, updated APIs throughout)
- Roll dialog pre-populates positive and negative dice counts based on the clicked characteristic, equipped weapons, active features, and traumas
- Added NPC/Threat actor type with its own character sheet (characteristics, stress gauges, abilities, equipment, GM notes)
- Portrait image is clickable to open a file picker, and syncs to the prototype token automatically
- All item and actor fields auto-save on change
- CSS readability fixes for light-background dialogs and sheets
- Language keys added for all actor and item types

## Features

- Character sheet with Physical, Mental, and Social categories
- Automated roll system — click any characteristic to open a pre-populated roll dialog
- White (positive) and black (negative) d6 dice pools with automatic cancellation
- Stress gauges and trauma tracking per category
- Equipment, feature, and trauma item sheets
- NPC sheet for threats and enemies

## Reporting Issues

If you encounter a bug or something doesn't work as expected, please open an issue on GitHub:
[https://github.com/deathstarjim/the-end-of-the-world-foundry/issues](https://github.com/deathstarjim/the-end-of-the-world-foundry/issues)

Please include your Foundry VTT version and a brief description of what went wrong.

## Screenshots

![Screenshot](screenshots/screenshot.jpg)

const { HandlebarsApplicationMixin } = foundry.applications.api;

export class TheEndOfTheWorldItemSheet extends HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2
) {
  static DEFAULT_OPTIONS = {
    classes: ["the-end-of-the-world", "sheet", "item"],
    // submitOnChange is intentionally omitted — AppV2's form pipeline
    // discards field values for embedded documents. We handle saves directly.
  };

  static PARTS = {
    equipment: {
      template:
        "systems/the-end-of-the-world/templates/the-end-of-the-world-equipment-sheet.html",
    },
    feature: {
      template:
        "systems/the-end-of-the-world/templates/the-end-of-the-world-feature-sheet.html",
    },
    trauma: {
      template:
        "systems/the-end-of-the-world/templates/the-end-of-the-world-trauma-sheet.html",
    },
  };

  /** @override */
  get title()
  {
    return this.item.name;
  }

  /** @override */
  _configureRenderOptions(options)
  {
    super._configureRenderOptions(options);
    options.parts = [this.item.type];
  }

  /** @override */
  async _prepareContext(options)
  {
    const context = await super._prepareContext(options);
    const itemData = this.item.toObject(false);
    context.item = itemData;
    context.system = itemData.system;
    return context;
  }

  /** @override */
  _onRender(context, options)
  {
    super._onRender(context, options);
    if (!this.isEditable) return;

    const form = this.element.querySelector("form");
    if (!form) return;

    // Auto-save on any field change by reading the form directly.
    // AppV2's built-in submitOnChange pipeline strips embedded document
    // fields, so we bypass it and call item.update() ourselves.
    form.addEventListener("change", () => this._saveForm(form));

    // Save button for explicit saves
    const saveBtn = this.element.querySelector(".teotw-save-btn");
    if (saveBtn)
    {
      saveBtn.addEventListener("click", () => this._saveForm(form));
    }
  }

  async _saveForm(form)
  {
    const fd = new FormDataExtended(form);
    const expanded = foundry.utils.expandObject(fd.object);
    const updateData = {};
    if (expanded.name !== undefined) updateData.name = expanded.name;
    if (expanded.system !== undefined) updateData.system = expanded.system;
    if (Object.keys(updateData).length > 0)
    {
      await this.item.update(updateData);
    }
  }
}

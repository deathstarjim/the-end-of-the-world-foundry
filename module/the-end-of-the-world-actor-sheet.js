const { HandlebarsApplicationMixin } = foundry.applications.api;

export class TheEndOfTheWorldActorSheet extends HandlebarsApplicationMixin(
  foundry.applications.sheets.ActorSheetV2
) {
  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["the-end-of-the-world", "sheet", "actor"],
    position: { width: 600, height: 800 },
  };

  static PARTS = {
    character: {
      template:
        "systems/the-end-of-the-world/templates/the-end-of-the-world-character-sheet.html",
      scrollable: [""],
    },
    npc: {
      template:
        "systems/the-end-of-the-world/templates/the-end-of-the-world-npc-sheet.html",
      scrollable: [""],
    },
  };

  /** @override */
  _configureRenderOptions(options)
  {
    super._configureRenderOptions(options);
    options.parts = [this.actor.type];
  }

  /** @override */
  async _prepareContext(options)
  {
    const context = await super._prepareContext(options);
    const actorData = this.actor.toObject(false);
    context.system = actorData.system;
    context.actor = actorData;

    if (this.actor.type === "character")
    {
      this._prepareCharacterItems(context);
    }
    if (this.actor.type === "npc")
    {
      this._prepareNpcItems(context);
    }

    return context;
  }

  /** @override */
  _onRender(context, options)
  {
    if (!this.isEditable) return;

    // AppV2's submitOnChange pipeline drops field values for actor documents
    // the same way it does for items. Read the form directly and call
    // actor.update() ourselves on any field change.
    const form = this.element.querySelector("form");
    if (form)
    {
      form.addEventListener("change", (ev) =>
      {
        // Skip buttons and elements handled by dedicated listeners below
        if (ev.target.closest(".item-create, .item-edit, .item-delete, .roll-characteristic")) return;
        const fd = new FormDataExtended(form);
        const expanded = foundry.utils.expandObject(fd.object);
        const updateData = {};
        if (expanded.name !== undefined) updateData.name = expanded.name;
        if (expanded.system !== undefined) updateData.system = expanded.system;
        if (Object.keys(updateData).length > 0) this.actor.update(updateData);
      });
    }
    // Portrait image — click to open file picker
    const portrait = this.element.querySelector(".actor-portrait");
    if (portrait)
    {
      portrait.addEventListener("click", () =>
      {
        const fp = new FilePicker({
          type: "image",
          current: this.actor.img,
          callback: (path) => this.actor.update({
            img: path,
            "prototypeToken.texture.src": path,
          }),
        });
        fp.browse();
      });
    }

    // Add item
    this.element.querySelectorAll(".item-create").forEach((el) =>
      el.addEventListener("click", this._onItemCreate.bind(this))
    );

    // Edit item
    this.element.querySelectorAll(".item-edit").forEach((el) =>
      el.addEventListener("click", (ev) =>
      {
        const cell = ev.currentTarget.closest(".cell");
        const item = this.actor.items.get(cell.dataset.itemId);
        item.sheet.render(true);
      })
    );

    // Delete item
    this.element.querySelectorAll(".item-delete").forEach((el) =>
      el.addEventListener("click", (ev) =>
      {
        const cell = ev.currentTarget.closest(".cell");
        const item = this.actor.items.get(cell.dataset.itemId);
        item.delete();
      })
    );

    // Roll characteristic
    this.element.querySelectorAll(".roll-characteristic").forEach((el) =>
      el.addEventListener("click", (event) =>
      {
        const characteristic_key = event.currentTarget.dataset.characteristic;
        let categorie_key = "";

        if (characteristic_key === "dexterity" || characteristic_key === "vitality")
        {
          categorie_key = "physical";
        } else if (characteristic_key === "logic" || characteristic_key === "willpower")
        {
          categorie_key = "mental";
        } else if (characteristic_key === "charisma" || characteristic_key === "empathy")
        {
          categorie_key = "social";
        }

        const characteristic =
          this.actor.system.categories[categorie_key].characteristics[characteristic_key];
        this._openActionRollPopup(characteristic, categorie_key);
      })
    );

    // Stress gauge clicks
    for (const categorie of Object.keys(this.actor.system.categories))
    {
      const el = this.element.querySelector(`#${categorie}-stress-gauge-click-target`);
      if (el)
      {
        el.addEventListener("click", () => this._increaseStress(categorie));
        el.addEventListener("contextmenu", (ev) =>
        {
          ev.preventDefault();
          this._decreaseStress(categorie);
        });
      }
    }
  }

  _increaseStress(categorie)
  {
    const updatedValue = Math.min(
      this.actor.system.categories[categorie].stress + 1,
      9
    );
    this.actor.update({ system: { categories: { [categorie]: { stress: updatedValue } } } });
  }

  _decreaseStress(categorie)
  {
    const updatedValue = Math.max(
      this.actor.system.categories[categorie].stress - 1,
      0
    );
    this.actor.update({ system: { categories: { [categorie]: { stress: updatedValue } } } });
  }

  _onItemCreate(event)
  {
    event.preventDefault();
    const header = event.currentTarget;
    const type = header.dataset.type;
    const categorie = header.dataset.categorie;
    const name = `New ${type.capitalize()}`;
    const itemData = {
      name: name,
      type: type,
      system: {},
    };

    if (categorie)
    {
      itemData.system.categorie = categorie;
    }

    return this.actor
      .createEmbeddedDocuments("Item", [itemData])
      .then((items) => items[0].sheet.render(true));
  }

  _prepareCharacterItems(context)
  {
    const actorData = context.actor;
    const equipments = [];
    const features = [];
    const traumas = [];

    for (const i of this.actor.items)
    {
      const itemData = i.toObject(false);
      itemData.img = itemData.img || "icons/svg/mystery-man.svg";

      if (itemData.type === "equipment")
      {
        equipments.push(itemData);
      } else if (itemData.type === "feature")
      {
        features.push(itemData);
      } else if (itemData.type === "trauma")
      {
        traumas.push(itemData);
      }
    }

    actorData.equipments = equipments;
    actorData.features = features;
    actorData.traumas = traumas;
  }

  _prepareNpcItems(context)
  {
    const actorData = context.actor;
    const features = [];
    const equipments = [];

    for (const i of this.actor.items)
    {
      const itemData = i.toObject(false);
      if (itemData.type === "feature") features.push(itemData);
      else if (itemData.type === "equipment") equipments.push(itemData);
    }

    actorData.features = features;
    actorData.equipments = equipments;
  }

  async theEndOfTheWorldRoll(
    positive_dice_count,
    negative_dice_count,
    actor_name,
    characteristic_label
  )
  {
    let positive_roll = new Roll(`${positive_dice_count}d6[white]`, {});
    let negative_roll = new Roll(`${negative_dice_count}d6[black]`, {});

    await positive_roll.evaluate();
    await negative_roll.evaluate();

    let positive_result_list = positive_roll.dice[0].results.map((x) =>
    {
      return { result: x.result, valid: true };
    });
    let negative_result_list = negative_roll.dice[0].results.map((x) =>
    {
      return { result: x.result, valid: true };
    });

    for (let positive_result of positive_result_list)
    {
      for (let negative_result of negative_result_list)
      {
        if (
          negative_result.valid &&
          positive_result.result == negative_result.result
        )
        {
          positive_result.valid = false;
          negative_result.valid = false;
          break;
        }
      }
    }

    let positive_result_valid = [];
    let positive_result_cancelled = [];
    let negative_result_valid = [];
    let negative_result_cancelled = [];

    for (let positive_result of positive_result_list)
    {
      if (positive_result.valid)
      {
        positive_result_valid.push(positive_result.result);
      } else
      {
        positive_result_cancelled.push(positive_result.result);
      }
    }

    for (let negative_result of negative_result_list)
    {
      if (negative_result.valid)
      {
        negative_result_valid.push(negative_result.result);
      } else
      {
        negative_result_cancelled.push(negative_result.result);
      }
    }

    positive_result_valid.sort();
    positive_result_cancelled.sort();
    negative_result_valid.sort();
    negative_result_cancelled.sort();

    this._showRollMessage(
      positive_result_valid,
      positive_result_cancelled,
      negative_result_valid,
      negative_result_cancelled,
      positive_roll,
      negative_roll,
      actor_name,
      characteristic_label
    );
  }

  // Find the checkbox/radio checked with the given name
  findChecked(html, name)
  {
    const elements = html[0]
      ? html[0].querySelectorAll(`[name="${name}"]`)
      : html.querySelectorAll(`[name="${name}"]`);
    for (const element of elements)
    {
      if (element.checked)
      {
        return element.value;
      }
    }
  }

  async _openActionRollPopup(characteristic, categorieKey)
  {
    // --- Pre-calculate dice pool ---
    const charValue = characteristic.value;

    // Features belonging to this category
    const categoryFeatures = this.actor.items.filter(
      (i) => i.type === "feature" && i.system.categorie === categorieKey
    );
    const positiveFeatureBonus = categoryFeatures.filter((f) => f.system.type === "positive").length;
    const negativeFeatureBonus = categoryFeatures.filter((f) => f.system.type === "negative").length;

    // Weapon dice only apply to physical rolls
    let weaponDiceBonus = 0;
    if (categorieKey === "physical")
    {
      weaponDiceBonus = this.actor.items
        .filter((i) => i.type === "equipment" && i.system.type === "weapon")
        .reduce((sum, w) => sum + (w.system.dice || 0), 0);
    }

    // Each non-noTrauma trauma in this category adds 1 black die
    const traumaPenalty = this.actor.items.filter(
      (i) =>
        i.type === "trauma" &&
        i.system.categorie === categorieKey &&
        i.system.type !== "noTrauma"
    ).length;

    const defaultPositive = Math.min(Math.max(charValue + positiveFeatureBonus + weaponDiceBonus, 1), 8);
    const defaultNegative = Math.min(Math.max(negativeFeatureBonus + traumaPenalty, 1), 8);

    // Build human-readable breakdowns for the popup hint
    const posParts = [`${game.i18n.localize(characteristic.label)}: ${charValue}`];
    if (positiveFeatureBonus > 0) posParts.push(`Features: +${positiveFeatureBonus}`);
    if (weaponDiceBonus > 0) posParts.push(`Weapon: +${weaponDiceBonus}`);

    const negParts = [];
    if (negativeFeatureBonus > 0) negParts.push(`Neg. Features: +${negativeFeatureBonus}`);
    if (traumaPenalty > 0) negParts.push(`Traumas: +${traumaPenalty}`);

    let content = await renderTemplate(
      "systems/the-end-of-the-world/templates/the-end-of-the-world-roll-popup.html",
      {
        ...this.actor.toObject(false),
        defaultPositive,
        defaultNegative,
        positiveBreakdown: posParts.join(" + "),
        negativeBreakdown: negParts.length ? negParts.join(" + ") : "0 — add GM difficulty",
      }
    );
    new Dialog({
      title: game.i18n.localize(characteristic.label),
      content: content,
      buttons: {
        yes: {
          icon: "<i class='fas fa-check'></i>",
          label: "Roll",
          callback: (html) =>
          {
            let positive_dice_count = this.findChecked(html, "roll-positive");
            let negative_dice_count = this.findChecked(html, "roll-negative");
            let actor_name = this.actor.name;
            this.theEndOfTheWorldRoll(
              positive_dice_count,
              negative_dice_count,
              actor_name,
              characteristic.label
            );
          },
        },
        no: {
          icon: "<i class='fas fa-times'></i>",
          label: game.i18n.localize("Close"),
        },
      },
    }).render(true);
  }

  async _showRollMessage(
    positive_result_valid,
    positive_result_cancelled,
    negative_result_valid,
    negative_result_cancelled,
    positive_roll,
    negative_roll,
    actor_name,
    characteristic_label
  )
  {
    const speaker = ChatMessage.implementation.getSpeaker({ actor: this.actor });

    const result = await renderTemplate(
      "systems/the-end-of-the-world/templates/the-end-of-the-world-roll-result.html",
      {
        actor_name: actor_name,
        positive_result_valid: positive_result_valid,
        positive_result_cancelled: positive_result_cancelled,
        negative_result_valid: negative_result_valid,
        negative_result_cancelled: negative_result_cancelled,
        characteristic_label: characteristic_label,
      }
    );

    const messageData = {
      speaker: speaker,
      content: result,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      rolls: [positive_roll, negative_roll],
    };

    ChatMessage.create(messageData);
  }
}

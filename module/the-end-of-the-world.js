import { TheEndOfTheWorldActorSheet } from "./the-end-of-the-world-actor-sheet.js";
import { TheEndOfTheWorldActor } from "./the-end-of-the-world-actor.js";

import { TheEndOfTheWorldItemSheet } from "./the-end-of-the-world-item-sheet.js";

Hooks.once("init", async function ()
{
  console.log(`Initializing The End of the World system`);

  CONFIG.Actor.documentClass = TheEndOfTheWorldActor;

  DocumentSheetConfig.registerSheet(Actor, "the-end-of-the-world", TheEndOfTheWorldActorSheet, {
    types: ["character", "npc"],
    makeDefault: true,
    label: "The End of the World",
  });

  DocumentSheetConfig.registerSheet(Item, "the-end-of-the-world", TheEndOfTheWorldItemSheet, {
    types: ["equipment", "feature", "trauma"],
    makeDefault: true,
    label: "The End of the World",
  });

  // Preload templates used by renderTemplate() (roll popup & result)
  // Sheet templates registered via PARTS are loaded automatically by ApplicationV2
  const templatePaths = [
    "systems/the-end-of-the-world/templates/the-end-of-the-world-roll-popup.html",
    "systems/the-end-of-the-world/templates/the-end-of-the-world-roll-result.html",
  ];
  loadTemplates(templatePaths);
});

Handlebars.registerHelper("signedNumber", function (number)
{
  if (number > 0)
  {
    return "+" + number;
  } else if (number < 0)
  {
    return number;
  }
  return number;
});

Handlebars.registerHelper("positiveNegativeDiceCount", function (diceCount)
{
  if (diceCount >= 0)
  {
    return diceCount + " Positive Dice";
  }
  return -diceCount + " Negative Dice";
});

Handlebars.registerHelper("ifEquals", function (arg1, arg2, options)
{
  return arg1 == arg2 ? options.fn(this) : options.inverse(this);
});

Handlebars.registerHelper(
  "emptyStressTick",
  function (categorie, lowValue, highValue, block)
  {
    let stressLevel = categorie["stress"];
    let result = "";
    for (let i = lowValue; i <= highValue; i++)
    {
      if (stressLevel < i)
      {
        result += block.fn(i);
      }
    }
    return result;
  }
);

Handlebars.registerHelper(
  "filledStressTick",
  function (categorie, lowValue, highValue, block)
  {
    let stressLevel = categorie["stress"];
    let result = "";
    for (let i = lowValue; i <= highValue; i++)
    {
      if (stressLevel >= i)
      {
        result += block.fn(i);
      }
    }
    return result;
  }
);

Handlebars.registerHelper(
  "diceCount",
  function (categorie, lowValue, highValue, block)
  {
    let stressLevel = categorie["stress"];
    let result = "";
    for (let i = lowValue; i <= highValue; i++)
    {
      if (stressLevel >= i)
      {
        result += block.fn(i);
      }
    }
    return result;
  }
);

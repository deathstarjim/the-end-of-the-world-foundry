export class TheEndOfTheWorldActor extends Actor
{
  /** @override */
  async _preCreate(data, options, userId)
  {
    await super._preCreate(data, options, userId);

    // Only seed default traumas for a brand-new character with no items yet
    if (this.type !== "character" || this.items.size > 0) return;

    const makeTrauma = (categorie) => ({
      name: "New Trauma",
      type: "trauma",
      system: { categorie, type: "noTrauma" },
    });

    const seedItems = [
      makeTrauma("physical"),
      makeTrauma("physical"),
      makeTrauma("physical"),
      makeTrauma("mental"),
      makeTrauma("mental"),
      makeTrauma("mental"),
      makeTrauma("social"),
      makeTrauma("social"),
      makeTrauma("social"),
    ];

    this.updateSource({ items: seedItems });
  }
}

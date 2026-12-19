import { isStorybook, stationery } from "./stationery";
import { watercolours } from "./templates";

/** The gallery and request validation use the same set of illustrated designs. */
export const personalisableDesigns = [
  ...stationery.filter((item) => isStorybook(item.id)),
  ...stationery.filter((item) => !isStorybook(item.id)),
  ...watercolours,
].map(({ id, name }) => ({ id, name }));

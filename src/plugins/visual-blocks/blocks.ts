import { bars } from "./bars";
import { cards } from "./cards";
import { compare } from "./compare";
import type { Block } from "./define";
import { funnel } from "./funnel";
import { split } from "./split";
import { stats } from "./stats";
import { steps } from "./steps";
import { takeaways } from "./takeaways";
import { trend } from "./trend";

/** Every block, by the name used in posts and as its file name in config/default/blocks. */
export const blocks: Record<string, Block> = {
	bars,
	cards,
	compare,
	funnel,
	split,
	stats,
	steps,
	takeaways,
	trend,
};

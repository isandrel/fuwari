import { bars } from "./bars";
import { cards } from "./cards";
import { claim } from "./claim";
import { compare } from "./compare";
import type { Block } from "./define";
import { funnel } from "./funnel";
import { read } from "./read";
import { references } from "./references";
import { split } from "./split";
import { stats } from "./stats";
import { steps } from "./steps";
import { table } from "./table";
import { takeaways } from "./takeaways";
import { trend } from "./trend";

/** Every block, by the name used in posts and as its file name in config/default. */
export const blocks: Record<string, Block> = {
	bars,
	cards,
	claim,
	compare,
	funnel,
	read,
	references,
	split,
	stats,
	steps,
	table,
	takeaways,
	trend,
};

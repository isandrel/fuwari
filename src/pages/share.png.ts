import { design } from "@utils/design-utils";
import { siteCard } from "@utils/share-utils";
import type { APIRoute } from "astro";
import { drawSharePicture } from "@/plugins/share-picture";

export const GET: APIRoute = async () =>
	new Response(
		new Uint8Array(await drawSharePicture(siteCard(), design.tones)),
		{ headers: { "Content-Type": "image/png" } },
	);

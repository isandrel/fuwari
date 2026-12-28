import { inflateSync } from "node:zlib";

const HEADER = 44;
const ENTRY = 20;

/** The TrueType font inside a WOFF 1.0 file, which sharp cannot read. https://www.w3.org/TR/WOFF/ */
export function woffToTtf(woff: Buffer): Buffer {
	if (woff.toString("latin1", 0, 4) !== "wOFF")
		throw new Error("Not a WOFF 1.0 file");
	const count = woff.readUInt16BE(12);
	const start = 12 + 16 * count;
	const head = Buffer.alloc(start);
	woff.copy(head, 0, 4, 8);
	const power = Math.floor(Math.log2(count));
	head.writeUInt16BE(count, 4);
	head.writeUInt16BE(16 * 2 ** power, 6);
	head.writeUInt16BE(power, 8);
	head.writeUInt16BE(16 * (count - 2 ** power), 10);

	const parts = [head];
	let offset = start;
	for (let index = 0; index < count; index++) {
		const entry = HEADER + ENTRY * index;
		const from = woff.readUInt32BE(entry + 4);
		const stored = woff.readUInt32BE(entry + 8);
		const length = woff.readUInt32BE(entry + 12);
		const packed = woff.subarray(from, from + stored);
		const table = stored < length ? inflateSync(packed) : packed;
		const place = 12 + 16 * index;
		woff.copy(head, place, entry, entry + 4);
		woff.copy(head, place + 4, entry + 16, entry + 20);
		head.writeUInt32BE(offset, place + 8);
		head.writeUInt32BE(length, place + 12);
		// Every table starts at a multiple of four bytes.
		const padding = (4 - (length % 4)) % 4;
		parts.push(table, Buffer.alloc(padding));
		offset += length + padding;
	}
	return Buffer.concat(parts);
}

import { inflateSync } from "node:zlib";

const HEADER = 44;
const ENTRY = 20;

/** The TrueType font inside a WOFF 1.0 file, which sharp cannot read. https://www.w3.org/TR/WOFF/ */
export function woffToTtf(woff: Uint8Array): Uint8Array {
	const read = new DataView(woff.buffer, woff.byteOffset, woff.byteLength);
	if (read.getUint32(0) !== 0x774f4646) throw new Error("Not a WOFF 1.0 file");
	const count = read.getUint16(12);
	const start = 12 + 16 * count;
	const ttf = new Uint8Array(read.getUint32(16));
	const write = new DataView(ttf.buffer);
	const power = Math.floor(Math.log2(count));
	write.setUint32(0, read.getUint32(4));
	write.setUint16(4, count);
	write.setUint16(6, 16 * 2 ** power);
	write.setUint16(8, power);
	write.setUint16(10, 16 * (count - 2 ** power));

	let offset = start;
	for (let index = 0; index < count; index++) {
		const entry = HEADER + ENTRY * index;
		const from = read.getUint32(entry + 4);
		const stored = read.getUint32(entry + 8);
		const length = read.getUint32(entry + 12);
		const packed = woff.slice(from, from + stored);
		ttf.set(stored < length ? inflateSync(packed) : packed, offset);
		const place = 12 + 16 * index;
		write.setUint32(place, read.getUint32(entry));
		write.setUint32(place + 4, read.getUint32(entry + 16));
		write.setUint32(place + 8, offset);
		write.setUint32(place + 12, length);
		// Every table starts at a multiple of four bytes.
		offset += Math.ceil(length / 4) * 4;
	}
	return ttf;
}

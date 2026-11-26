// 38. Multi-size PNG-in-ICO binary builder (valid Windows/browser ICO format)
export function buildIcoFromPngBuffers(images: Array<{ width: number; height: number; pngBytes: Uint8Array }>): Uint8Array {
  const headerSize = 6;
  const entrySize = 16;
  let offset = headerSize + entrySize * images.length;
  const totalBytes = offset + images.reduce((acc, img) => acc + img.pngBytes.length, 0);
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);

  // ICONDIR
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type 1 = ICO
  view.setUint16(4, images.length, true); // image count

  images.forEach((img, idx) => {
    const dirPos = headerSize + idx * entrySize;
    out[dirPos] = img.width >= 256 ? 0 : img.width;
    out[dirPos + 1] = img.height >= 256 ? 0 : img.height;
    out[dirPos + 2] = 0; // palette colors
    out[dirPos + 3] = 0; // reserved
    view.setUint16(dirPos + 4, 1, true); // color planes
    view.setUint16(dirPos + 6, 32, true); // bits per pixel
    view.setUint32(dirPos + 8, img.pngBytes.length, true); // size
    view.setUint32(dirPos + 12, offset, true); // offset
    out.set(img.pngBytes, offset);
    offset += img.pngBytes.length;
  });

  return out;
}

// 40. Pure DataView JPEG APP1 EXIF parser (no uploads, honest format scope)
export interface ExifSummary {
  supported: boolean;
  reason?: string;
  tags: Record<string, string>;
}

function readAscii(view: DataView, start: number, length: number): string {
  let s = '';
  for (let i = 0; i < length && start + i < view.byteLength; i++) {
    const c = view.getUint8(start + i);
    if (c === 0) break;
    if (c >= 32 && c <= 126) s += String.fromCharCode(c);
  }
  return s.trim();
}

const IFD_TAG_NAMES: Record<number, string> = {
  0x010f: 'Camera Make',
  0x0110: 'Camera Model',
  0x0112: 'Orientation',
  0x0131: 'Software',
  0x0132: 'Modify Date',
  0x829a: 'Exposure Time',
  0x829d: 'F-Number',
  0x8827: 'ISO Speed',
  0x9003: 'Date Taken (Original)',
  0x9004: 'Date Digitized',
  0x920a: 'Focal Length',
  0xa405: 'Focal Length (35mm)',
  0xa434: 'Lens Model',
};

function readRational(view: DataView, offset: number, little: boolean): number | null {
  if (offset + 8 > view.byteLength) return null;
  const num = view.getUint32(offset, little);
  const den = view.getUint32(offset + 4, little);
  if (den === 0) return null;
  return num / den;
}

function parseIfd(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  little: boolean,
  tags: Record<string, string>
): { exifIfdOffset?: number; gpsIfdOffset?: number } {
  const pos = tiffStart + ifdOffset;
  if (pos + 2 > view.byteLength) return {};
  const count = view.getUint16(pos, little);
  let exifIfdOffset: number | undefined;
  let gpsIfdOffset: number | undefined;

  for (let i = 0; i < count; i++) {
    const entry = pos + 2 + i * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, little);
    const type = view.getUint16(entry + 2, little);
    const numValues = view.getUint32(entry + 4, little);
    const valOrOffsetPos = entry + 8;

    if (tag === 0x8769) {
      exifIfdOffset = view.getUint32(valOrOffsetPos, little);
      continue;
    }
    if (tag === 0x8825) {
      gpsIfdOffset = view.getUint32(valOrOffsetPos, little);
      continue;
    }

    const label = IFD_TAG_NAMES[tag];
    if (!label) continue;

    if (type === 2) {
      // ASCII
      const dataPos = numValues <= 4 ? valOrOffsetPos : tiffStart + view.getUint32(valOrOffsetPos, little);
      const val = readAscii(view, dataPos, Math.min(numValues, 128));
      if (val) tags[label] = val;
    } else if (type === 3 && numValues === 1) {
      const val = view.getUint16(valOrOffsetPos, little);
      if (tag === 0x0112) {
        const orientations: Record<number, string> = {
          1: '1 (Normal)',
          3: '3 (Rotated 180°)',
          6: '6 (Rotated 90° CW)',
          8: '8 (Rotated 270° CW)',
        };
        tags[label] = orientations[val] || String(val);
      } else {
        tags[label] = String(val);
      }
    } else if (type === 5 && numValues === 1) {
      const r = readRational(view, tiffStart + view.getUint32(valOrOffsetPos, little), little);
      if (r !== null) {
        if (tag === 0x829a) {
          tags[label] = r < 1 ? `1/${Math.round(1 / r)} s` : `${r.toFixed(2)} s`;
        } else if (tag === 0x829d) {
          tags[label] = `f/${Number(r.toFixed(1))}`;
        } else if (tag === 0x920a) {
          tags[label] = `${Number(r.toFixed(1))} mm`;
        } else {
          tags[label] = String(Number(r.toFixed(4)));
        }
      }
    }
  }
  return { exifIfdOffset, gpsIfdOffset };
}

export function extractJpegExif(buffer: ArrayBuffer, mimeType: string): ExifSummary {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 12 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return {
      supported: false,
      reason: `EXIF APP1 parsing applies to JPEG files (${mimeType || 'this format'} does not carry standard JPEG EXIF segments, or none were detected). Basic file dimensions, size, and MIME metadata are still displayed.`,
      tags: {},
    };
  }

  const view = new DataView(buffer);
  let offset = 2;
  while (offset + 4 < view.byteLength) {
    if (view.getUint8(offset) !== 0xff) break;
    const marker = view.getUint8(offset + 1);
    if (marker === 0xda || marker === 0xd9) break; // SOS / EOI
    const segLen = view.getUint16(offset + 2, false);
    if (marker === 0xe1 && offset + 10 < view.byteLength) {
      const sig = readAscii(view, offset + 4, 6);
      if (sig === 'Exif') {
        const tiffStart = offset + 10;
        const endian = view.getUint16(tiffStart, false);
        const little = endian === 0x4949;
        if (!little && endian !== 0x4d4d) break;
        const ifd0Offset = view.getUint32(tiffStart + 4, little);
        const tags: Record<string, string> = {};
        const { exifIfdOffset, gpsIfdOffset } = parseIfd(view, tiffStart, ifd0Offset, little, tags);
        if (exifIfdOffset) parseIfd(view, tiffStart, exifIfdOffset, little, tags);
        if (gpsIfdOffset) tags['GPS EXIF Tag'] = 'Present in file header (location IFD detected)';
        return {
          supported: true,
          tags,
        };
      }
    }
    if (segLen < 2) break;
    offset += 2 + segLen;
  }

  return {
    supported: true,
    reason: 'Valid JPEG file, but no EXIF APP1 metadata block was found (it may already have been stripped).',
    tags: {},
  };
}

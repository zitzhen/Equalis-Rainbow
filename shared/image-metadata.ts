/**
 * Removes embedded metadata from uploaded images.
 *
 * A photo taken on a phone can carry GPS coordinates, the device model and the
 * time it was taken. People post here about discrimination, so leaking where and
 * when a photo was taken could put someone in danger. The browser re-encodes
 * images before upload, but the server strips them again because a client can be
 * bypassed.
 *
 * Each function returns the cleaned bytes, or the original bytes when the format
 * is not recognised, so an unknown format is never silently corrupted.
 */

const JPEG_SOI = 0xd8
const JPEG_SOS = 0xda
const JPEG_EOI = 0xd9

/** APP1 carries Exif and XMP, APP13 carries IPTC. Both can identify a person. */
const JPEG_METADATA_MARKERS = new Set([0xe1, 0xed])

export function stripImageMetadata(bytes: Uint8Array, contentType: string): Uint8Array {
  switch (contentType) {
    case 'image/jpeg':
      return stripJpeg(bytes)
    case 'image/png':
      return stripPng(bytes)
    case 'image/webp':
      return stripWebp(bytes)
    default:
      return bytes
  }
}

function stripJpeg(bytes: Uint8Array): Uint8Array {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== JPEG_SOI) {
    return bytes
  }

  const kept: Uint8Array[] = [bytes.subarray(0, 2)]
  let offset = 2

  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) {
      // Not a marker: the rest is entropy-coded data, keep it as it is.
      kept.push(bytes.subarray(offset))
      break
    }

    const marker = bytes[offset + 1]

    if (marker === undefined) {
      kept.push(bytes.subarray(offset))
      break
    }

    if (marker === JPEG_SOS) {
      // Start of scan: everything after this point is image data.
      kept.push(bytes.subarray(offset))
      break
    }

    if (marker === JPEG_EOI) {
      kept.push(bytes.subarray(offset, offset + 2))
      break
    }

    const length = (bytes[offset + 2] ?? 0) * 256 + (bytes[offset + 3] ?? 0)

    if (length < 2) {
      // Malformed segment: keep the remaining bytes rather than guessing.
      kept.push(bytes.subarray(offset))
      break
    }

    const end = offset + 2 + length

    if (!JPEG_METADATA_MARKERS.has(marker)) {
      kept.push(bytes.subarray(offset, Math.min(end, bytes.length)))
    }

    offset = end
  }

  return concat(kept)
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

/** Text and Exif chunks in a PNG can hold comments, software names and GPS data. */
const PNG_METADATA_CHUNKS = new Set(['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME'])

function stripPng(bytes: Uint8Array): Uint8Array {
  if (bytes.length < 8 || !PNG_SIGNATURE.every((value, index) => bytes[index] === value)) {
    return bytes
  }

  const kept: Uint8Array[] = [bytes.subarray(0, 8)]
  let offset = 8

  while (offset + 8 <= bytes.length) {
    const length = readUint32(bytes, offset)
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8))
    const end = offset + 12 + length

    if (end > bytes.length) {
      kept.push(bytes.subarray(offset))
      break
    }

    if (!PNG_METADATA_CHUNKS.has(type)) {
      kept.push(bytes.subarray(offset, end))
    }

    if (type === 'IEND') {
      break
    }

    offset = end
  }

  return concat(kept)
}

const WEBP_METADATA_CHUNKS = new Set(['EXIF', 'XMP '])

function stripWebp(bytes: Uint8Array): Uint8Array {
  if (
    bytes.length < 12
    || String.fromCharCode(...bytes.subarray(0, 4)) !== 'RIFF'
    || String.fromCharCode(...bytes.subarray(8, 12)) !== 'WEBP'
  ) {
    return bytes
  }

  const chunks: Uint8Array[] = []
  let offset = 12

  while (offset + 8 <= bytes.length) {
    const fourcc = String.fromCharCode(...bytes.subarray(offset, offset + 4))
    const size = readUint32(bytes, offset + 4, true)
    // Chunks are padded to an even number of bytes.
    const end = offset + 8 + size + (size % 2)

    if (end > bytes.length) {
      chunks.push(bytes.subarray(offset))
      break
    }

    if (!WEBP_METADATA_CHUNKS.has(fourcc)) {
      chunks.push(bytes.subarray(offset, end))
    }

    offset = end
  }

  const body = concat(chunks)
  const header = new Uint8Array(12)
  header.set(bytes.subarray(0, 4), 0)
  writeUint32(header, 4, body.length + 4, true)
  header.set(bytes.subarray(8, 12), 8)

  return concat([header, body])
}

function readUint32(bytes: Uint8Array, offset: number, littleEndian = false): number {
  const b0 = bytes[offset] ?? 0
  const b1 = bytes[offset + 1] ?? 0
  const b2 = bytes[offset + 2] ?? 0
  const b3 = bytes[offset + 3] ?? 0

  return littleEndian
    ? (b3 << 24 | b2 << 16 | b1 << 8 | b0) >>> 0
    : (b0 << 24 | b1 << 16 | b2 << 8 | b3) >>> 0
}

function writeUint32(bytes: Uint8Array, offset: number, value: number, littleEndian = false): void {
  if (littleEndian) {
    bytes[offset] = value & 0xff
    bytes[offset + 1] = (value >>> 8) & 0xff
    bytes[offset + 2] = (value >>> 16) & 0xff
    bytes[offset + 3] = (value >>> 24) & 0xff
    return
  }

  bytes[offset] = (value >>> 24) & 0xff
  bytes[offset + 1] = (value >>> 16) & 0xff
  bytes[offset + 2] = (value >>> 8) & 0xff
  bytes[offset + 3] = value & 0xff
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0)
  const output = new Uint8Array(total)
  let offset = 0

  for (const part of parts) {
    output.set(part, offset)
    offset += part.length
  }

  return output
}

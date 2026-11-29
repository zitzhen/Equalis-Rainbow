import { describe, expect, it } from 'vitest'
import { stripImageMetadata } from '../shared/image-metadata'

/**
 * These tests build the smallest possible files by hand, so they do not depend on
 * any fixture binary and they stay readable: each case states exactly which
 * metadata segment is present and which must survive.
 */

function bytes(...values: number[]): Uint8Array {
  return new Uint8Array(values)
}

function ascii(text: string): number[] {
  return [...text].map(char => char.charCodeAt(0))
}

function jpegWithApp1(): Uint8Array {
  const exifPayload = [...ascii('Exif\0\0'), ...ascii('GPS-AND-DEVICE')]
  const app1Length = exifPayload.length + 2

  return bytes(
    0xff, 0xd8,
    // APP0 (JFIF): must survive
    0xff, 0xe0, 0x00, 0x04, 0x00, 0x00,
    // APP1 (Exif): must be removed
    0xff, 0xe1, (app1Length >> 8) & 0xff, app1Length & 0xff, ...exifPayload,
    // Start of scan and a little image data
    0xff, 0xda, 0x00, 0x02, 0x11, 0x22,
    0xff, 0xd9,
  )
}

function pngWithText(): Uint8Array {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

  const chunk = (type: string, data: number[]) => {
    const length = data.length
    return [
      (length >>> 24) & 0xff, (length >>> 16) & 0xff, (length >>> 8) & 0xff, length & 0xff,
      ...ascii(type),
      ...data,
      0x00, 0x00, 0x00, 0x00,
    ]
  }

  return bytes(
    ...signature,
    ...chunk('IHDR', new Array(13).fill(0)),
    ...chunk('tEXt', ascii('Author\0Someone')),
    ...chunk('IDAT', [0x01, 0x02]),
    ...chunk('IEND', []),
  )
}

function webpWithExif(): Uint8Array {
  const chunk = (fourcc: string, data: number[]) => {
    const size = data.length
    const padded = size % 2 === 0 ? data : [...data, 0]
    return [
      ...ascii(fourcc),
      size & 0xff, (size >>> 8) & 0xff, (size >>> 16) & 0xff, (size >>> 24) & 0xff,
      ...padded,
    ]
  }

  const vp8 = chunk('VP8 ', [0x01, 0x02, 0x03])
  const exif = chunk('EXIF', ascii('GPS'))
  const body = [...vp8, ...exif]
  const riffSize = body.length + 4

  return bytes(
    ...ascii('RIFF'),
    riffSize & 0xff, (riffSize >>> 8) & 0xff, (riffSize >>> 16) & 0xff, (riffSize >>> 24) & 0xff,
    ...ascii('WEBP'),
    ...body,
  )
}

describe('stripImageMetadata', () => {
  it('removes the Exif segment from a JPEG and keeps the rest', () => {
    const original = jpegWithApp1()
    const cleaned = stripImageMetadata(original, 'image/jpeg')

    expect(cleaned.length).toBeLessThan(original.length)
    expect(String.fromCharCode(...cleaned)).not.toContain('GPS-AND-DEVICE')
    // The JFIF header and the scan data must still be there.
    expect(cleaned[0]).toBe(0xff)
    expect(cleaned[1]).toBe(0xd8)
    expect(cleaned.at(-2)).toBe(0xff)
    expect(cleaned.at(-1)).toBe(0xd9)
  })

  it('leaves a JPEG without metadata untouched', () => {
    const plain = bytes(0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xda, 0x00, 0x02, 0xff, 0xd9)
    expect(Array.from(stripImageMetadata(plain, 'image/jpeg'))).toEqual(Array.from(plain))
  })

  it('removes text chunks from a PNG', () => {
    const cleaned = stripImageMetadata(pngWithText(), 'image/png')
    const text = String.fromCharCode(...cleaned)

    expect(text).not.toContain('Someone')
    expect(text).toContain('IHDR')
    expect(text).toContain('IDAT')
  })

  it('removes the Exif chunk from a WebP and fixes the RIFF size', () => {
    const cleaned = stripImageMetadata(webpWithExif(), 'image/webp')
    const text = String.fromCharCode(...cleaned)

    expect(text).not.toContain('EXIF')
    expect(text).toContain('VP8 ')

    const riffSize = cleaned[4]! | (cleaned[5]! << 8) | (cleaned[6]! << 16) | (cleaned[7]! << 24)
    expect(riffSize).toBe(cleaned.length - 8)
  })

  it('returns unknown formats unchanged', () => {
    const gif = bytes(...ascii('GIF89a'), 0x00, 0x01)
    expect(Array.from(stripImageMetadata(gif, 'image/gif'))).toEqual(Array.from(gif))
  })

  it('returns a truncated file unchanged instead of corrupting it', () => {
    const truncated = bytes(0xff, 0xd8, 0xff, 0xe1)
    expect(Array.from(stripImageMetadata(truncated, 'image/jpeg'))).toEqual(Array.from(truncated))
  })
})

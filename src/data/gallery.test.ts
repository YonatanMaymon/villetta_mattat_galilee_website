import { describe, expect, it } from 'vitest'
import { GALLERY_PHOTOS } from './gallery'
import { GALLERY_ALTS_EN, GALLERY_PHOTOS as GALLERY_PHOTOS_EN } from './en/gallery'

describe('gallery photo descriptions', () => {
  it('give every photo its own Hebrew description', () => {
    const alts = GALLERY_PHOTOS.map((photo) => photo.alt)
    for (const alt of alts) expect(alt.length).toBeGreaterThan(10)
    expect(new Set(alts).size).toBe(alts.length)
  })

  it('give every photo an English description, and no description for a photo that is gone', () => {
    const srcs = GALLERY_PHOTOS.map((photo) => photo.src)
    expect(Object.keys(GALLERY_ALTS_EN).sort()).toEqual([...srcs].sort())
    const alts = GALLERY_PHOTOS_EN.map((photo) => photo.alt)
    expect(new Set(alts).size).toBe(alts.length)
  })
})

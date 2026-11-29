import { describe, expect, it } from 'vitest'
import { ART_BACKGROUNDS, ART_PROPS } from '../src/art/kit'
import { ArtBackground, ArtProp } from '../src/schemas'

describe('Story art kit (DEPICTION_POLICY D4)', () => {
  it('schema enums and kit pieces match exactly', () => {
    expect([...ArtProp.options].sort()).toEqual([...ART_PROPS].sort())
    expect([...ArtBackground.options].sort()).toEqual([...ART_BACKGROUNDS].sort())
  })
  it('kit has no human-figure pieces', () => {
    const banned = /person|people|man|woman|boy|girl|child|soldier|rider|figure|narrator|face|head|hand/i
    for (const id of [...ART_PROPS, ...ART_BACKGROUNDS]) expect(banned.test(id), id).toBe(false)
  })
})

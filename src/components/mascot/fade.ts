import type { Material, Mesh, Object3D } from 'three'
import { props } from './mascotTheme'

interface FadeEntry {
  material: Material
  opacity: number
  transparent: boolean
}

/**
 * Fades a group of parts in and out by scale and opacity. The group must own
 * its materials (see OwnMaterials), so nothing outside it fades too.
 * Materials are only made transparent while partly faded, so at full weight
 * they draw exactly as before; at zero weight the group is hidden.
 */
export interface Fader {
  group: Object3D
  entries: FadeEntry[]
  minScale: number
  weight: number
}

/**
 * Collects the materials under `group` once. Materials in `skip` (the halo and
 * steam, whose opacity the animation sets every frame) are left alone.
 */
export function createFader(group: Object3D, minScale: number, skip: Set<Material>): Fader {
  const seen = new Set<Material>()
  const entries: FadeEntry[] = []
  group.traverse((obj) => {
    const material = (obj as Mesh).material
    if (!material) return
    for (const m of Array.isArray(material) ? material : [material]) {
      if (seen.has(m) || skip.has(m)) continue
      seen.add(m)
      entries.push({ material: m, opacity: m.opacity, transparent: m.transparent })
    }
  })
  // NaN: the first setFade always applies, whatever the group's initial visibility.
  return { group, entries, minScale, weight: NaN }
}

export function setFade(fader: Fader, weight: number) {
  if (weight === fader.weight) return
  fader.weight = weight
  const { group, entries, minScale } = fader
  group.visible = weight > props.hideBelow
  group.scale.setScalar(minScale + (1 - minScale) * weight)
  const partial = weight < 1
  for (const e of entries) {
    e.material.opacity = e.opacity * weight
    e.material.transparent = e.transparent || partial
  }
}

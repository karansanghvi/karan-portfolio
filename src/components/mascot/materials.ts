import { createContext, useContext } from 'react'
import { MeshStandardMaterial } from 'three'
import { flatColors, materialSpecs, type MaterialName } from './mascotTheme'

export type MascotMaterials = Record<MaterialName, MeshStandardMaterial>

/** Builds one shared MeshStandardMaterial per entry in `materialSpecs`. */
export function createMaterials(): MascotMaterials {
  const entries = Object.entries(materialSpecs).map(([name, spec]) => [
    name,
    new MeshStandardMaterial({ ...spec, flatShading: name === 'leaf' }),
  ])
  return Object.fromEntries(entries) as MascotMaterials
}

/** One material per keyboard key, so each key can flash on its own. */
export function createKeyMaterials(count: number): MeshStandardMaterial[] {
  return Array.from(
    { length: count },
    () =>
      new MeshStandardMaterial({
        color: flatColors.keyIdle,
        roughness: 0.5,
        metalness: 0.1,
        emissive: flatColors.teal,
        emissiveIntensity: 0,
      }),
  )
}

export function disposeMaterials(materials: MascotMaterials | MeshStandardMaterial[]) {
  Object.values(materials).forEach((m) => m.dispose())
}

export const MaterialsContext = createContext<MascotMaterials | null>(null)

export function useMaterials(): MascotMaterials {
  const materials = useContext(MaterialsContext)
  if (!materials) throw new Error('useMaterials must be used inside MascotScene')
  return materials
}

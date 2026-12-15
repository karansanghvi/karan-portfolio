import { createContext, useContext } from 'react'
import { MeshStandardMaterial } from 'three'
import { materialSpecs, type MaterialName } from './mascotTheme'

export type MascotMaterials = Record<MaterialName, MeshStandardMaterial>

/** Builds one shared MeshStandardMaterial per entry in `materialSpecs`. */
export function createMaterials(): MascotMaterials {
  const entries = Object.entries(materialSpecs).map(([name, spec]) => [
    name,
    new MeshStandardMaterial({ ...spec, flatShading: name === 'leaf' }),
  ])
  return Object.fromEntries(entries) as MascotMaterials
}

export function disposeMaterials(materials: MascotMaterials) {
  Object.values(materials).forEach((m) => m.dispose())
}

export const MaterialsContext = createContext<MascotMaterials | null>(null)

export function useMaterials(): MascotMaterials {
  const materials = useContext(MaterialsContext)
  if (!materials) throw new Error('useMaterials must be used inside MascotScene')
  return materials
}

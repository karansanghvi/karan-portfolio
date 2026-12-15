import { useEffect, useMemo, type ReactNode } from 'react'
import { MaterialsContext, createMaterials, disposeMaterials } from './materials'

/**
 * Gives its children their own copy of the shared materials, so they can be
 * faded (see fade.ts) without fading the same materials elsewhere.
 */
function OwnMaterials({ children }: { children: ReactNode }) {
  const materials = useMemo(() => createMaterials(), [])
  useEffect(() => () => disposeMaterials(materials), [materials])
  return <MaterialsContext.Provider value={materials}>{children}</MaterialsContext.Provider>
}

export default OwnMaterials

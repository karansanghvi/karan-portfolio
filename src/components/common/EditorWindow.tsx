import type { ReactNode } from 'react'
import type { HexColor } from '../../data/types'
import './EditorWindow.css'

interface EditorWindowProps {
  fileName: string
  /** Color of the file-type square in the header. */
  dot: HexColor
  /** Optional content pushed to the right end of the header bar. */
  right?: ReactNode
  className?: string
  children: ReactNode
}

/** Bordered panel with a 40px file header, used across sections. */
function EditorWindow({ fileName, dot, right, className, children }: EditorWindowProps) {
  return (
    <div className={className ? `editor-window ${className}` : 'editor-window'}>
      <div className="editor-window__header">
        <span className="editor-window__dot" style={{ background: dot }} aria-hidden="true" />
        {fileName}
        {right && <span className="editor-window__right">{right}</span>}
      </div>
      {children}
    </div>
  )
}

export default EditorWindow

import {
  siDocker,
  siFastapi,
  siFirebase,
  siGithub,
  siHuggingface,
  siKotlin,
  siMysql,
  siNodedotjs,
  siOnnx,
  siPostgresql,
  siPython,
  siReact,
  siScikitlearn,
  siSpotify,
  siTensorflow,
  siTypescript,
  type SimpleIcon,
} from 'simple-icons'
import type { ExtensionLogo } from '../../data/types'

/**
 * Logos for the Extensions panel. Imported one by one, so only these are
 * bundled (in the lazily loaded Extensions chunk).
 */
export const extensionLogos: Record<ExtensionLogo, SimpleIcon> = {
  python: siPython,
  react: siReact,
  typescript: siTypescript,
  nodedotjs: siNodedotjs,
  fastapi: siFastapi,
  scikitlearn: siScikitlearn,
  onnx: siOnnx,
  tensorflow: siTensorflow,
  huggingface: siHuggingface,
  postgresql: siPostgresql,
  firebase: siFirebase,
  mysql: siMysql,
  docker: siDocker,
  kotlin: siKotlin,
  github: siGithub,
  spotify: siSpotify,
}

import { withInstall, withInstallDirective } from '../../utils/with-install'
import Anchor from './src/anchor.vue'
import { vAnchor } from './src/directive'
import './src/anchor.scss'

export const ElxAnchor = withInstall(Anchor)
export default ElxAnchor

/** v-anchor 指令，带命名空间参数：v-anchor:doc="'overview'" */
export const ElxAnchorDirective = withInstallDirective(vAnchor, 'anchor')

export { useAnchor } from './src/use-anchor'
export { vAnchor } from './src/directive'
export {
  DEFAULT_ANCHOR_NAMESPACE,
  createAnchorRegistry,
  getAnchorRegistry,
  isAnchorUsable,
  removeAnchorRegistry,
} from './src/registry'
export { ANCHOR_ATTR } from './src/types'

export type {
  AnchorDirectiveOptions,
  AnchorDirectiveValue,
  AnchorLink,
  AnchorMaybeRef,
  AnchorMeta,
  AnchorRegistry,
  AnchorTarget,
  AnchorTargetInput,
  UseAnchorOptions,
  UseAnchorReturn,
} from './src/types'

export type ElxAnchorInstance = InstanceType<typeof Anchor>

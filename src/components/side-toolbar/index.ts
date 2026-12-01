import { withInstall } from '../../utils/with-install'
import SideToolbar from './src/side-toolbar.vue'
import './src/side-toolbar.scss'

export const ElxSideToolbar = withInstall(SideToolbar)
export default ElxSideToolbar

export type ElxSideToolbarInstance = InstanceType<typeof SideToolbar>
export type {
  SideToolbarHideTrigger,
  SideToolbarOffset,
  SideToolbarPosition,
  SideToolbarSide,
} from './src/types'

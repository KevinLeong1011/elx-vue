import { withInstall } from '../../utils/with-install'
import SplitPanel from './src/split-panel.vue'
import './src/split-panel.scss'

export const ElxSplitPanel = withInstall(SplitPanel)
export default ElxSplitPanel

export type ElxSplitPanelInstance = InstanceType<typeof SplitPanel>
export type { SplitPanelDirection, SplitPanelSide } from './src/types'

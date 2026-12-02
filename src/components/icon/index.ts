import { withInstall } from '../../utils/with-install'
import Icon from './src/icon.vue'
import './src/icon.scss'

export const ElxIcon = withInstall(Icon)
export default ElxIcon

export type ElxIconInstance = InstanceType<typeof Icon>

export { strokeIcons, fillIcons } from './src/icons'
export type { IconSource, StrokeIconName, FillIconName, ElxIconName } from './src/icons'

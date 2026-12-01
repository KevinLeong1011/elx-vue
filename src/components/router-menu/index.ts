import { withInstall } from '../../utils/with-install'
import RouterMenu from './src/router-menu.vue'
import './src/router-menu.scss'

export const ElxRouterMenu = withInstall(RouterMenu)
export default ElxRouterMenu

export type ElxRouterMenuInstance = InstanceType<typeof RouterMenu>
export type { RouterMenuIcons } from './src/types'

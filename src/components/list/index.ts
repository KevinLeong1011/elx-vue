import { withInstall } from '../../utils/with-install'
import List from './src/list.vue'
import './src/list.scss'

export const ElxList = withInstall(List)
export default ElxList

export type ElxListInstance = InstanceType<typeof List>
export type { ListOption, ListValue } from './src/types'

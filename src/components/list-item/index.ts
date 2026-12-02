import { withInstall } from '../../utils/with-install'
import ListItem from './src/list-item.vue'
import ListItemMeta from './src/list-item-meta.vue'
import './src/list-item.scss'

export const ElxListItem = withInstall(ListItem)
export const ElxListItemMeta = withInstall(ListItemMeta)
export default ElxListItem

export type ElxListItemInstance = InstanceType<typeof ListItem>
export type ElxListItemMetaInstance = InstanceType<typeof ListItemMeta>

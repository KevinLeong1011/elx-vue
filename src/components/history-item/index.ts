import { withInstall } from '../../utils/with-install'
import HistoryItem from './src/history-item.vue'
import './src/history-item.scss'

export const ElxHistoryItem = withInstall(HistoryItem)
export default ElxHistoryItem

export type ElxHistoryItemInstance = InstanceType<typeof HistoryItem>
export type {
  HistoryItemType,
  HistoryItemSize,
  HistoryItemPlacement,
  HistoryItemLine,
} from './src/types'

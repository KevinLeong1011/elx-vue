import { withInstall } from '../../utils/with-install'
import DivideGroup from './src/divide-group.vue'
import './src/divide-group.scss'

export const ElxDivideGroup = withInstall(DivideGroup)
export default ElxDivideGroup

export type ElxDivideGroupInstance = InstanceType<typeof DivideGroup>

export type {
  DivideGroupAlign,
  DivideGroupDirection,
  DivideGroupLine,
} from './src/types'

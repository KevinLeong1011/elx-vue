import { withInstall } from '../../utils/with-install'
import Pivot from './src/pivot.vue'
import './src/pivot.scss'

export const ElxPivot = withInstall(Pivot)
export default ElxPivot

export type ElxPivotInstance = InstanceType<typeof Pivot>
export type { PivotField, PivotNode, PivotRow } from './src/types'

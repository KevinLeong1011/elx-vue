import { withInstall } from '../../utils/with-install'
import WaterMask from './src/water-mask.vue'
import './src/water-mask.scss'

export const ElxWaterMask = withInstall(WaterMask)
export default ElxWaterMask

export type ElxWaterMaskInstance = InstanceType<typeof WaterMask>
export type { WaterMaskVariant } from './src/types'

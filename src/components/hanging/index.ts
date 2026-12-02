import { withInstall } from '../../utils/with-install'
import Hanging from './src/hanging.vue'
import './src/hanging.scss'

export const ElxHanging = withInstall(Hanging)
export default ElxHanging

export type ElxHangingInstance = InstanceType<typeof Hanging>

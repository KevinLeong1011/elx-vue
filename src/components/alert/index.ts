import { withInstall } from '../../utils/with-install'
import Alert from './src/alert.vue'
import './src/alert.scss'

export const ElxAlert = withInstall(Alert)
export default ElxAlert

export type ElxAlertInstance = InstanceType<typeof Alert>
export type { ElxAlertType, ElxAlertEffect } from './src/types'

import { withInstall } from '../../utils/with-install'
import ConfirmButton from './src/confirm-button.vue'
import './src/confirm-button.scss'

export const ElxConfirmButton = withInstall(ConfirmButton)
export default ElxConfirmButton

export type ElxConfirmButtonInstance = InstanceType<typeof ConfirmButton>

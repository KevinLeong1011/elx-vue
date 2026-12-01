import { withInstall } from '../../utils/with-install'
import FlagEnumSelect from './src/flag-enum-select.vue'
import './src/flag-enum-select.scss'

export const ElxFlagEnumSelect = withInstall(FlagEnumSelect)
export default ElxFlagEnumSelect

export type ElxFlagEnumSelectInstance = InstanceType<typeof FlagEnumSelect>
export type { FlagEnumOption } from './src/types'

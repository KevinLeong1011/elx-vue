import { withInstall } from '../../utils/with-install'
import RadioList from './src/radio-list.vue'
import './src/radio-list.scss'

export const ElxRadioList = withInstall(RadioList)
export default ElxRadioList

export type ElxRadioListInstance = InstanceType<typeof RadioList>
export type { RadioListOption, RadioListSortInfo, RadioListValue } from './src/types'

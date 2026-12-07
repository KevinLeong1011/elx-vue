import { withInstall } from '../../utils/with-install'
import CheckboxList from './src/checkbox-list.vue'
import './src/checkbox-list.scss'

export const ElxCheckboxList = withInstall(CheckboxList)
export default ElxCheckboxList

export type ElxCheckboxListInstance = InstanceType<typeof CheckboxList>
export type { CheckboxListItem as CheckboxListOption, CheckboxListSortInfo, CheckboxListValue } from './src/types'

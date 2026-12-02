import { withInstall } from '../../utils/with-install'
import Cascader from './src/cascader.vue'
import './src/cascader.scss'

export const ElxCascader = withInstall(Cascader)
export default ElxCascader

export type ElxCascaderInstance = InstanceType<typeof Cascader>
export type {
  CascaderOption,
  CascaderFieldNames,
  CascaderFilter,
  CascaderNodeValue,
  CascaderSelectedOptions,
} from './src/types'

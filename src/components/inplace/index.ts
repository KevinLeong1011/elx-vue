import { withInstall } from '../../utils/with-install'
import Inplace from './src/inplace.vue'
import './src/inplace.scss'

export const ElxInplace = withInstall(Inplace)
export default ElxInplace

export type ElxInplaceInstance = InstanceType<typeof Inplace>
export type {
  InplaceBeforeChange,
  InplaceEffect,
  InplaceTrigger,
  InplaceType,
} from './src/types'
import { withInstall } from '../../utils/with-install'
import Flex from './src/flex.vue'
import FlexItem from './src/flex-item.vue'
import './src/flex.scss'

export const ElxFlex = withInstall(Flex)
export const ElxFlexItem = withInstall(FlexItem)
export default ElxFlex

export type ElxFlexInstance = InstanceType<typeof Flex>
export type ElxFlexItemInstance = InstanceType<typeof FlexItem>

export type {
  FlexAlign,
  FlexDirection,
  FlexGap,
  FlexGapPreset,
  FlexJustify,
  FlexResponsive,
  FlexSelf,
  FlexTrackKey,
  FlexWrap,
} from './src/types'

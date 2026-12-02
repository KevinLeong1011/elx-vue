import { withInstall } from '../../utils/with-install'
import Card from './src/card.vue'
import './src/card.scss'

export const ElxCard = withInstall(Card)
export default ElxCard

export type ElxCardInstance = InstanceType<typeof Card>
export type { ElxCardSize, ElxCardVariant } from './src/types'

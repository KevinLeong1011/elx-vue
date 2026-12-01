import { withInstall } from '../../utils/with-install'
import Progress from './src/progress.vue'
import './src/progress.scss'

export const ElxProgress = withInstall(Progress)
export default ElxProgress

export type ElxProgressInstance = InstanceType<typeof Progress>
export type { ProgressStep, ProgressThemeColor } from './src/types'

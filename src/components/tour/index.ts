import { withInstall, withInstallDirective } from '../../utils/with-install'
import Tour from './src/tour.vue'
import { vTour } from './src/directive'
import './src/tour.scss'

export const ElxTour = withInstall(Tour)
export default ElxTour

/** v-tour 指令，带命名空间参数：v-tour:home="'save'" */
export const ElxTourDirective = withInstallDirective(vTour, 'tour')

export { useTour } from './src/use-tour'
export { vTour } from './src/directive'
export {
  DEFAULT_TOUR_NAMESPACE,
  createTourRegistry,
  getTourRegistry,
  removeTourRegistry,
} from './src/registry'
export { TOUR_ATTR } from './src/types'

export type {
  TourAnchor,
  TourAnchorInput,
  TourDirectiveOptions,
  TourDirectiveValue,
  TourPlacement,
  TourRegistry,
  TourStep,
  TourStepMeta,
  UseTourOptions,
  UseTourReturn,
} from './src/types'

export type ElxTourInstance = InstanceType<typeof Tour>

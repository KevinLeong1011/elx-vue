import { withInstall } from '../../utils/with-install'
import Wizard from './src/wizard.vue'
import './src/wizard.scss'

export const ElxWizard = withInstall(Wizard)
export default ElxWizard

export type ElxWizardInstance = InstanceType<typeof Wizard>
export type { WizardStep } from './src/types'

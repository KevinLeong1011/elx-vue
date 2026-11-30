import { withInstall } from '../../utils/with-install'
import Form from './src/form.vue'
import './src/form.scss'

export const ElxForm = withInstall(Form)
export default ElxForm

export { useForm } from './src/use-form'
export type { Form, FormMode, UseFormOptions } from './src/use-form'

export type ElxFormInstance = InstanceType<typeof Form>
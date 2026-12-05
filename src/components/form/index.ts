import { withInstall } from '../../utils/with-install'
import Form from './src/form.vue'
import FormItem from './src/form-item.vue'
import './src/form.scss'

export const ElxForm = withInstall(Form)
export const ElxFormItem = withInstall(FormItem)
export default ElxForm

export { useForm } from './src/use-form'
export type { Form, FormMode, Modal, UseFormOptions } from './src/use-form'

export type ElxFormInstance = InstanceType<typeof Form>
export type ElxFormItemInstance = InstanceType<typeof FormItem>

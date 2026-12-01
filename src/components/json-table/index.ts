import { withInstall } from '../../utils/with-install'
import JsonTable from './src/json-table.vue'
import './src/json-table.scss'

export const ElxJsonTable = withInstall(JsonTable)
export default ElxJsonTable

export type ElxJsonTableInstance = InstanceType<typeof JsonTable>
export type { JsonColumn } from './src/types'

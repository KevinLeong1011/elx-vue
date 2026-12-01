import { withInstall } from '../../utils/with-install'
import Json from './src/json.vue'
import './src/json.scss'

export const ElxJson = withInstall(Json)
export default ElxJson

export type ElxJsonInstance = InstanceType<typeof Json>
export type { JsonAutosize, JsonInputType, JsonValue } from './src/types'

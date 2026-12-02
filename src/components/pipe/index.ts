import { withInstall } from '../../utils/with-install'
import Pipe from './src/pipe.vue'
import './src/pipe.scss'

export const ElxPipe = withInstall(Pipe)
export default ElxPipe

export type ElxPipeInstance = InstanceType<typeof Pipe>

export { applyPipe, registerPipe, registerPipes, getPipe, builtinPipes } from './src/pipes'
export type { PipeTransform, PipeSpec, PipeInput } from './src/types'

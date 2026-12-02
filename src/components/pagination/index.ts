import { withInstall } from '../../utils/with-install'
import Pagination from './src/pagination.vue'
import './src/pagination.scss'

export const ElxPagination = withInstall(Pagination)
export default ElxPagination

export { usePager, setPagerConfig } from './src/use-pager'
export type { Pager, PagerConfig, PagerLoadResult, UsePagerOptions } from './src/use-pager'

export type ElxPaginationInstance = InstanceType<typeof Pagination>
export type { ElxPaginationData } from './src/pagination.vue'

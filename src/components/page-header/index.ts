import { withInstall } from '../../utils/with-install'
import PageHeader from './src/page-header.vue'
import './src/page-header.scss'

export const ElxPageHeader = withInstall(PageHeader)
export default ElxPageHeader

export type ElxPageHeaderInstance = InstanceType<typeof PageHeader>
export type { PageHeaderTab, PageHeaderTag } from './src/types'

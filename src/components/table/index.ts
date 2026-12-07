import { withInstall } from '../../utils/with-install'
import Table from './src/table.vue'
import TableColumn from './src/table-column.vue'
import TableAction from './src/table-action.vue'
import './src/table.scss'

export const ElxTable = withInstall(Table)
// TableColumn 内部 name 保持 ElTableColumn（ElTable 按 name 识别嵌套列），注册名指定为 ElxTableColumn
export const ElxTableColumn = withInstall(TableColumn, 'ElxTableColumn')
// 表格操作列按钮，默认 type=primary link
export const ElxTableAction = withInstall(TableAction)
export default ElxTable

export type ElxTableInstance = InstanceType<typeof Table>
export type ElxTableColumnInstance = InstanceType<typeof TableColumn>
export type ElxTableActionInstance = InstanceType<typeof TableAction>
export type { TableExpose } from './src/table.vue'
export type {
  TableQueryOperator,
  TableQueryCondition,
  TableQueryState,
  TableSavedQuery,
  TableQueryField,
  TableColumnFixed,
  TableColumnSetting,
  TableExportKind,
  TableExportColumn,
} from './src/types'
export { createQuery, cloneQuery, filterRows, operatorOptions, countConditions } from './src/query'
export { toCsv, exportCsv } from './src/export'

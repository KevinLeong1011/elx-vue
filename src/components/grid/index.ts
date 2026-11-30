import { withInstall } from '../../utils/with-install'
import Grid from './src/grid.vue'
import GridItem from './src/grid-item.vue'
import './src/grid.scss'

export const ElxGrid = withInstall(Grid)
export const ElxGridItem = withInstall(GridItem)
export default ElxGrid

export type ElxGridInstance = InstanceType<typeof Grid>
export type ElxGridItemInstance = InstanceType<typeof GridItem>

export { GRID_KEY } from './src/types'
export type { GridBreakpoint, GridContext, GridContextRef, GridTracks } from './src/types'

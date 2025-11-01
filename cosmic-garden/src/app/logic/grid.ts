import type { GridSpec, Vec2 } from '../types';
import { GRID_CONFIG } from '../constants';

/**
 * Calculate grid dimensions based on container size
 */
export function calculateGrid(containerWidth: number, containerHeight: number): GridSpec {
  const padding = GRID_CONFIG.padding * 2;
  const availableWidth = containerWidth - padding;
  const availableHeight = containerHeight - padding;
  
  // Calculate cell size to fit the grid
  const cellWidth = Math.floor(availableWidth / GRID_CONFIG.defaultCols);
  const cellHeight = Math.floor(availableHeight / GRID_CONFIG.defaultRows);
  const cellSize = Math.min(cellWidth, cellHeight, GRID_CONFIG.cellSize);
  
  // Calculate actual grid dimensions
  const cols = Math.floor(availableWidth / cellSize);
  const rows = Math.floor(availableHeight / cellSize);
  
  return {
    cols: Math.max(cols, 3), // Minimum 3 columns
    rows: Math.max(rows, 3), // Minimum 3 rows
    cell: cellSize,
  };
}

/**
 * Convert grid position to pixel coordinates
 */
export function gridToPixel(gridPos: Vec2, grid: GridSpec, containerWidth: number, containerHeight: number): Vec2 {
  const centerX = containerWidth / 2;
  const centerY = containerHeight / 2;
  
  const totalWidth = grid.cols * grid.cell;
  const totalHeight = grid.rows * grid.cell;
  
  const startX = centerX - totalWidth / 2;
  const startY = centerY - totalHeight / 2;
  
  return {
    x: startX + gridPos.x * grid.cell + grid.cell / 2,
    y: startY + gridPos.y * grid.cell + grid.cell / 2,
  };
}

/**
 * Convert pixel coordinates to grid position
 */
export function pixelToGrid(pixelPos: Vec2, grid: GridSpec, containerWidth: number, containerHeight: number): Vec2 {
  const centerX = containerWidth / 2;
  const centerY = containerHeight / 2;
  
  const totalWidth = grid.cols * grid.cell;
  const totalHeight = grid.rows * grid.cell;
  
  const startX = centerX - totalWidth / 2;
  const startY = centerY - totalHeight / 2;
  
  const relativeX = pixelPos.x - startX;
  const relativeY = pixelPos.y - startY;
  
  return {
    x: Math.floor(relativeX / grid.cell),
    y: Math.floor(relativeY / grid.cell),
  };
}

/**
 * Check if a grid position is valid
 */
export function isValidGridPos(gridPos: Vec2, grid: GridSpec): boolean {
  return (
    gridPos.x >= 0 &&
    gridPos.x < grid.cols &&
    gridPos.y >= 0 &&
    gridPos.y < grid.rows
  );
}

/**
 * Get all valid grid positions
 */
export function getAllGridPositions(grid: GridSpec): Vec2[] {
  const positions: Vec2[] = [];
  
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      positions.push({ x, y });
    }
  }
  
  return positions;
}

/**
 * Get positions adjacent to a given position
 */
export function getAdjacentPositions(gridPos: Vec2, grid: GridSpec): Vec2[] {
  const adjacent: Vec2[] = [];
  const directions = [
    { x: -1, y: 0 },  // left
    { x: 1, y: 0 },   // right
    { x: 0, y: -1 },  // up
    { x: 0, y: 1 },   // down
    { x: -1, y: -1 }, // top-left
    { x: 1, y: -1 },  // top-right
    { x: -1, y: 1 },  // bottom-left
    { x: 1, y: 1 },   // bottom-right
  ];
  
  for (const dir of directions) {
    const newPos = {
      x: gridPos.x + dir.x,
      y: gridPos.y + dir.y,
    };
    
    if (isValidGridPos(newPos, grid)) {
      adjacent.push(newPos);
    }
  }
  
  return adjacent;
}

/**
 * Calculate distance between two grid positions
 */
export function gridDistance(pos1: Vec2, pos2: Vec2): number {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Find the closest grid position to a pixel position
 */
export function findClosestGridPos(
  pixelPos: Vec2, 
  grid: GridSpec, 
  containerWidth: number, 
  containerHeight: number
): Vec2 {
  const gridPos = pixelToGrid(pixelPos, grid, containerWidth, containerHeight);
  
  // Clamp to valid range
  return {
    x: Math.max(0, Math.min(gridPos.x, grid.cols - 1)),
    y: Math.max(0, Math.min(gridPos.y, grid.rows - 1)),
  };
}

/**
 * Get grid bounds in pixel coordinates
 */
export function getGridBounds(grid: GridSpec, containerWidth: number, containerHeight: number) {
  const centerX = containerWidth / 2;
  const centerY = containerHeight / 2;
  
  const totalWidth = grid.cols * grid.cell;
  const totalHeight = grid.rows * grid.cell;
  
  return {
    left: centerX - totalWidth / 2,
    top: centerY - totalHeight / 2,
    right: centerX + totalWidth / 2,
    bottom: centerY + totalHeight / 2,
    width: totalWidth,
    height: totalHeight,
  };
}

/**
 * Check if a pixel position is within grid bounds
 */
export function isWithinGridBounds(
  pixelPos: Vec2, 
  grid: GridSpec, 
  containerWidth: number, 
  containerHeight: number
): boolean {
  const bounds = getGridBounds(grid, containerWidth, containerHeight);
  
  return (
    pixelPos.x >= bounds.left &&
    pixelPos.x <= bounds.right &&
    pixelPos.y >= bounds.top &&
    pixelPos.y <= bounds.bottom
  );
}

/**
 * Get grid cell bounds in pixel coordinates
 */
export function getCellBounds(
  gridPos: Vec2, 
  grid: GridSpec, 
  containerWidth: number, 
  containerHeight: number
) {
  const centerX = containerWidth / 2;
  const centerY = containerHeight / 2;
  
  const totalWidth = grid.cols * grid.cell;
  const totalHeight = grid.rows * grid.cell;
  
  const startX = centerX - totalWidth / 2;
  const startY = centerY - totalHeight / 2;
  
  const cellX = startX + gridPos.x * grid.cell;
  const cellY = startY + gridPos.y * grid.cell;
  
  return {
    left: cellX,
    top: cellY,
    right: cellX + grid.cell,
    bottom: cellY + grid.cell,
    centerX: cellX + grid.cell / 2,
    centerY: cellY + grid.cell / 2,
    width: grid.cell,
    height: grid.cell,
  };
}

/**
 * Check if a pixel position is within a specific grid cell
 */
export function isWithinCell(
  pixelPos: Vec2,
  cellPos: Vec2,
  grid: GridSpec,
  containerWidth: number,
  containerHeight: number
): boolean {
  const bounds = getCellBounds(cellPos, grid, containerWidth, containerHeight);
  
  return (
    pixelPos.x >= bounds.left &&
    pixelPos.x <= bounds.right &&
    pixelPos.y >= bounds.top &&
    pixelPos.y <= bounds.bottom
  );
}

'use client'

import { useState } from 'react'
import { BuildingManifest, FloorManifest } from '@/types'

interface FloorPanelProps {
  manifest: BuildingManifest
  currentFloorId: string | null
  onFloorChange: (floorId: string) => void
  onFloorAdd: (floor: FloorManifest) => void
  onFloorUpdate: (floorId: string, updates: Partial<FloorManifest>) => void
  onFloorDelete: (floorId: string) => void
}

export default function FloorPanel({
  manifest,
  currentFloorId,
  onFloorChange,
  onFloorAdd,
  onFloorUpdate,
  onFloorDelete,
}: FloorPanelProps) {
  const [isAddingFloor, setIsAddingFloor] = useState(false)
  const [newFloorName, setNewFloorName] = useState('')

  const handleAddFloor = () => {
    if (!newFloorName.trim()) return

    const newFloor: FloorManifest = {
      floorId: `F${manifest.floors.length + 1}`,
      name: newFloorName,
      svgPath: `floors/floor-${manifest.floors.length + 1}.svg`,
      width: 3000,
      height: 2000,
    }

    onFloorAdd(newFloor)
    setNewFloorName('')
    setIsAddingFloor(false)
    onFloorChange(newFloor.floorId)
  }

  return (
    <div className="flex-1 flex flex-col p-4 border-t border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">Этажи</h3>
        <button
          onClick={() => setIsAddingFloor(true)}
          className="p-1 text-primary hover:bg-gray-100 rounded transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {isAddingFloor && (
        <div className="mb-3 p-3 bg-gray-50 rounded-lg">
          <input
            type="text"
            value={newFloorName}
            onChange={(e) => setNewFloorName(e.target.value)}
            placeholder="Название этажа"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            onKeyPress={(e) => e.key === 'Enter' && handleAddFloor()}
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={handleAddFloor}
              className="flex-1 px-3 py-1.5 bg-primary text-white text-sm rounded hover:bg-primary/90 transition-colors"
            >
              Добавить
            </button>
            <button
              onClick={() => {
                setIsAddingFloor(false)
                setNewFloorName('')
              }}
              className="flex-1 px-3 py-1.5 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300 transition-colors"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {manifest.floors.map((floor) => (
          <button
            key={floor.floorId}
            onClick={() => onFloorChange(floor.floorId)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              currentFloorId === floor.floorId
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{floor.name}</span>
              {currentFloorId === floor.floorId && (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            <div className="text-xs text-current opacity-75 mt-1">
              {floor.width} × {floor.height} px
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
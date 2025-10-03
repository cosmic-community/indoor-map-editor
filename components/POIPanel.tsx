'use client'

import { useState } from 'react'
import { POIData, GraphData, POI } from '@/types'

interface POIPanelProps {
  poiData: POIData
  graphData: GraphData
  currentFloorId: string | null
  onUpdate: (data: POIData) => void
}

export default function POIPanel({
  poiData,
  graphData,
  currentFloorId,
  onUpdate,
}: POIPanelProps) {
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  const currentFloorPOIs = poiData.pois.filter(
    (poi) => poi.floorId === currentFloorId
  )

  const handlePOIUpdate = (updates: Partial<POI>) => {
    if (!selectedPOI) return

    const updatedPOIs = poiData.pois.map((poi) =>
      poi.poiId === selectedPOI.poiId ? { ...poi, ...updates } : poi
    )

    onUpdate({ ...poiData, pois: updatedPOIs })
    setSelectedPOI({ ...selectedPOI, ...updates })
  }

  return (
    <div className="p-4 border-t border-gray-200">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">
        Точки интереса (POI)
      </h3>

      {selectedPOI && isEditing ? (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Название
            </label>
            <input
              type="text"
              value={selectedPOI.title}
              onChange={(e) => handlePOIUpdate({ title: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Описание
            </label>
            <textarea
              value={selectedPOI.description || ''}
              onChange={(e) => handlePOIUpdate({ description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Категория
            </label>
            <select
              value={selectedPOI.categoryKey}
              onChange={(e) => handlePOIUpdate({ categoryKey: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {poiData.categories.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="flex-1 px-3 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary/90 transition-colors"
            >
              Готово
            </button>
            <button
              onClick={() => {
                setSelectedPOI(null)
                setIsEditing(false)
              }}
              className="px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition-colors"
            >
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {currentFloorPOIs.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              Нет точек интереса на этом этаже
            </p>
          ) : (
            currentFloorPOIs.map((poi) => (
              <button
                key={poi.poiId}
                onClick={() => {
                  setSelectedPOI(poi)
                  setIsEditing(true)
                }}
                className="w-full text-left px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 transition-colors"
              >
                <div className="font-medium text-gray-900">{poi.title}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {poiData.categories.find((c) => c.key === poi.categoryKey)?.title}
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
'use client'

import { useState } from 'react'
import { GraphData, POIData, GraphNode } from '@/types'

interface NodeInspectorProps {
  graphData: GraphData
  poiData: POIData
  selectedNodeIds: string[]
  onUpdate: (updates: {
    graphData?: GraphData
    poiData?: POIData
  }) => void
}

export default function NodeInspector({
  graphData,
  poiData,
  selectedNodeIds,
  onUpdate,
}: NodeInspectorProps) {
  const selectedNode = graphData.nodes.find(
    (n) => n.nodeId === selectedNodeIds[0]
  )

  if (!selectedNode) return null

  const handleNodeUpdate = (updates: Partial<GraphNode>) => {
    const updatedNodes = graphData.nodes.map((node) =>
      node.nodeId === selectedNode.nodeId ? { ...node, ...updates } : node
    )

    onUpdate({ graphData: { ...graphData, nodes: updatedNodes } })
  }

  const handleDeleteNode = () => {
    // Remove node
    const updatedNodes = graphData.nodes.filter(
      (n) => n.nodeId !== selectedNode.nodeId
    )

    // Remove connected edges
    const updatedEdges = graphData.edges.filter(
      (e) => e.a !== selectedNode.nodeId && e.b !== selectedNode.nodeId
    )

    onUpdate({
      graphData: {
        ...graphData,
        nodes: updatedNodes,
        edges: updatedEdges,
      },
    })
  }

  return (
    <div className="p-4 border-b border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">Свойства узла</h3>
        <button
          onClick={handleDeleteNode}
          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            ID узла
          </label>
          <input
            type="text"
            value={selectedNode.nodeId}
            disabled
            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Тип
          </label>
          <select
            value={selectedNode.type}
            onChange={(e) =>
              handleNodeUpdate({
                type: e.target.value as 'waypoint' | 'poi' | 'connector',
              })
            }
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="waypoint">Точка пути</option>
            <option value="poi">POI</option>
            <option value="connector">Коннектор</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              X
            </label>
            <input
              type="number"
              value={selectedNode.x}
              onChange={(e) => handleNodeUpdate({ x: parseInt(e.target.value) })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Y
            </label>
            <input
              type="number"
              value={selectedNode.y}
              onChange={(e) => handleNodeUpdate({ y: parseInt(e.target.value) })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {selectedNode.type === 'connector' && (
          <>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Тип коннектора
              </label>
              <select
                value={selectedNode.connectorType || 'stairs'}
                onChange={(e) =>
                  handleNodeUpdate({
                    connectorType: e.target.value as
                      | 'stairs'
                      | 'elevator'
                      | 'escalator',
                  })
                }
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="stairs">Лестница</option>
                <option value="elevator">Лифт</option>
                <option value="escalator">Эскалатор</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                ID группы коннектора
              </label>
              <input
                type="text"
                value={selectedNode.connectorGroupId || ''}
                onChange={(e) =>
                  handleNodeUpdate({ connectorGroupId: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
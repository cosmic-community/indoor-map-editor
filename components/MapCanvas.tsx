'use client'

import { useRef, useEffect, useState } from 'react'
import {
  BuildingManifest,
  GraphData,
  POIData,
  BeaconData,
  EditorState,
  GraphNode,
  GraphEdge,
} from '@/types'

interface MapCanvasProps {
  manifest: BuildingManifest
  graphData: GraphData
  poiData: POIData
  beaconData: BeaconData
  editorState: EditorState
  svgFiles: Map<string, string>
  onGraphUpdate: (data: GraphData) => void
  onPOIUpdate: (data: POIData) => void
  onBeaconUpdate: (data: BeaconData) => void
  onEditorStateUpdate: (state: EditorState) => void
}

export default function MapCanvas({
  manifest,
  graphData,
  poiData,
  beaconData,
  editorState,
  svgFiles,
  onGraphUpdate,
  onPOIUpdate,
  onBeaconUpdate,
  onEditorStateUpdate,
}: MapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  const currentFloor = manifest.floors.find(
    (f) => f.floorId === editorState.currentFloorId
  )

  // Handle canvas click for node placement
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!currentFloor) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX - rect.left - editorState.panX) / editorState.zoom
    const y = (e.clientY - rect.top - editorState.panY) / editorState.zoom

    if (editorState.currentTool === 'select') {
      // Select node at position
      const clickedNode = findNodeAtPosition(x, y, graphData.nodes)
      if (clickedNode) {
        onEditorStateUpdate({
          ...editorState,
          selectedNodeIds: [clickedNode.nodeId],
        })
      } else {
        onEditorStateUpdate({
          ...editorState,
          selectedNodeIds: [],
        })
      }
    } else if (
      editorState.currentTool === 'waypoint' ||
      editorState.currentTool === 'poi' ||
      editorState.currentTool === 'connector'
    ) {
      // Add new node
      const newNode: GraphNode = {
        nodeId: `n_${Date.now()}`,
        floorId: currentFloor.floorId,
        x: Math.round(x),
        y: Math.round(y),
        type: editorState.currentTool === 'connector' ? 'connector' : 
              editorState.currentTool === 'poi' ? 'poi' : 'waypoint',
      }

      if (newNode.type === 'connector') {
        newNode.connectorType = 'stairs'
        newNode.connectorGroupId = `conn_${Date.now()}`
      }

      if (newNode.type === 'poi') {
        newNode.poiId = `p_${Date.now()}`
      }

      onGraphUpdate({
        ...graphData,
        nodes: [...graphData.nodes, newNode],
      })
    } else if (editorState.currentTool === 'beacon') {
      // Add new beacon
      const newBeacon = {
        beaconId: `b_${Date.now()}`,
        floorId: currentFloor.floorId,
        x: Math.round(x),
        y: Math.round(y),
        ibeacon: {
          uuid: 'E2C56DB5-DFFB-48D2-B060-D0F5A71096E0',
          major: 1,
          minor: Math.floor(Math.random() * 1000),
          txPower: -59,
        },
      }

      onBeaconUpdate({
        ...beaconData,
        beacons: [...beaconData.beacons, newBeacon],
      })
    }
  }

  const findNodeAtPosition = (x: number, y: number, nodes: GraphNode[]) => {
    const threshold = 10
    return nodes.find((node) => {
      if (node.floorId !== editorState.currentFloorId) return false
      const dx = node.x - x
      const dy = node.y - y
      return Math.sqrt(dx * dx + dy * dy) < threshold
    })
  }

  // Render canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !currentFloor) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Apply transformations
    ctx.save()
    ctx.translate(editorState.panX, editorState.panY)
    ctx.scale(editorState.zoom, editorState.zoom)

    // Draw grid
    drawGrid(ctx, currentFloor.width, currentFloor.height)

    // Draw SVG background if available
    const svgContent = svgFiles.get(currentFloor.svgPath)
    if (svgContent) {
      // SVG rendering would go here
      // For simplicity, we'll just show a placeholder
      ctx.fillStyle = '#f0f0f0'
      ctx.fillRect(0, 0, currentFloor.width, currentFloor.height)
    }

    // Draw edges
    const currentFloorEdges = graphData.edges.filter((edge) => {
      const nodeA = graphData.nodes.find((n) => n.nodeId === edge.a)
      const nodeB = graphData.nodes.find((n) => n.nodeId === edge.b)
      return (
        nodeA &&
        nodeB &&
        (nodeA.floorId === currentFloor.floorId ||
          nodeB.floorId === currentFloor.floorId)
      )
    })

    currentFloorEdges.forEach((edge) => {
      drawEdge(ctx, edge, graphData.nodes)
    })

    // Draw nodes
    const currentFloorNodes = graphData.nodes.filter(
      (node) => node.floorId === currentFloor.floorId
    )

    currentFloorNodes.forEach((node) => {
      drawNode(ctx, node, editorState.selectedNodeIds.includes(node.nodeId))
    })

    // Draw beacons
    const currentFloorBeacons = beaconData.beacons.filter(
      (beacon) => beacon.floorId === currentFloor.floorId
    )

    currentFloorBeacons.forEach((beacon) => {
      drawBeacon(ctx, beacon)
    })

    ctx.restore()
  }, [
    manifest,
    graphData,
    beaconData,
    editorState,
    svgFiles,
    currentFloor,
  ])

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const gridSize = 20
    ctx.strokeStyle = '#e0e0e0'
    ctx.lineWidth = 1

    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }

    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }
  }

  const drawNode = (
    ctx: CanvasRenderingContext2D,
    node: GraphNode,
    isSelected: boolean
  ) => {
    ctx.save()

    // Draw node based on type
    if (node.type === 'waypoint') {
      ctx.fillStyle = isSelected ? '#2563eb' : '#94a3b8'
      ctx.beginPath()
      ctx.arc(node.x, node.y, 6, 0, Math.PI * 2)
      ctx.fill()
    } else if (node.type === 'poi') {
      ctx.fillStyle = isSelected ? '#10b981' : '#6ee7b7'
      ctx.beginPath()
      ctx.arc(node.x, node.y, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#059669'
      ctx.lineWidth = 2
      ctx.stroke()
    } else if (node.type === 'connector') {
      ctx.fillStyle = isSelected ? '#f59e0b' : '#fbbf24'
      ctx.fillRect(node.x - 8, node.y - 8, 16, 16)
      ctx.strokeStyle = '#d97706'
      ctx.lineWidth = 2
      ctx.strokeRect(node.x - 8, node.y - 8, 16, 16)
    }

    // Draw selection indicator
    if (isSelected) {
      ctx.strokeStyle = '#2563eb'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.arc(node.x, node.y, 12, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
    }

    ctx.restore()
  }

  const drawEdge = (
    ctx: CanvasRenderingContext2D,
    edge: GraphEdge,
    nodes: GraphNode[]
  ) => {
    const nodeA = nodes.find((n) => n.nodeId === edge.a)
    const nodeB = nodes.find((n) => n.nodeId === edge.b)

    if (!nodeA || !nodeB) return

    ctx.save()
    ctx.strokeStyle = edge.enabled ? '#64748b' : '#cbd5e1'
    ctx.lineWidth = edge.enabled ? 2 : 1
    ctx.setLineDash(edge.enabled ? [] : [5, 5])

    if (edge.interFloor) {
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 3
    }

    ctx.beginPath()
    ctx.moveTo(nodeA.x, nodeA.y)
    ctx.lineTo(nodeB.x, nodeB.y)
    ctx.stroke()

    ctx.restore()
  }

  const drawBeacon = (
    ctx: CanvasRenderingContext2D,
    beacon: { beaconId: string; x: number; y: number }
  ) => {
    ctx.save()
    ctx.fillStyle = '#8b5cf6'
    ctx.strokeStyle = '#6d28d9'
    ctx.lineWidth = 2

    // Draw beacon symbol
    ctx.beginPath()
    ctx.arc(beacon.x, beacon.y, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // Draw radio waves
    for (let i = 1; i <= 3; i++) {
      ctx.strokeStyle = `rgba(139, 92, 246, ${1 - i * 0.25})`
      ctx.beginPath()
      ctx.arc(beacon.x, beacon.y, 5 + i * 5, 0, Math.PI * 2)
      ctx.stroke()
    }

    ctx.restore()
  }

  if (!currentFloor) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        <div className="text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
            />
          </svg>
          <p className="mt-2">Выберите или создайте этаж</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full relative bg-gray-100">
      <canvas
        ref={canvasRef}
        width={currentFloor.width}
        height={currentFloor.height}
        onClick={handleCanvasClick}
        className="cursor-crosshair"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
      />
    </div>
  )
}
'use client'

import { useState, useEffect } from 'react'
import { cosmic } from '@/lib/cosmic'
import {
  MapProject,
  BuildingManifest,
  GraphData,
  POIData,
  BeaconData,
  EditorState,
  EditorTool,
} from '@/types'
import {
  generateSampleManifest,
  generateSampleGraphData,
  generateSamplePOIData,
  generateSampleBeaconData,
  exportProject,
} from '@/lib/export'
import { validateGraphData, validatePOIData } from '@/lib/validation'
import MapCanvas from '@/components/MapCanvas'
import FloorPanel from '@/components/FloorPanel'
import ToolPanel from '@/components/ToolPanel'
import POIPanel from '@/components/POIPanel'
import NodeInspector from '@/components/NodeInspector'

interface MapEditorProps {
  projectId: string
}

export default function MapEditor({ projectId }: MapEditorProps) {
  const [project, setProject] = useState<MapProject | null>(null)
  const [manifest, setManifest] = useState<BuildingManifest>(generateSampleManifest())
  const [graphData, setGraphData] = useState<GraphData>(generateSampleGraphData())
  const [poiData, setPOIData] = useState<POIData>(generateSamplePOIData())
  const [beaconData, setBeaconData] = useState<BeaconData>(generateSampleBeaconData())
  const [svgFiles, setSvgFiles] = useState<Map<string, string>>(new Map())
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editorState, setEditorState] = useState<EditorState>({
    currentTool: 'select',
    selectedNodeIds: [],
    selectedEdgeIds: [],
    currentFloorId: null,
    zoom: 1,
    panX: 0,
    panY: 0,
  })

  // Load project data
  useEffect(() => {
    async function loadProject() {
      if (projectId === 'new') {
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch(`/api/projects/${projectId}`)
        if (!response.ok) {
          throw new Error('Failed to load project')
        }

        const data = await response.json()
        setProject(data)

        if (data.metadata?.manifest) {
          setManifest(JSON.parse(data.metadata.manifest))
        }
        if (data.metadata?.graph_data) {
          setGraphData(JSON.parse(data.metadata.graph_data))
        }
        if (data.metadata?.pois_data) {
          setPOIData(JSON.parse(data.metadata.pois_data))
        }
        if (data.metadata?.beacons_data) {
          setBeaconData(JSON.parse(data.metadata.beacons_data))
        }

        setIsLoading(false)
      } catch (error) {
        console.error('Error loading project:', error)
        setIsLoading(false)
      }
    }

    loadProject()
  }, [projectId])

  // Auto-save project data
  const saveProject = async () => {
    setIsSaving(true)
    
    try {
      const projectData = {
        manifest: JSON.stringify(manifest),
        graph_data: JSON.stringify(graphData),
        pois_data: JSON.stringify(poiData),
        beacons_data: JSON.stringify(beaconData),
      }

      if (projectId === 'new') {
        // Create new project
        const response = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: manifest.name,
            building_name: manifest.name,
            ...projectData,
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to create project')
        }

        const newProject = await response.json()
        setProject(newProject)
        window.history.replaceState(null, '', `/editor/${newProject.id}`)
      } else {
        // Update existing project
        const response = await fetch(`/api/projects/${projectId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(projectData),
        })

        if (!response.ok) {
          throw new Error('Failed to update project')
        }
      }
    } catch (error) {
      console.error('Error saving project:', error)
      alert('Ошибка сохранения проекта')
    } finally {
      setIsSaving(false)
    }
  }

  const handleExport = async () => {
    await exportProject(manifest, graphData, poiData, beaconData, svgFiles)
  }

  const handleToolChange = (tool: EditorTool) => {
    setEditorState({ ...editorState, currentTool: tool })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка проекта...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <a
            href="/"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <h1 className="text-xl font-semibold text-gray-900">
            {manifest.name}
          </h1>
          {isSaving && (
            <span className="text-sm text-gray-500">Сохранение...</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={saveProject}
            disabled={isSaving}
            className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            Сохранить
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-secondary text-white text-sm font-medium rounded-lg hover:bg-secondary/90 transition-colors"
          >
            Экспорт
          </button>
        </div>
      </header>

      {/* Main Editor */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Tools */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <ToolPanel
            currentTool={editorState.currentTool}
            onToolChange={handleToolChange}
          />
          <FloorPanel
            manifest={manifest}
            currentFloorId={editorState.currentFloorId}
            onFloorChange={(floorId) =>
              setEditorState({ ...editorState, currentFloorId: floorId })
            }
            onFloorAdd={(floor) => {
              setManifest({
                ...manifest,
                floors: [...manifest.floors, floor],
              })
            }}
            onFloorUpdate={(floorId, updates) => {
              setManifest({
                ...manifest,
                floors: manifest.floors.map((f) =>
                  f.floorId === floorId ? { ...f, ...updates } : f
                ),
              })
            }}
            onFloorDelete={(floorId) => {
              setManifest({
                ...manifest,
                floors: manifest.floors.filter((f) => f.floorId !== floorId),
              })
            }}
          />
        </div>

        {/* Canvas Area */}
        <div className="flex-1 relative">
          <MapCanvas
            manifest={manifest}
            graphData={graphData}
            poiData={poiData}
            beaconData={beaconData}
            editorState={editorState}
            svgFiles={svgFiles}
            onGraphUpdate={setGraphData}
            onPOIUpdate={setPOIData}
            onBeaconUpdate={setBeaconData}
            onEditorStateUpdate={setEditorState}
          />
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col overflow-y-auto">
          {editorState.selectedNodeIds.length > 0 && (
            <NodeInspector
              graphData={graphData}
              poiData={poiData}
              selectedNodeIds={editorState.selectedNodeIds}
              onUpdate={(updates) => {
                setGraphData(updates.graphData || graphData)
                setPOIData(updates.poiData || poiData)
              }}
            />
          )}
          <POIPanel
            poiData={poiData}
            graphData={graphData}
            currentFloorId={editorState.currentFloorId}
            onUpdate={setPOIData}
          />
        </div>
      </div>
    </div>
  )
}
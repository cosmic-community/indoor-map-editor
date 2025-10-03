import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { BuildingManifest, GraphData, POIData, BeaconData } from '@/types'

export async function exportProject(
  manifest: BuildingManifest,
  graphData: GraphData,
  poiData: POIData,
  beaconData: BeaconData,
  svgFiles: Map<string, string>
) {
  const zip = new JSZip()

  // Add JSON files
  zip.file('manifest.json', JSON.stringify(manifest, null, 2))
  
  const dataFolder = zip.folder('data')
  if (dataFolder) {
    dataFolder.file('graph.json', JSON.stringify(graphData, null, 2))
    dataFolder.file('pois.json', JSON.stringify(poiData, null, 2))
    dataFolder.file('beacons.json', JSON.stringify(beaconData, null, 2))
  }

  // Add SVG files
  const floorsFolder = zip.folder('floors')
  if (floorsFolder) {
    svgFiles.forEach((content, filename) => {
      floorsFolder.file(filename, content)
    })
  }

  // Generate ZIP
  const blob = await zip.generateAsync({ type: 'blob' })
  saveAs(blob, `${manifest.buildingId}_${Date.now()}.zip`)
}

export function generateSampleManifest(): BuildingManifest {
  return {
    schemaVersion: '1.0.0',
    buildingId: `bldg_${Date.now()}`,
    name: 'Новое здание',
    floors: [
      {
        floorId: 'F1',
        name: 'Этаж 1',
        svgPath: 'floors/floor-1.svg',
        width: 3000,
        height: 2000,
      },
    ],
    pixelToMeter: 0.0025,
  }
}

export function generateSampleGraphData(): GraphData {
  return {
    schemaVersion: '1.0.0',
    nodes: [],
    edges: [],
    routingDefaults: {
      undirected: true,
      preferAccessible: false,
    },
  }
}

export function generateSamplePOIData(): POIData {
  return {
    schemaVersion: '1.0.0',
    categories: [
      { key: 'store', title: 'Магазин' },
      { key: 'wc', title: 'Туалет' },
      { key: 'stairs', title: 'Лестница' },
      { key: 'elevator', title: 'Лифт' },
      { key: 'exit', title: 'Выход' },
    ],
    pois: [],
  }
}

export function generateSampleBeaconData(): BeaconData {
  return {
    schemaVersion: '1.0.0',
    beacons: [],
  }
}
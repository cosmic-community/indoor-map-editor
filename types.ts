// Base Cosmic object interface
export interface CosmicObject {
  id: string;
  slug: string;
  title: string;
  content?: string;
  metadata: Record<string, any>;
  type: string;
  created_at: string;
  modified_at: string;
}

// Map Project types
export interface MapProject extends CosmicObject {
  type: 'map-projects';
  metadata: {
    building_name: string;
    description?: string;
    manifest?: string; // JSON string
    graph_data?: string; // JSON string
    pois_data?: string; // JSON string
    beacons_data?: string; // JSON string
  };
}

// Floor types
export interface Floor extends CosmicObject {
  type: 'floors';
  metadata: {
    floor_name: string;
    floor_number: number;
    svg_file?: {
      url: string;
      imgix_url: string;
    };
    width: number;
    height: number;
    project?: MapProject;
  };
}

// POI Category types
export interface POICategory extends CosmicObject {
  type: 'poi-categories';
  metadata: {
    category_key: string;
    category_title: string;
    icon?: {
      url: string;
      imgix_url: string;
    };
    color?: string;
  };
}

// Data structure types for manifest, graph, POI, and beacons
export interface BuildingManifest {
  schemaVersion: string;
  buildingId: string;
  name: string;
  floors: FloorManifest[];
  pixelToMeter: number;
}

export interface FloorManifest {
  floorId: string;
  name: string;
  svgPath: string;
  width: number;
  height: number;
}

export interface GraphNode {
  nodeId: string;
  floorId: string;
  x: number;
  y: number;
  type: 'waypoint' | 'poi' | 'connector';
  poiId?: string;
  connectorType?: 'stairs' | 'elevator' | 'escalator';
  connectorGroupId?: string;
}

export interface GraphEdge {
  edgeId: string;
  a: string;
  b: string;
  enabled: boolean;
  interFloor?: boolean;
  connectorGroupId?: string;
  weight?: {
    distance?: number;
    time?: number;
    stairPenalty?: number;
    elevatorWait?: number;
  };
  access?: {
    wheelchair?: boolean;
    stroller?: boolean;
  };
  reason?: string;
}

export interface GraphData {
  schemaVersion: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  routingDefaults: {
    undirected: boolean;
    preferAccessible: boolean;
  };
}

export interface POIData {
  schemaVersion: string;
  categories: POICategoryDef[];
  pois: POI[];
}

export interface POICategoryDef {
  key: string;
  title: string;
}

export interface POI {
  poiId: string;
  floorId: string;
  title: string;
  description?: string;
  categoryKey: string;
  phones?: string[];
  website?: string;
  hours?: {
    mon?: { open: string; close: string }[];
    tue?: { open: string; close: string }[];
    wed?: { open: string; close: string }[];
    thu?: { open: string; close: string }[];
    fri?: { open: string; close: string }[];
    sat?: { open: string; close: string }[];
    sun?: { open: string; close: string }[];
  };
  tags?: string[];
}

export interface BeaconData {
  schemaVersion: string;
  beacons: Beacon[];
}

export interface Beacon {
  beaconId: string;
  floorId: string;
  x: number;
  y: number;
  ibeacon: {
    uuid: string;
    major: number;
    minor: number;
    txPower: number;
  };
  mac?: string;
  notes?: string;
}

// Editor state types
export type EditorTool = 'select' | 'waypoint' | 'poi' | 'connector' | 'edge' | 'beacon';

export interface EditorState {
  currentTool: EditorTool;
  selectedNodeIds: string[];
  selectedEdgeIds: string[];
  currentFloorId: string | null;
  zoom: number;
  panX: number;
  panY: number;
}

// Validation types
export interface ValidationError {
  type: 'error' | 'warning';
  message: string;
  nodeId?: string;
  edgeId?: string;
}
import { GraphData, GraphNode, GraphEdge, POIData, ValidationError } from '@/types'

export function validateGraphData(graphData: GraphData): ValidationError[] {
  const errors: ValidationError[] = []
  const nodeIds = new Set(graphData.nodes.map(n => n.nodeId))
  const connectorGroups = new Map<string, GraphNode[]>()

  // Check for duplicate node IDs
  const nodeCounts = new Map<string, number>()
  graphData.nodes.forEach(node => {
    nodeCounts.set(node.nodeId, (nodeCounts.get(node.nodeId) || 0) + 1)
  })
  nodeCounts.forEach((count, nodeId) => {
    if (count > 1) {
      errors.push({
        type: 'error',
        message: `Duplicate node ID: ${nodeId}`,
        nodeId,
      })
    }
  })

  // Group connector nodes
  graphData.nodes.forEach(node => {
    if (node.type === 'connector' && node.connectorGroupId) {
      if (!connectorGroups.has(node.connectorGroupId)) {
        connectorGroups.set(node.connectorGroupId, [])
      }
      connectorGroups.get(node.connectorGroupId)!.push(node)
    }
  })

  // Validate connector nodes have connectorType and connectorGroupId
  graphData.nodes.forEach(node => {
    if (node.type === 'connector') {
      if (!node.connectorType) {
        errors.push({
          type: 'error',
          message: `Connector node ${node.nodeId} missing connectorType`,
          nodeId: node.nodeId,
        })
      }
      if (!node.connectorGroupId) {
        errors.push({
          type: 'error',
          message: `Connector node ${node.nodeId} missing connectorGroupId`,
          nodeId: node.nodeId,
        })
      }
    }
  })

  // Validate edges
  graphData.edges.forEach(edge => {
    // Check if both nodes exist
    if (!nodeIds.has(edge.a)) {
      errors.push({
        type: 'error',
        message: `Edge ${edge.edgeId} references non-existent node: ${edge.a}`,
        edgeId: edge.edgeId,
      })
    }
    if (!nodeIds.has(edge.b)) {
      errors.push({
        type: 'error',
        message: `Edge ${edge.edgeId} references non-existent node: ${edge.b}`,
        edgeId: edge.edgeId,
      })
    }

    // Find the nodes
    const nodeA = graphData.nodes.find(n => n.nodeId === edge.a)
    const nodeB = graphData.nodes.find(n => n.nodeId === edge.b)

    if (nodeA && nodeB) {
      // Check inter-floor edges
      if (edge.interFloor) {
        // Inter-floor edges must be between different floors
        if (nodeA.floorId === nodeB.floorId) {
          errors.push({
            type: 'error',
            message: `Inter-floor edge ${edge.edgeId} connects nodes on same floor`,
            edgeId: edge.edgeId,
          })
        }

        // Both nodes must be connectors
        if (nodeA.type !== 'connector' || nodeB.type !== 'connector') {
          errors.push({
            type: 'error',
            message: `Inter-floor edge ${edge.edgeId} must connect connector nodes`,
            edgeId: edge.edgeId,
          })
        }

        // Must have same connectorGroupId
        if (nodeA.connectorGroupId !== nodeB.connectorGroupId) {
          errors.push({
            type: 'error',
            message: `Inter-floor edge ${edge.edgeId} connects nodes with different connectorGroupId`,
            edgeId: edge.edgeId,
          })
        }

        // Edge must have connectorGroupId
        if (!edge.connectorGroupId) {
          errors.push({
            type: 'error',
            message: `Inter-floor edge ${edge.edgeId} missing connectorGroupId`,
            edgeId: edge.edgeId,
          })
        }
      } else {
        // Same-floor edges must be on same floor
        if (nodeA.floorId !== nodeB.floorId) {
          errors.push({
            type: 'error',
            message: `Same-floor edge ${edge.edgeId} connects nodes on different floors`,
            edgeId: edge.edgeId,
          })
        }
      }
    }
  })

  // Check for isolated nodes
  const connectedNodes = new Set<string>()
  graphData.edges.forEach(edge => {
    if (edge.enabled) {
      connectedNodes.add(edge.a)
      connectedNodes.add(edge.b)
    }
  })

  graphData.nodes.forEach(node => {
    if (!connectedNodes.has(node.nodeId)) {
      errors.push({
        type: 'warning',
        message: `Node ${node.nodeId} is isolated (no enabled edges)`,
        nodeId: node.nodeId,
      })
    }
  })

  return errors
}

export function validatePOIData(poiData: POIData, graphData: GraphData): ValidationError[] {
  const errors: ValidationError[] = []
  const categoryKeys = new Set(poiData.categories.map(c => c.key))
  const poiNodeIds = new Set(
    graphData.nodes
      .filter(n => n.type === 'poi' && n.poiId)
      .map(n => n.poiId!)
  )

  // Check for POI without nodes
  poiData.pois.forEach(poi => {
    if (!poiNodeIds.has(poi.poiId)) {
      errors.push({
        type: 'error',
        message: `POI ${poi.poiId} has no corresponding node in graph`,
      })
    }

    // Validate category
    if (!categoryKeys.has(poi.categoryKey)) {
      errors.push({
        type: 'error',
        message: `POI ${poi.poiId} references non-existent category: ${poi.categoryKey}`,
      })
    }

    // Validate phone numbers (basic check)
    if (poi.phones) {
      poi.phones.forEach(phone => {
        if (!/^\+?[\d\s\-()]+$/.test(phone)) {
          errors.push({
            type: 'warning',
            message: `POI ${poi.poiId} has invalid phone format: ${phone}`,
          })
        }
      })
    }

    // Validate website URL
    if (poi.website) {
      try {
        new URL(poi.website)
      } catch {
        errors.push({
          type: 'warning',
          message: `POI ${poi.poiId} has invalid website URL: ${poi.website}`,
        })
      }
    }
  })

  // Check for nodes without POI
  graphData.nodes.forEach(node => {
    if (node.type === 'poi' && node.poiId) {
      const poiExists = poiData.pois.some(p => p.poiId === node.poiId)
      if (!poiExists) {
        errors.push({
          type: 'error',
          message: `Node ${node.nodeId} references non-existent POI: ${node.poiId}`,
          nodeId: node.nodeId,
        })
      }
    }
  })

  return errors
}

export function validateNodeBounds(
  node: GraphNode,
  floorWidth: number,
  floorHeight: number
): ValidationError | null {
  if (node.x < 0 || node.x > floorWidth || node.y < 0 || node.y > floorHeight) {
    return {
      type: 'warning',
      message: `Node ${node.nodeId} is outside floor boundaries`,
      nodeId: node.nodeId,
    }
  }
  return null
}
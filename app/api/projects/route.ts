import { NextResponse } from 'next/server'
import { cosmic, hasStatus } from '@/lib/cosmic'
import { MapProject } from '@/types'

export async function GET() {
  try {
    const response = await cosmic.objects
      .find({ type: 'map-projects' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at'])
      .depth(1)

    return NextResponse.json(response.objects)
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return NextResponse.json([])
    }
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const response = await cosmic.objects.insertOne({
      type: 'map-projects',
      title: body.title || 'New Map Project',
      metadata: {
        building_name: body.building_name || 'New Building',
        description: body.description || '',
        manifest: body.manifest || '',
        graph_data: body.graph_data || '',
        pois_data: body.pois_data || '',
        beacons_data: body.beacons_data || '',
      },
    })

    return NextResponse.json(response.object)
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}
import Link from 'next/link'
import { MapProject } from '@/types'

interface ProjectCardProps {
  project: MapProject
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const buildingName = project.metadata?.building_name || project.title
  const description = project.metadata?.description || 'Без описания'
  const createdDate = new Date(project.created_at).toLocaleDateString('ru-RU')

  return (
    <Link
      href={`/editor/${project.id}`}
      className="block bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-shadow p-6"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {buildingName}
          </h3>
          <p className="mt-1 text-sm text-gray-500 line-clamp-2">
            {description}
          </p>
        </div>
        <svg
          className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
      <div className="mt-4 flex items-center text-xs text-gray-500">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        Создан {createdDate}
      </div>
    </Link>
  )
}
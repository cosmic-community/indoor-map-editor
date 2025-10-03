# 🏢 Indoor Map Editor - Веб-редактор карт помещений

![App Preview](https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=300&fit=crop&auto=format)

Профессиональный веб-редактор для создания интерактивных карт внутренних помещений с поддержкой навигационных графов, точек интереса и межэтажных связей.

## ✨ Features

- 🏗️ **Многоэтажное редактирование** - Поддержка зданий с несколькими этажами
- 🗺️ **Визуальный редактор графов** - Интуитивное размещение вершин и дуг
- 📍 **Управление POI** - Создание точек интереса с детальными метаданными
- 🔗 **Межэтажные коннекторы** - Лифты, лестницы и эскалаторы
- 📊 **SVG подложки** - Загрузка планов этажей в формате SVG
- ✅ **Валидация данных** - Автоматическая проверка консистентности
- 💾 **Экспорт/Импорт** - Стандартизированный формат JSON
- 🎨 **Real-time предпросмотр** - Мгновенное обновление визуализации
- 📡 **Управление маяками** - Размещение BLE/iBeacon маяков
- ♿ **Режим доступности** - Поддержка навигации для людей с ограниченными возможностями

## Clone this Project

## Clone this Project

Want to create your own version of this project with all the content and structure? Clone this Cosmic bucket and code repository to get started instantly:

[![Clone this Project](https://img.shields.io/badge/Clone%20this%20Project-29abe2?style=for-the-badge&logo=cosmic&logoColor=white)](https://app.cosmicjs.com/projects/new?clone_bucket=68e027fb260d9dd939d1b96d&clone_repository=68e02c28260d9dd939d1b97d)

## Prompts

This application was built using the following prompts to generate the content structure and code:

### Content Model Prompt

> "На основе данного промпта раздели его на структруирпованные точно описывающие функционал промпты для Cursor чтобы создать данный проект (Cursor не любит сразу крупные промты поэтому необходимо последовательность промптов для реализации данного)" 
# Роль

Ты — ведущий архитектор/разработчик, делаешь дипломный проект: **веб-редактор indoor-карт** и **контракт данных** для мобильного приложения навигации внутри помещений. BLE/позиционирование пока **не реализуем**, но **готовим структуру данных** под будущую интеграцию (iBeacon/ESP32).

# Цель

1. Спроектировать и описать **форматы данных** (SVG как подложка + JSON для графа/POI/маяков).
2. Спроектировать **веб-приложение-редактор**: загрузка подложек, расстановка POI/вершин/дуг, межэтажные связи, CRUD, отключение дуг, экспорт/импорт.
3. Выдать **образцовые файлы** и **валидируемые JSON-схемы** (draft-07+), чтобы мобильное приложение могло их читать.
4. Подготовить **пошаговые требования** к UX и валидации, чтобы данные оставались консистентными.

# Нефункциональные требования

* Принципы: **KISS, DRY**; простая архитектура и повторное использование компонентов.
* Прозрачные **ошибки установки/валидации** (любая проблема выводится пользователю сразу).
* Версионирование схем: `schemaVersion: "1.0.0"` с возможностью миграций.
* Локальные координаты в **px** относительно подложки; хранить **масштаб/смещение** и dpi при необходимости.

# Подложки (этажи) — решение

Поддержать **оба варианта**, но **рекомендованный**: отдельный SVG на этаж.

* **Вариант А (рекомендуется):** один этаж = один SVG. Проще хранить размеры, трансформации, и облегчает рендер.

# Структура выходных файлов (экспорт)

```
/building/
  manifest.json              // описание здания/этажей
  floors/
    floor-1.svg
    floor-2.svg
  data/
    graph.json               // вершины/дуги + межэтажные коннекторы
    pois.json                // все POI с метаданными
    beacons.json             // точки маяков (ESP32/iBeacon)
```

*Альтернатива:* единый `map.json` с теми же разделами; допускай флаг экспорта в один файл.

# Модель данных — ключевые сущности

## 1) manifest.json

* Идентификатор здания, список этажей, размеры подложек и трансформации.
* Пример:

```json
{
  "schemaVersion": "1.0.0",
  "buildingId": "bldg_001",
  "name": "ТЦ «Вектор»",
  "floors": [
    { "floorId": "F1", "name": "Этаж 1", "svgPath": "floors/floor-1.svg", "width": 3000, "height": 2000 },
    { "floorId": "F2", "name": "Этаж 2", "svgPath": "floors/floor-2.svg", "width": 3000, "height": 2000 }
  ],
  "pixelToMeter": 0.0025
}
```

## 2) graph.json

* **Вершины (nodes)**: точки графа, включая все POI как вершины.
* **Дуги (edges)**: ориентированные или неориентированные сегменты для навигации.
* Признак отключения дуги для исключения из маршрутизации.
* Межэтажная навигация: **коннекторы** (лифт/лестница) связывают вершины **разных этажей** через общий `connectorGroupId`.

```json
{
  "schemaVersion": "1.0.0",
  "nodes": [
    { "nodeId": "n_100", "floorId": "F1", "x": 1250, "y": 480, "type": "waypoint" },
    { "nodeId": "n_101", "floorId": "F1", "x": 1320, "y": 480, "type": "poi", "poiId": "p_21" },
    { "nodeId": "n_stair_F1", "floorId": "F1", "x": 400, "y": 900, "type": "connector", "connectorType": "stairs", "connectorGroupId": "stair_A" },
    { "nodeId": "n_stair_F2", "floorId": "F2", "x": 420, "y": 920, "type": "connector", "connectorType": "stairs", "connectorGroupId": "stair_A" }
  ],
  "edges": [
    { "edgeId": "e_1", "a": "n_100", "b": "n_101", "enabled": true, "weight": { "distance": 70, "time": 8 }, "access": { "wheelchair": true } },
    { "edgeId": "e_2", "a": "n_stair_F1", "b": "n_stair_F2", "enabled": true, "interFloor": true, "connectorGroupId": "stair_A", "weight": { "time": 25, "stairPenalty": 15 } },
    { "edgeId": "e_3", "a": "n_100", "b": "n_stair_F1", "enabled": false, "reason": "ремонт" }
  ],
  "routingDefaults": { "undirected": true, "preferAccessible": false }
}
```

### Правила/валидация для графа

* Удаление вершины ⇒ каскадное удаление всех инцидентных дуг.
* Дуга валидна, только если оба конца существуют и на совместимых этажах (или помечена `interFloor`).
* `connectorGroupId` обязателен для `connector`-вершин; межэтажные дуги должны ссылаться на него.
* Рекомендуемые веса дуг: `distance` (м), `time` (с), опции для доступности (`stairPenalty`, `elevatorWait`).
* Доп. атрибуты для доступности: `access.wheelchair`, `access.stroller`.

## 3) pois.json

* Метаданные для карточек POI (название, описание, категория и т.д.).
* Категория выбирается из **заранее подготовленного справочника**, чтобы мобильное приложение могло отрисовать **иконку по categoryKey**.
* Могут отсутствовать параметры; названия могут повторяться.

```json
{
  "schemaVersion": "1.0.0",
  "categories": [
    { "key": "store", "title": "Магазин" },
    { "key": "wc", "title": "Туалет" },
    { "key": "stairs", "title": "Лестница" },
    { "key": "elevator", "title": "Лифт" },
    { "key": "exit", "title": "Выход" }
  ],
  "pois": [
    {
      "poiId": "p_21",
      "floorId": "F1",
      "title": "Кофейня «Боб»",
      "description": "Эспрессо, десерты",
      "categoryKey": "store",
      "phones": ["+7 999 123-45-67", "+7 999 222-33-11"],
      "website": "https://coffee.example",
      "hours": {
        "mon": [{"open": "08:00", "close": "20:00"}],
        "tue": [{"open": "08:00", "close": "20:00"}],
        "wed": [{"open": "08:00", "close": "20:00"}],
        "thu": [{"open": "08:00", "close": "20:00"}],
        "fri": [{"open": "08:00", "close": "22:00"}],
        "sat": [{"open": "10:00", "close": "22:00"}],
        "sun": []
      },
      "tags": ["кофе", "десерты"]
    }
  ]
}
```

## 4) beacons.json (ESP32/iBeacon задел, без реализации позиционирования сейчас)

* Маяки размещаются **вручную** и **не привязаны к конкретному POI**.
* Для ESP32 в режиме iBeacon сохранить `uuid/major/minor/txPower`, MAC опционален.

```json
{
  "schemaVersion": "1.0.0",
  "beacons": [
    {
      "beaconId": "b_001",
      "floorId": "F1",
      "x": 850,
      "y": 620,
      "ibeacon": {
        "uuid": "E2C56DB5-DFFB-48D2-B060-D0F5A71096E0",
        "major": 1,
        "minor": 101,
        "txPower": -59
      },
      "notes": "Возле эскалатора"
    }
  ]
}
```

# Веб-редактор — функционал (MVP)

* **Загрузка подложек**: один/несколько SVG; предпросмотр размера и dpi.
* **Инструменты:**

  * Добавить/переместить/удалить **вершины** (waypoint/poi/connector).
  * Добавить/удалить **дуги**; переключатель `enabled` (YES/NO), поле `reason`.
  * **POI-панель**: редактирование всех полей, выбор категории из справочника, валидация телефонов/сайта/часов.
  * **Коннекторы этажей**: у вершин типа `connector` задавать `connectorGroupId` и `connectorType` (stairs/elevator/escalator).
  * **Снэппинг** к сетке/углам; масштаб и панорамирование.
  * **Поиск/фильтр** по POI/категориям/этаже.
  * **Undo/Redo**, множественное выделение, горячие клавиши.
  * **Валидация в реальном времени** (см. правила выше).
* **CRUD и каскады**: удаление вершины ⇒ удаление связанных дуг, предупреждение с подсчётом влияния.
* **Экспорт/импорт**: `manifest.json`, `graph.json`, `pois.json`, `beacons.json` + SVG; ZIP-пакет.
* **Справочники**: `categories` редактируемые в UI (чтобы мобилка рисовала иконки по `categoryKey`).

# Требования к UX/валидации

* Не допускай `edge` без существующих `nodeId`.
* Все `poiId` должны иметь соответствующую вершину `type:"poi"` в `graph.nodes` (и наоборот — POI без вершины недопустим).
* Межэтажные дуги только между `connector`-вершинами с одинаковым `connectorGroupId`.
* Предупреждение, если вершина находится **за пределами** размеров подложки этажа.
* Проверка дубликатов `Id` и референсов.
* При переносе вершины на другой этаж — запрет или явная операция «переместить на этаж F2».

# Улучшения, которые прошу реализовать

* **Слои видимости**: переключать видимость этажей/POI/маяков/графа.
* **Автогенерация ребер по клику-маршруту** (рисую путь — система ставит точки и дуги).
* **Пакетное отключение/включение дуг** по тегам (например, «ремонт»).
* **Экспорт мини-превью** (PNG) каждого этажа для документации.
* **Встроенная проверка связности графа** и отчёт об «изолированных» вершинах.
* **Режим доступности**: генерация флагов `access.wheelchair` и подсказок по альтернативным путям (лифт vs. лестница).
* **Локализация** названий/описаний POI (поддержка `title_locales`, `description_locales`).

# Конкретные артефакты на выход

1. **Готовые JSON-схемы** для `manifest.json`, `graph.json`, `pois.json`, `beacons.json` (draft-07+), с примерами валидных документов.
2. **ТЗ на веб-редактор** (список юзерсторий, сценариев, горячих клавиш).
3. **Тест-чеклист валидации** (минимум 20 проверок).
4. **Набор примерных файлов** (2 этажа, 5–8 POI, 10–15 вершин, межэтажные связи, 2–3 маяка).
5. **Описание контракта** чтения данных в мобильном приложении (что обязательно, как обрабатывать отключённые дуги, как маппить категории в иконки).

# Допущения (если что-то спорно — выбери и зафиксируй)

* Координаты — в пикселях, начало в левом верхнем углу, ось Y вниз.
* Граф — **неориентированный** по умолчанию (`routingDefaults.undirected=true`).
* Дистанции и время могут высчитываться на стороне мобилки по координатам; для гибкости оставляем поля в `weight`.
* SVG используется **только как фон**; никаких текстов/иконок POI в SVG.

# Просьба к тебе (GPT-5)

1. Сгенерируй **JSON-схемы** для четырёх файлов и **валидные примеры**.
2. Сформируй **подробное ТЗ** на веб-редактор (UI/UX/валидация).
3. Подготовь **ZIP-структуру экспорта** (псевдосодержимое) и инструкции по импорту/экспорту.
4. Дай **чеклист тестов** (валидация и сценарии редактирования).
5. Опиши **модель межэтажных коннекторов** и правила построения графа с ними.
6. Приведи **миграционные заметки** на будущее (например, как добавить лифтовые приоритеты без ломки схемы).


Реализуй это в формате чтобы мог выбрать пункт создать новую схему, и она открывало оно редактора и сохраняла изменения позволяя в последствии изменить схему при необходимости, и была кнопка экспорта для скачивания файла и позволяло загружать свои SVG для каждого этажа

### Code Generation Prompt

> Build a professional indoor map editor web application for creating and managing interactive indoor navigation maps. The application should include: a project management dashboard with the ability to create/edit/delete map projects; a visual map editor with canvas-based editing for nodes, edges, POI placement, and floor management; support for multi-floor buildings with SVG floor plan uploads; inter-floor connectors (stairs, elevators, escalators); comprehensive POI management with categories, hours, contacts; graph validation and consistency checking; export/import functionality for standardized JSON format (manifest.json, graph.json, pois.json, beacons.json); and BLE beacon placement for future positioning integration.

The app has been tailored to work with your existing Cosmic content structure and includes all the features requested above.

## Technologies

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Cosmic CMS** - Headless CMS for content management
- **Canvas API** - Visual map editor
- **JSZip** - Export/import functionality

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- A Cosmic account with a bucket
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd indoor-map-editor
```

2. Install dependencies:
```bash
bun install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Cosmic credentials:
```env
COSMIC_BUCKET_SLUG=your-bucket-slug
COSMIC_READ_KEY=your-read-key
COSMIC_WRITE_KEY=your-write-key
```

4. Run the development server:
```bash
bun dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Cosmic SDK Examples

### Fetching Projects
```typescript
import { cosmic } from '@/lib/cosmic'

export async function getProjects() {
  try {
    const response = await cosmic.objects
      .find({ type: 'map-projects' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at'])
      .depth(1)
    
    return response.objects as MapProject[]
  } catch (error) {
    if (error.status === 404) {
      return []
    }
    throw error
  }
}
```

### Creating a Project
```typescript
export async function createProject(data: CreateProjectData) {
  const response = await cosmic.objects.insertOne({
    type: 'map-projects',
    title: data.title,
    metadata: {
      building_name: data.buildingName,
      description: data.description,
      manifest: JSON.stringify(data.manifest),
      graph_data: JSON.stringify(data.graphData),
      pois_data: JSON.stringify(data.poisData),
      beacons_data: JSON.stringify(data.beaconsData)
    }
  })
  
  return response.object
}
```

### Updating Project Data
```typescript
export async function updateProject(id: string, data: Partial<MapProject>) {
  await cosmic.objects.updateOne(id, {
    metadata: {
      manifest: data.metadata?.manifest,
      graph_data: data.metadata?.graph_data,
      pois_data: data.metadata?.pois_data,
      beacons_data: data.metadata?.beacons_data
    }
  })
}
```

## Cosmic CMS Integration

This application uses Cosmic CMS to store:

### Content Types

**Map Projects** (`map-projects`)
- `building_name` (text) - Building name
- `description` (textarea) - Project description
- `manifest` (json) - Building manifest data
- `graph_data` (json) - Navigation graph data
- `pois_data` (json) - Points of interest data
- `beacons_data` (json) - Beacon placement data

**Floors** (`floors`)
- `floor_name` (text) - Floor identifier
- `floor_number` (number) - Floor level
- `svg_file` (file) - Floor plan SVG
- `width` (number) - Floor width in pixels
- `height` (number) - Floor height in pixels
- `project` (object) - Link to parent project

**POI Categories** (`poi-categories`)
- `category_key` (text) - Unique category identifier
- `category_title` (text) - Display name
- `icon` (file) - Category icon
- `color` (text) - Category color

## Deployment Options

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/indoor-map-editor)

1. Click the button above
2. Add your Cosmic environment variables:
   - `COSMIC_BUCKET_SLUG`
   - `COSMIC_READ_KEY`
   - `COSMIC_WRITE_KEY`
3. Deploy!

### Deploy to Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/yourusername/indoor-map-editor)

1. Click the button above
2. Add your Cosmic environment variables in Netlify dashboard
3. Deploy!

## Project Structure

```
indoor-map-editor/
├── app/
│   ├── page.tsx                 # Dashboard (project list)
│   ├── editor/[id]/page.tsx     # Map editor
│   ├── api/
│   │   ├── projects/route.ts    # Projects API
│   │   └── export/route.ts      # Export API
│   └── layout.tsx
├── components/
│   ├── MapCanvas.tsx            # Canvas editor component
│   ├── FloorPanel.tsx           # Floor management
│   ├── ToolPanel.tsx            # Editor tools
│   ├── POIPanel.tsx             # POI management
│   ├── NodeInspector.tsx        # Node properties
│   ├── ProjectCard.tsx          # Project list item
│   └── CosmicBadge.tsx          # Cosmic badge
├── lib/
│   ├── cosmic.ts                # Cosmic SDK setup
│   ├── validation.ts            # Data validation
│   └── export.ts                # Export utilities
├── types.ts                     # TypeScript definitions
└── schemas/                     # JSON schemas
    ├── manifest.schema.json
    ├── graph.schema.json
    ├── pois.schema.json
    └── beacons.schema.json
```

## Features Guide

### Creating a New Project

1. Click "Создать новую схему" on the dashboard
2. Fill in building name and description
3. Add floors and upload SVG floor plans
4. Click "Создать проект"

### Editor Tools

- **Waypoint Tool**: Place navigation waypoints
- **POI Tool**: Add points of interest
- **Connector Tool**: Add inter-floor connectors (stairs, elevators)
- **Edge Tool**: Connect nodes with navigation edges
- **Select Tool**: Select and edit existing elements

### Floor Management

- Switch between floors using the floor panel
- Upload new SVG floor plans
- Adjust floor dimensions
- Toggle floor visibility

### POI Management

- Create POI with detailed metadata
- Assign categories from predefined list
- Set opening hours, contact info, and descriptions
- Link POI to navigation nodes

### Export/Import

**Export**: Click "Экспорт" to download a ZIP file containing:
- `manifest.json` - Building configuration
- `graph.json` - Navigation graph
- `pois.json` - Points of interest
- `beacons.json` - Beacon data
- `floors/` - SVG floor plans

**Import**: Use the import function to load existing projects

### Validation

The editor performs real-time validation:
- Edges must connect existing nodes
- POI must have corresponding nodes
- Inter-floor connectors require matching connectorGroupId
- Nodes must be within floor boundaries
- No duplicate IDs allowed

## Data Formats

### Manifest Structure
```json
{
  "schemaVersion": "1.0.0",
  "buildingId": "bldg_001",
  "name": "Building Name",
  "floors": [...],
  "pixelToMeter": 0.0025
}
```

### Graph Structure
```json
{
  "schemaVersion": "1.0.0",
  "nodes": [...],
  "edges": [...],
  "routingDefaults": {
    "undirected": true,
    "preferAccessible": false
  }
}
```

### POI Structure
```json
{
  "schemaVersion": "1.0.0",
  "categories": [...],
  "pois": [...]
}
```

### Beacon Structure
```json
{
  "schemaVersion": "1.0.0",
  "beacons": [...]
}
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own purposes.

## Support

For questions or issues, please open an issue on GitHub or contact support.

---

Built with [Cosmic](https://www.cosmicjs.com) - The Headless CMS for Modern Applications

<!-- README_END -->
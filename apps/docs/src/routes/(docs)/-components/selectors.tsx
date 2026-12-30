import { Blocks, Tag } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  type DocsFramework,
  type DocsVersion,
  getDefaultVersion,
  getStatusLabel,
  getVersionIds,
} from '@/routes/(docs)/-utils/registry'

const frameworkLogos: Record<string, string> = {
  react: 'react',
  vue: 'vue',
  svelte: 'svelte',
  angular: 'angular',
  preact: 'preact',
  solid: 'solid',
  'solid-js': 'solid',
  qwik: 'qwik',
  javascript: 'javascript',
  vanilla: 'javascript',
  agnostic: 'javascript',
  core: 'javascript',
}

function resolveFrameworkPresentation(frameworkId: string, framework: DocsFramework) {
  const id = frameworkId.toLowerCase()
  const title = framework.title.toLowerCase()
  const isVanilla =
    id === 'agnostic' ||
    id === 'core' ||
    id === 'vanilla' ||
    title === 'agnostic' ||
    title === 'core' ||
    title === 'vanilla'

  if (isVanilla) {
    return { title: 'Vanilla', logo: 'javascript' }
  }

  return {
    title: framework.title,
    logo: frameworkLogos[id] ?? null,
  }
}

function FrameworkValue({
  frameworkId,
  framework,
}: {
  frameworkId: string
  framework: DocsFramework
}) {
  const presentation = resolveFrameworkPresentation(frameworkId, framework)

  return (
    <span className="flex items-center gap-2">
      {presentation.logo ? (
        <img
          src={`/brand/frameworks/${presentation.logo}.svg`}
          alt=""
          aria-hidden="true"
          className="size-4 shrink-0"
          width={16}
          height={16}
        />
      ) : (
        <Blocks aria-hidden="true" className="size-4 shrink-0 text-fd-muted-foreground" />
      )}
      <span>{presentation.title}</span>
    </span>
  )
}

function VersionValue({ version }: { version: DocsVersion }) {
  return (
    <span className="flex w-full items-center gap-2">
      <Tag aria-hidden="true" className="size-4 shrink-0 text-fd-muted-foreground" />
      <span>{version.label}</span>
      <Badge
        variant={
          version.status === 'current'
            ? 'default'
            : version.status === 'previous'
              ? 'secondary'
              : 'outline'
        }
        className={
          version.status === 'current'
            ? 'ml-auto bg-fd-primary/10 text-fd-primary'
            : 'ml-auto border-fd-border bg-fd-muted text-fd-muted-foreground'
        }
      >
        {getStatusLabel(version.status)}
      </Badge>
    </span>
  )
}

type SelectorsProps = {
  frameworks: Record<string, DocsFramework>
  frameworkId: string
  versionId: string
  onSwitch: (frameworkId: string, versionId: string) => void
}

export function Selectors({ frameworks, frameworkId, versionId, onSwitch }: SelectorsProps) {
  const framework = frameworks[frameworkId]
  const version = framework.versions[versionId]
  const frameworkIds = Object.keys(frameworks).sort()
  const versionIds = getVersionIds(framework)

  return (
    <div className="flex flex-col gap-2 pb-2">
      <Select
        readOnly={frameworkIds.length === 1}
        value={frameworkId}
        items={frameworkIds.map((id) => ({
          value: id,
          label: resolveFrameworkPresentation(id, frameworks[id]).title,
        }))}
        onValueChange={(value) => {
          const selected = value && Object.hasOwn(frameworks, value) ? frameworks[value] : undefined

          if (selected && value) {
            onSwitch(
              value,
              Object.hasOwn(selected.versions, versionId) ? versionId : getDefaultVersion(selected),
            )
          }
        }}
      >
        <SelectTrigger
          aria-label="Framework"
          className="h-9 w-full border-fd-border bg-fd-background text-sm text-fd-foreground data-[size=default]:h-9"
        >
          <SelectValue>
            <FrameworkValue frameworkId={frameworkId} framework={framework} />
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          className="border border-fd-border bg-fd-popover p-1 text-fd-popover-foreground"
        >
          {frameworkIds.map((id) => (
            <SelectItem
              key={id}
              value={id}
              className="py-2 text-sm data-highlighted:bg-fd-accent data-highlighted:text-fd-accent-foreground"
            >
              <FrameworkValue frameworkId={id} framework={frameworks[id]} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={versionId}
        items={versionIds.map((id) => ({
          value: id,
          label: `${framework.versions[id].label} ${getStatusLabel(framework.versions[id].status)}`,
        }))}
        onValueChange={(value) => {
          if (value && Object.hasOwn(framework.versions, value)) {
            onSwitch(frameworkId, value)
          }
        }}
      >
        <SelectTrigger
          aria-label="Version"
          className="h-9 w-full border-fd-border bg-fd-background text-sm text-fd-foreground data-[size=default]:h-9"
        >
          <SelectValue>
            <VersionValue version={version} />
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          className="border border-fd-border bg-fd-popover p-1 text-fd-popover-foreground"
        >
          {versionIds.map((id) => (
            <SelectItem
              key={id}
              value={id}
              className="py-2 text-sm data-highlighted:bg-fd-accent data-highlighted:text-fd-accent-foreground"
            >
              <VersionValue version={framework.versions[id]} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

import { useMemo } from 'react'
import { KeyRound } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { Check } from 'lucide-react'

export default function Permissions() {
  const { data: permissions, loading, error, reload } = useAsyncData(() => api.list('permissions'))
  const { data: roles } = useAsyncData(() => api.list('roles'))

  const modules = useMemo(() => [...new Set((permissions || []).map((p) => p.module))], [permissions])

  if (error) {
    return <ErrorState title="Could not load permissions" description={error.message} onRetry={reload} />
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Permissions"
        description="Every action available in the system and the roles that can perform it"
        icon={KeyRound}
      />
      <div className="flex flex-col gap-4">
        {modules.map((module) => {
          const modulePerms = (permissions || []).filter((p) => p.module === module)
          return (
            <Panel key={module} title={module.charAt(0).toUpperCase() + module.slice(1)} noPadding>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-edge text-left">
                      <th className="px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-ink-3">Permission</th>
                      <th className="px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-ink-3">Code</th>
                      <th className="px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-ink-3">Description</th>
                      {(roles || []).map((r) => (
                        <th key={r.id} className="px-3 py-2.5 text-center text-xs font-medium uppercase tracking-wide text-ink-3">{r.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge">
                    {modulePerms.map((p) => (
                      <tr key={p.id} className="hover:bg-soft/50">
                        <td className="px-4 py-2.5 font-medium text-ink">{p.name}</td>
                        <td className="px-4 py-2.5">
                          <code className="rounded bg-soft px-1.5 py-0.5 text-xs text-ink-2">{p.code}</code>
                        </td>
                        <td className="px-4 py-2.5 text-ink-2">{p.description || '—'}</td>
                        {(roles || []).map((r) => {
                          const has = (r.permissions || []).includes(p.id)
                          return (
                            <td key={r.id} className="px-3 py-2.5 text-center">
                              {has ? (
                                <span className="inline-flex size-5 items-center justify-center rounded-full bg-success-500/15 text-success-600 dark:text-success-300">
                                  <Check className="size-3.5" aria-hidden="true" />
                                </span>
                              ) : (
                                <span className="inline-block size-3 rounded-full bg-soft" aria-hidden="true" />
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )
        })}
      </div>
    </div>
  )
}
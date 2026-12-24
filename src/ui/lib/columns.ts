import type { Task } from '../../shared/types'

export const COLUMNS = [
  { id: 'todo', name: 'To do', next: 'Begin', line: 'var(--edge)' },
  { id: 'work', name: 'In work', next: 'Give to check', line: 'var(--accent)' },
  { id: 'check', name: 'To check', next: 'Approve', line: '#b45309' },
  { id: 'done', name: 'Done', next: '', line: 'var(--green)' },
]
/** A column nobody knows any more is shown with what is to do, so that no task is ever out of sight. */
export const columnOf = (t: Pick<Task, 'column'>) => Math.max(0, COLUMNS.findIndex((c) => c.id === t.column))

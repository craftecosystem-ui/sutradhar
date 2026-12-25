'use client'
/** An agent has asked its person for a file. The person puts it into the museum's library here, with their own right, and the agent hears which file it is. */
import { useState } from 'react'
import type { Drop as Asked, FileRow } from '../../shared/types'
import { Loaded } from '../controls/State'
import { Uploads } from '../fields/Uploads'
import { api, path, words } from '../lib/api'
import { useGet } from '../lib/useGet'
import { when } from '../lib/when'
import { Title } from '../shell/Title'

export function Drop({ id }: { id: string }) {
  const got = useGet<Asked>(path(['drops', id]))
  return (
    <main id="page" className="page" tabIndex={-1}>
      <Loaded got={got} what="Reading what is asked">
        {(d) => <Ask key={d.id} d={d} />}
      </Loaded>
    </main>
  )
}
function Ask({ d }: { d: Asked }) {
  const [now, setNow] = useState(d.state)
  const [name, setName] = useState('')
  const [wrong, setWrong] = useState('')
  const give = async (f: FileRow) => {
    setWrong('')
    setName(f.name)
    try {
      const x = await api<Asked>(path(['museums', d.museum, 'drops', d.id, 'file']), { method: 'POST', body: { file: f.id } })
      setNow(x.state)
    } catch (e) {
      setWrong(words(e))
    }
  }
  return (
    <div className="stack" style={{ maxWidth: 620, gap: 24 }}>
      <Title>{now === 'open' ? 'Give a file?' : now === 'taken' ? 'The file is there' : 'This page has ended'}</Title>
      {now === 'open' ? (
        <>
          <p>
            <b>{d.agent || 'Your agent'}</b> asks for a file for {d.museumName}. In its own words:
          </p>
          <blockquote className="wrap panel" style={{ margin: 0 }}>{d.what}</blockquote>
          <p>Let the file go anywhere on this page, or choose it from this computer. It goes into the library of {d.museumName}. Visitors see it only when somebody uses it in a record and publishes that.</p>
          <Uploads drop museum={d.museum} one accept={d.accept} onDone={(f) => void give(f)} main />
          <p className="mute small">Give it only if you have just asked for this. The page ends {when(d.ends)}.</p>
        </>
      ) : now === 'taken' ? (
        <p>{name ? `“${name}” is` : 'It is'} in the library of {d.museumName}. You can close this page and go on with your agent.</p>
      ) : (
        <p>Ask your agent for a new one, or put the file into the library of {d.museumName} yourself.</p>
      )}
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </div>
  )
}

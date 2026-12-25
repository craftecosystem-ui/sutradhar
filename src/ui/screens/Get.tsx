'use client'
/** Something an agent took out for its person: the file is behind this person's own sign-in. */
import { Icon } from '../controls/icons'
import type { Export } from '../../shared/types'
import { Loaded } from '../controls/State'
import { path } from '../lib/api'
import { apiAt } from '../lib/base'
import { useGet } from '../lib/useGet'
import { size, when } from '../lib/when'
import { Title } from '../shell/Title'

export function Get({ id }: { id: string }) {
  const got = useGet<Export>(path(['exports', id]))
  return (
    <main id="page" className="page" tabIndex={-1}>
      <Loaded got={got} what="Looking for the file">
        {(x) => (
          <div className="stack" style={{ maxWidth: 620, gap: 24 }}>
            <Title>{x.state === 'ready' ? 'Your file is ready' : 'This file is no longer kept'}</Title>
            {x.state === 'ready' ? (
              <>
                <p className="wrap">
                  <b>{x.name}</b>, {size(x.size)}
                </p>
                <div>
                  <a className="btn main" href={apiAt(path(['exports', x.id, 'bytes']))} download={x.name}>
                    <Icon name="take" size={18} />
                    Download
                  </a>
                </div>
                <p className="mute small">Kept until {when(x.ends)}. Only you can open it.</p>
              </>
            ) : (
              <p>Ask your agent for it once more.</p>
            )}
          </div>
        )}
      </Loaded>
    </main>
  )
}

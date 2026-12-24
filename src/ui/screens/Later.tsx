import { Empty } from '../controls/State'
import { Title } from '../shell/Title'

/** A screen of the design that is not built yet says so, and offers nothing that would do nothing. */
export const Later = ({ name }: { name: string }) => (
  <>
    <Title>{name}</Title>
    <Empty title="This page is still being built">
      <p>It comes in one of the next steps. Nothing is lost: until then this is done in the museum’s own studio.</p>
    </Empty>
  </>
)

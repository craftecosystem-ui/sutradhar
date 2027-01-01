/** The fittings a museum puts up itself where no saved row has them: what its own opening (applyContent) adds to saved objects that hold none of them. */
import { SCENE_OBJECTS } from '../src/museum/config/objects'
import { applyContent } from '../src/museum/content/content'

// clay takes saved objects without this one for those of an older building, and would leave all its own in their place
const given = SCENE_OBJECTS.filter((o) => o.kind === 'spectacle')
applyContent({ objects: given })
export default { objects: SCENE_OBJECTS.filter((o) => !given.some((g) => g.id === o.id)).map((o) => o.id) }

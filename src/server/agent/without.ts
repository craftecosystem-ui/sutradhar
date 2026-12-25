/** Addresses an agent may ask that no tool asks, each with the reason. tests/server/tools.test.ts refuses any other. */
export const WITHOUT: Record<string, string> = {
  'GET /museums/:m/files/bytes/:folder/:name': 'The bytes themselves, on a computer without a store of its own. read_file gives a picture, and `url` leads here.',
  'PUT /museums/:m/files/bytes/:folder/:name': 'Where start_upload sends the bytes, on a computer without a store of its own.',
  'POST /museums/:m/controls/fill': 'copy_controls and propose_controls make the same proposals today, one place at a time; they are to be built on this.',
  'POST /controls/fill': 'For several museums at once: propose_controls does it for each.',
  'GET /museums/:m/controls/compare': 'compare_controls compares by itself today; it is to be built on this.',
  'GET /museums/:m/presets': 'Kept values under a name are for the screens.',
  'PUT /museums/:m/presets/:id': 'Kept values under a name are for the screens.',
  'GET /v1/museums/:id': 'Open to everybody, and holds no more than describe_museum and find_records.',
}
/** Shut to every agent though a museum's work needs them, with the reason; an agent does the step before. The test holds them shut. */
export const FOR_PEOPLE: Record<string, string> = {
  'POST /museums/:m/publish': 'A person decides what visitors see. An agent makes it ready with prepare_publication.',
  'POST /museums/:m/batches/:n/back': 'It changes what visitors see at once.',
  'DELETE /museums/:m/batches/:n': 'A person planned it, and a person calls it off.',
  'PUT /museums/:m/rules': 'These rules guard what agents make. An agent proposes others with wish_rules.',
  'PUT /museums/:m/readings/:type/:id/:lang': '“Read and right” is a person’s word that they have read it. From an agent it would mean nothing. reading_marks shows what is still to be read.',
}

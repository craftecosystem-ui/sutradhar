/** Addresses an agent may ask that no tool asks, each with the reason. tests/server/tools.test.ts refuses any other. */
export const WITHOUT: Record<string, string> = {
  'GET /museums/:m/files/bytes/:folder/:name': 'The bytes themselves, on a computer without a store of its own. read_file gives a picture, and `url` leads here.',
  'PUT /museums/:m/files/bytes/:folder/:name': 'Where start_upload sends the bytes, on a computer without a store of its own.',
  'GET /museums/:m/controls': 'New. Its tools (find_controls and what belongs to it) come next.',
  'GET /v1/museums/:id': 'Open to everybody, and holds no more than describe_museum and find_records.',
}

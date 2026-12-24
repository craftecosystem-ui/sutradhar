/** A photograph made small enough to be kept with a point: at most 1600 wide or high, as JPEG. Nothing of the camera's data stays in it. */
export async function photo(file: Blob, most = 1600): Promise<string> {
  let bmp: ImageBitmap
  try {
    bmp = await createImageBitmap(file)
  } catch {
    throw new Error('This file is not a picture that the browser can read.')
  }
  const k = Math.min(1, most / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k)
  c.height = Math.round(bmp.height * k)
  c.getContext('2d')?.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close()
  return c.toDataURL('image/jpeg', 0.85)
}

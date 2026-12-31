/** The item at `index`; fails the test when the list is shorter. */
export const nth = <T>(list: ArrayLike<T>, index: number): T => {
  const item = list[index]
  if (item === undefined) throw new Error(`No item at index ${index}`)
  return item
}

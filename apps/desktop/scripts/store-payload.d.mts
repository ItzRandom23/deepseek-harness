/** Find OPC-reserved payload paths that MakeAppx cannot address. @param root - unpacked payload directory. @returns reserved paths. */
export function findOpcReservedPaths(root: string): string[]

/** Remove the proven-unreferenced python-docx source template and reject any other OPC-reserved path. @param root - unpacked payload directory. @returns removed paths. */
export function prepareStoreAppxPayload(root: string): string[]

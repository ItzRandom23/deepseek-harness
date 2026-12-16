/** The official brand name is a proper product name in every locale. */
export const en = {
  brandName: 'Turbo Agent',
}

/** Chinese strings (same keys as {@link en}). */
export const zh: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
}

/** Japanese strings (same keys as {@link en}). */
export const ja: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
}

/** Spanish strings (same keys as {@link en}). */
export const es: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
}

/** French strings (same keys as {@link en}). */
export const fr: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
}

/** German strings (same keys as {@link en}). */
export const de: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
}

/** Russian strings (same keys as {@link en}). */
export const ru: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
}

/** Portuguese strings (same keys as {@link en}). */
export const pt: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
}

/** The brand.official namespace key union. */
export type BrandOfficialKey = keyof typeof en

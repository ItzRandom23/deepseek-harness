/** The official brand name is a proper product name in every locale. */
export const en = {
  brandName: 'Turbo Agent',
  homeAnimationTitle: 'Home animation',
  homeAnimationDescription: 'Show the subtle bolt intro on the new-session screen.',
}

/** Chinese strings (same keys as {@link en}). */
export const zh: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
  homeAnimationTitle: '主页动画',
  homeAnimationDescription: '在新会话页面显示轻微的闪电开场动画。',
}

/** Japanese strings (same keys as {@link en}). */
export const ja: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
  homeAnimationTitle: 'ホームアニメーション',
  homeAnimationDescription: '新しいセッション画面に控えめなボルトのイントロを表示します。',
}

/** Spanish strings (same keys as {@link en}). */
export const es: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
  homeAnimationTitle: 'Animación de inicio',
  homeAnimationDescription: 'Muestra la sutil animación de introducción del rayo en la pantalla de nueva sesión.',
}

/** French strings (same keys as {@link en}). */
export const fr: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
  homeAnimationTitle: 'Animation d’accueil',
  homeAnimationDescription: 'Affiche la légère animation d’introduction de l’éclair sur l’écran de nouvelle session.',
}

/** German strings (same keys as {@link en}). */
export const de: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
  homeAnimationTitle: 'Startanimation',
  homeAnimationDescription: 'Zeigt die dezente Blitz-Intro auf dem Bildschirm für neue Sitzungen.',
}

/** Russian strings (same keys as {@link en}). */
export const ru: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
  homeAnimationTitle: 'Анимация главной страницы',
  homeAnimationDescription: 'Показывать лёгкую анимацию молнии на экране новой сессии.',
}

/** Portuguese strings (same keys as {@link en}). */
export const pt: { [Key in keyof typeof en]: string } = {
  brandName: 'Turbo Agent',
  homeAnimationTitle: 'Animação da página inicial',
  homeAnimationDescription: 'Mostrar a introdução sutil do raio na tela de nova sessão.',
}

/** The brand.official namespace key union. */
export type BrandOfficialKey = keyof typeof en

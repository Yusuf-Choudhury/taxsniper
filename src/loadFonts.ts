const base = import.meta.env.BASE_URL

const faces: Array<{ family: string; weight: number; file: string }> = [
  { family: 'TWK Lausanne', weight: 300, file: 'TWKLausanne-300.woff2' },
  { family: 'TWK Lausanne', weight: 350, file: 'TWKLausanne-350.woff2' },
  { family: 'TWK Lausanne', weight: 400, file: 'TWKLausanne-400.woff2' },
  { family: 'TWK Lausanne', weight: 700, file: 'TWKLausanne-700.woff2' },
  { family: 'IBM Plex Mono', weight: 400, file: 'ibm-plex-mono-400.woff2' },
  { family: 'IBM Plex Mono', weight: 500, file: 'ibm-plex-mono-500.woff2' },
]

export function loadFonts(): void {
  if (document.getElementById('taxsniper-font-faces')) return
  const rules = faces
    .map(
      (f) =>
        `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${f.weight};font-display:swap;src:url('${base}fonts/${f.file}') format('woff2');}`,
    )
    .join('')
  const style = document.createElement('style')
  style.id = 'taxsniper-font-faces'
  style.textContent = rules
  document.head.appendChild(style)
}
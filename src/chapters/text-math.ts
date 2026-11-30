// Folosit de teste: găsește calculele scrise în texte („(10 + 4) : 2 = 7”) și le evaluează.

export function chains(html: string): { text: string; values: number[] }[] {
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const part = String.raw`[\d(√](?:[\d\s+−·:()²°√]|,(?=\d))*`;
  const re = new RegExp(`${part}(?:=\\s*${part})+`, 'g');
  return [...plain.matchAll(re)].map(([text]) => ({
    text,
    values: text.split('=').map((side) => {
      const js = side
        .replace(/°/g, '')
        .replace(/,/g, '.')
        .replace(/²/g, '**2')
        .replace(/√\s*(\d+)/g, 'Math.sqrt($1)')
        .replace(/−/g, '-')
        .replace(/·/g, '*')
        .replace(/:/g, '/');
      return Function(`"use strict"; return (${js});`)() as number;
    }),
  }));
}

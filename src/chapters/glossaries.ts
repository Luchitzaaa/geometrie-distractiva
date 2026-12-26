// Toate glosarele, adăugate o singură dată în glosarul comun. Se descarcă împreună cu primul capitol deschis.
import { addGlossary, type GlossEntry } from '../core/glossary';
import { TRAPEZ_GLOSSARY } from './trapez/glossary';
import { TRIUNGHI_GLOSSARY } from './triunghi/glossary';
import { PARALELOGRAM_GLOSSARY } from './paralelogram/glossary';
import { DREPTUNGHI_GLOSSARY } from './dreptunghi-patrat/glossary';
import { CERC_GLOSSARY } from './cerc/glossary';
import { ASEMANARE_GLOSSARY } from './asemanare/glossary';
import { METRICE_GLOSSARY } from './relatii-metrice/glossary';
import { REALE_GLOSSARY } from './numere-reale/glossary';
import { ECUATII_GLOSSARY } from './ecuatii/glossary';
import { DATE_GLOSSARY } from './date/glossary';
import { TERMENI_COMUNI } from './termeni-comuni';

export const GLOSSARIES: GlossEntry[][] = [
  TRIUNGHI_GLOSSARY,
  PARALELOGRAM_GLOSSARY,
  DREPTUNGHI_GLOSSARY,
  TRAPEZ_GLOSSARY,
  CERC_GLOSSARY,
  ASEMANARE_GLOSSARY,
  METRICE_GLOSSARY,
  REALE_GLOSSARY,
  ECUATII_GLOSSARY,
  DATE_GLOSSARY,
  TERMENI_COMUNI,
];

for (const list of GLOSSARIES) addGlossary(list);

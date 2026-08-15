import type { NoInfer, ReactNode } from "react";
import { Card, Page, Table, Td, Th, Toolbar, Tr } from "./blocks";
import { StatusBadge, dateFr, usd } from "./primitives";

export type Col<T> = {
  titre: string;
  rendu: (row: T, index: number) => ReactNode;
  className?: string;
};

export const col = {
  texte: <T,>(titre: string, get: (r: T) => ReactNode, cls?: string): Col<T> => ({
    titre,
    rendu: (r) => get(r),
    ...(cls ? { className: cls } : {}),
  }),
  badge: <T,>(titre: string, get: (r: T) => string): Col<T> => ({
    titre,
    rendu: (r) => <StatusBadge value={get(r)} />,
  }),
  date: <T,>(titre: string, get: (r: T) => string): Col<T> => ({
    titre,
    rendu: (r) => <span className="num text-muted-foreground">{dateFr(get(r))}</span>,
  }),
  argent: <T,>(titre: string, get: (r: T) => number, suffixe = ""): Col<T> => ({
    titre,
    rendu: (r) => (
      <span className="num whitespace-nowrap font-semibold">
        {usd(get(r))}
        {suffixe && <span className="text-[11px] font-normal text-muted-foreground">{suffixe}</span>}
      </span>
    ),
  }),
};

export function TableCard<T extends { id?: string }>({
  titre,
  sousTitre,
  colonnes,
  lignes,
  recherche,
  action,
  filtres,
  ligneClass,
}: {
  titre: string;
  sousTitre?: string;
  lignes: T[];
  colonnes: Col<NoInfer<T>>[];
  recherche?: string;
  action?: ReactNode;
  filtres?: ReactNode;
  ligneClass?: (row: NoInfer<T>) => string | undefined;
}) {
  return (
    <Card titre={titre} sousTitre={sousTitre} action={action}>
      {recherche && <Toolbar placeholder={recherche}>{filtres}</Toolbar>}
      <Table>
        <thead>
          <tr>
            {colonnes.map((c) => (
              <Th key={c.titre}>{c.titre}</Th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((row, i) => (
            <Tr key={row.id ?? i} className={ligneClass?.(row)}>
              {colonnes.map((c) => (
                <Td key={c.titre} className={c.className}>
                  {c.rendu(row, i)}
                </Td>
              ))}
            </Tr>
          ))}
        </tbody>
      </Table>
    </Card>
  );
}

export { Page };

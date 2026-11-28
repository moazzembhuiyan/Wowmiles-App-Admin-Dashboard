export type TermRow = { label: string; sub: string; value: string };

export type TermGroup = { title: string; subtitle?: string; rows: TermRow[] };

export type AgreementData = {
  termGroups: TermGroup[];
  contractGroup: TermGroup;
  documentUrl: string;
  version: number;
};

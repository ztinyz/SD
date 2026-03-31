export interface Machinery {
  id: string;
  type: string;
  brand: string;
  model: string;
  output: number;
}

export type CreateMachineryDto = Omit<Machinery, 'id'>;
export type UpdateMachineryDto = Omit<Machinery, 'id'>;

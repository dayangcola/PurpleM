export interface BirthHourOption {
  index: number;
  label: string;
  branch: string;
  hour: number;
}

export const BIRTH_HOURS: BirthHourOption[];
export function hourToTimeIndex(hour: number): number;

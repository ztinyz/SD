import { Machinery } from './machinery.model';
import { Meeting } from './meeting.model';

export type PersonType = 'WORKER' | 'MANAGER';

export interface Person {
  id: string;
  name: string;
  age: number;
  email: string;
  password: string;
  type: PersonType;
  supervisedMachinery?: Machinery[];
  managedMeetings?: Meeting[];
}

export type CreatePersonDto = Omit<Person, 'id'>;
export type UpdatePersonDto = Omit<Person, 'id'>;

export type PersonPatchDto = Partial<
  Pick<Person, 'name' | 'age' | 'email' | 'password' | 'type'>
>;


export interface Meeting {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

export type CreateMeetingDto = Omit<Meeting, 'id'>;
export type UpdateMeetingDto = Omit<Meeting, 'id'>;

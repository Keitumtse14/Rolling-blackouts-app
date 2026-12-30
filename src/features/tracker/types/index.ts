
export type Area = {
  id: string;
  name: string;
  region?: string;
};

export type ApiArea = {
  id: string;
  name: string;
  region?: string;
};

export type StageStatus = {
  stage: number;
  stage_updated: string;
};

export type ScheduleEvent = {
  start: string;
  end: string;
  note?: string;
};

export type Schedule = {
  events: ScheduleEvent[];
};

export type StageTheme = {
  name: string;
  light: [string, string, string];
  dark: [string, string, string];
};

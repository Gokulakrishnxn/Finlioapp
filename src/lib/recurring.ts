export const FREQ_LABEL = { weekly: "Every week", monthly: "Every month", quarterly: "Every 3 months", yearly: "Every year" } as const;
export type Freq = keyof typeof FREQ_LABEL;

export type ChildProfile = {
  readonly id: string;
  readonly parentUserId: string;
  readonly displayName: string;
  readonly birthYear: number | null;
  readonly avatarColor: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type ParentalSettings = {
  readonly id: string;
  readonly childProfileId: string;
  readonly volumeLimitPercent: number;
  readonly sleepTimerMinutes: number | null;
  readonly dailyListeningLimitMinutes: number | null;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type CreateChildProfileInput = {
  readonly displayName: string;
  readonly birthYear?: number | null;
  readonly avatarColor?: string | null;
};

export type UpdateParentalSettingsInput = {
  readonly volumeLimitPercent?: number;
  readonly sleepTimerMinutes?: number | null;
  readonly dailyListeningLimitMinutes?: number | null;
};

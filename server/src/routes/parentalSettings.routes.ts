import { Router } from "express";
import { getRequiredUserId } from "../middleware/requireAuth";
import { getParentalSettings, updateParentalSettings } from "../services/parentalSettings.service";

type ChildIdParams = {
  readonly childId: string;
};

export const parentalSettingsRouter = Router({ mergeParams: true });

parentalSettingsRouter.get<ChildIdParams>("/", async (req, res) => {
  const parentUserId = getRequiredUserId(req);
  const settings = await getParentalSettings(parentUserId, req.params.childId);

  if (!settings) {
    res.status(404).json({ error: "Child profile not found" });
    return;
  }

  res.json(settings);
});

parentalSettingsRouter.patch<ChildIdParams>("/", async (req, res) => {
  const parentUserId = getRequiredUserId(req);
  const { volumeLimitPercent, sleepTimerMinutes, dailyListeningLimitMinutes } = req.body ?? {};

  const settings = await updateParentalSettings(parentUserId, req.params.childId, {
    volumeLimitPercent,
    sleepTimerMinutes,
    dailyListeningLimitMinutes,
  });

  if (!settings) {
    res.status(404).json({ error: "Child profile not found" });
    return;
  }

  res.json(settings);
});

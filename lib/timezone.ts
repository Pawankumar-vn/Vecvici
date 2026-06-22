export function getStartOfPeriodInUTC(period: "day" | "week" | "month", timezone: string): Date {
  const now = new Date();
  
  // Format current date to the target timezone
  const tzString = now.toLocaleString("en-US", { timeZone: timezone });
  const tzDate = new Date(tzString);
  const tzStart = new Date(tzDate);
  
  if (period === "day") {
    tzStart.setHours(0, 0, 0, 0);
  } else if (period === "week") {
    tzStart.setDate(tzDate.getDate() - tzDate.getDay());
    tzStart.setHours(0, 0, 0, 0);
  } else if (period === "month") {
    tzStart.setDate(1);
    tzStart.setHours(0, 0, 0, 0);
  }
  
  const diff = tzDate.getTime() - now.getTime();
  return new Date(tzStart.getTime() - diff);
}

export function getMidnightInTimezone(date: Date, timezone: string): Date {
  const tzString = date.toLocaleString("en-US", { timeZone: timezone });
  const tzDate = new Date(tzString);
  const tzMidnight = new Date(tzDate);
  tzMidnight.setHours(0, 0, 0, 0);
  
  const diff = tzDate.getTime() - date.getTime();
  return new Date(tzMidnight.getTime() - diff);
}

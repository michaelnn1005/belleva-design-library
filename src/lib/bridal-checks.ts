// Small checks shared by the bridal form (browser) and its server function.

/** A number we can text: at least 10 digits (area code included), however it is written. */
export function isTextablePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "").length;
  return digits >= 10 && digits <= 15;
}

/** Today's date in Denton as YYYY-MM-DD, the format date inputs use. */
export function todayInDenton(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());
}

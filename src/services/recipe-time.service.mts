function validateMinutes(minutes: number, field: string): void {
   if (!Number.isSafeInteger(minutes) || minutes < 0) {
      throw new RangeError(`${field} must be a non-negative whole number of minutes.`);
   }
}

export function calculateTotalTime(
   prepTimeMinutes: number,
   cookTimeMinutes: number,
): number {
   validateMinutes(prepTimeMinutes, "prepTimeMinutes");
   validateMinutes(cookTimeMinutes, "cookTimeMinutes");

   const totalTimeMinutes = prepTimeMinutes + cookTimeMinutes;
   validateMinutes(totalTimeMinutes, "totalTimeMinutes");

   return totalTimeMinutes;
}

export function formatTimeInHoursAndMinutes(totalTimeMinutes: number): string {
   validateMinutes(totalTimeMinutes, "totalTimeMinutes");

   const hours = Math.floor(totalTimeMinutes / 60);
   const minutes = totalTimeMinutes % 60;

   if (totalTimeMinutes <= 60) {
      return `${totalTimeMinutes} ${totalTimeMinutes === 1 ? "minute" : "minutes"}`;
   }

   const hourText = `${hours} ${hours === 1 ? "hour" : "hours"}`;
   if (minutes === 0) {
      return hourText;
   }

   const minuteText = `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
   return `${hourText}, ${minuteText}`;
}

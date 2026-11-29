import { SITE } from "@/config/site";

const WEEKDAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

// Dia da semana e hora no fuso da loja (Brasília), independente do fuso do aparelho do cliente.
function storeClock(date, timeZone) {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(date);
    const get = (t) => parts.find((p) => p.type === t)?.value;
    return { day: WEEKDAYS[get("weekday")], minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function isStoreOpen(date = new Date(), hours = SITE.contact.businessHours) {
    if (!hours) return true;
    const { day, minutes } = storeClock(date, hours.timeZone);
    return hours.days.includes(day) && minutes >= hours.open * 60 && minutes < hours.close * 60;
}

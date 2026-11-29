import { isStoreOpen } from "./hours";

const hours = { days: [1, 2, 3, 4, 5], open: 9, close: 18, timeZone: "America/Sao_Paulo" };
// Brasília = UTC-3
describe("isStoreOpen", () => {
    test("aberto em dia útil dentro do horário", () => {
        expect(isStoreOpen(new Date("2026-11-30T15:00:00Z"), hours)).toBe(true); // segunda 12h
    });
    test("fechado antes das 9h e a partir das 18h", () => {
        expect(isStoreOpen(new Date("2026-11-30T11:59:00Z"), hours)).toBe(false); // 08:59
        expect(isStoreOpen(new Date("2026-11-30T21:00:00Z"), hours)).toBe(false); // 18:00
    });
    test("fechado no fim de semana", () => {
        expect(isStoreOpen(new Date("2026-11-28T15:00:00Z"), hours)).toBe(false); // sábado
        expect(isStoreOpen(new Date("2026-11-29T15:00:00Z"), hours)).toBe(false); // domingo
    });
});

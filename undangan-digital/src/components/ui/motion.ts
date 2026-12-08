/** Fisika pegas standar untuk seluruh animasi (lembut, sedikit membal). */
export const SPRING = { type: "spring", stiffness: 120, damping: 14 } as const;
export const SPRING_SOFT = { type: "spring", stiffness: 120, damping: 14, mass: 1.2 } as const;
export const SPRING_TILT = { stiffness: 120, damping: 14 } as const;

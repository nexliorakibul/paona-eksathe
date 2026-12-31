import type { Answers } from "./claim-form";

/**
 * The numbers someone typed on the home page instead of the example. They stay in memory only, so the
 * calculator can put them in its fields and nobody has to type them twice.
 */
let typed: Answers = {};

export const rememberTyped = (field: string, value: string) => { typed[field] = value; };
export const typedAtHome = (field: string): string | undefined => typed[field];
export const forgetTyped = () => { typed = {}; };

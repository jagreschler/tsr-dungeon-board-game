import { TRAP_CARD_NAMES } from "../catalogs/trap-card-names.ts";

export class IsTrapCardQuery {
  call(cardName: string): boolean {
    for (const trapName of TRAP_CARD_NAMES) {
      if (trapName === cardName) {
        return true;
      }
    }
    return false;
  }
}

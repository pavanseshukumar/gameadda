import { withStore } from "./store";
import { TAGLINE_CARDS } from "./taglines";

export const taglineTrail = withStore("gameadda:tagline-trail", TAGLINE_CARDS);

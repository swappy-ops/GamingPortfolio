import { useEffect, useState } from "react";
import { Selector } from "./selector/Selector";
import { GAMES, type GameId } from "./games/registry";
import { sfx } from "./components/sound";

type Route = "landing" | GameId;

function routeFromHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, "");
  if (h && GAMES.some((g) => g.id === h)) return h as Route;
  return "landing";
}

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash);

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", onHash);
    // App-level exit: ESC returns to the selector unless a game consumed the
    // key first (game handlers run in the capture phase to close panels).
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && route !== "landing") {
        sfx.back();
        go("landing");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("keydown", onKey);
    };
  }, [route]);

  const go = (r: Route) => {
    if (r === "landing") window.location.hash = "";
    else window.location.hash = `#/${r}`;
    setRoute(r);
    window.scrollTo(0, 0);
  };

  const exit = () => go("landing");

  if (route === "landing") return <Selector onEnter={go} />;

  const Game = GAMES.find((g) => g.id === route)!.component;
  return <Game onExit={exit} />;
}

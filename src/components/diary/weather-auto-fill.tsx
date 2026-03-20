"use client";

import { useEffect, useState } from "react";
import { updateWeather } from "@/server/actions/diary";
import { Cloud, CloudRain, Sun, CloudSnow, Wind, Loader2 } from "lucide-react";

type WeatherState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; text: string }
  | { status: "error" };

interface Props {
  diaryId: string | null;
  currentWeather: string | null;
  projectId: string;
  date: string;
  siteAddress: string | null;
}

function weatherIcon(text: string) {
  const t = text.toLowerCase();
  if (t.includes("snow") || t.includes("sleet") || t.includes("blizzard"))
    return <CloudSnow className="h-3.5 w-3.5 shrink-0" />;
  if (t.includes("rain") || t.includes("drizzle") || t.includes("shower"))
    return <CloudRain className="h-3.5 w-3.5 shrink-0" />;
  if (t.includes("wind") || t.includes("gale") || t.includes("storm"))
    return <Wind className="h-3.5 w-3.5 shrink-0" />;
  if (t.includes("clear") || t.includes("sunny") || t.includes("bright"))
    return <Sun className="h-3.5 w-3.5 shrink-0" />;
  return <Cloud className="h-3.5 w-3.5 shrink-0" />;
}

function buildWeatherText(data: Record<string, unknown>): string {
  try {
    const cond = (data.current_condition as Record<string, unknown>[])[0];
    const desc = (cond.weatherDesc as { value: string }[])[0].value;
    const tempC = cond.temp_C as string;
    const windKmph = cond.windspeedKmph as string;
    const windNum = parseInt(windKmph, 10);
    const parts = [`${desc}, ${tempC}°C`];
    if (windNum >= 20) parts.push(`wind ${windKmph} km/h`);
    return parts.join(", ");
  } catch {
    return "";
  }
}

export function WeatherAutoFill({
  diaryId,
  currentWeather,
  projectId,
  date,
  siteAddress,
}: Props) {
  const [state, setState] = useState<WeatherState>(
    currentWeather
      ? { status: "done", text: currentWeather }
      : { status: "idle" },
  );

  useEffect(() => {
    if (currentWeather) return; // already have it from DB

    let cancelled = false;
    setState({ status: "loading" });

    const location = siteAddress ? encodeURIComponent(siteAddress) : "";
    const url = location
      ? `https://wttr.in/${location}?format=j1`
      : `https://wttr.in/?format=j1`;

    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("bad response");
        return r.json();
      })
      .then((data: Record<string, unknown>) => {
        if (cancelled) return;
        const text = buildWeatherText(data);
        if (!text) {
          setState({ status: "error" });
          return;
        }

        setState({ status: "done", text });

        // Persist to DB if the diary record already exists
        if (diaryId) {
          const fd = new FormData();
          fd.set("diaryId", diaryId);
          fd.set("weather", text);
          fd.set("projectId", projectId);
          fd.set("date", date);
          updateWeather(fd).catch(() => {
            /* best-effort */
          });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state.status === "idle") return null;

  if (state.status === "loading") {
    return (
      <span className="flex items-center gap-1 text-xs text-zinc-600 shrink-0">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span className="hidden sm:inline">Weather…</span>
      </span>
    );
  }

  if (state.status === "error") return null;

  return (
    <span className="flex items-center gap-1 text-xs text-zinc-500 shrink-0">
      {weatherIcon(state.text)}
      <span>{state.text}</span>
    </span>
  );
}

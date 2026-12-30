
import { Activity } from "lucide-react";
import { stages } from "@/features/tracker/lib/demo-data";
import { timeLabel } from "@/features/tracker/lib/schedule-utils";
import type { StageStatus, StageTheme } from "@/features/tracker/types";

type TrackerHeroProps = {
  dark: boolean;
  status: StageStatus;
};

export function TrackerHero({ dark, status }: TrackerHeroProps) {
  const stage = Math.min(6, Math.max(1, status.stage));
  const stageTheme: StageTheme | null =
    status.stage > 0 ? stages[stage - 1] : null;

  return (
    <section className="hero">
      <div className="eyebrow">
        <span className="eyebrow-line" /> SOUTH AFRICA · POWER STATUS
      </div>

      <h1>
        Stay one step
        <br />
        <span>ahead of the dark.</span>
      </h1>

      <p className="hero-copy">
        Your power, your area, your schedule. Keep track of rolling blackouts
        without the guesswork.
      </p>

      <div className="status-card">
        <div className="status-top">
          <div>
            <div className="status-label">
              <Activity size={14} /> NATIONAL LOAD SHEDDING STATUS
            </div>

            <div className="stage-row">
              <span className="stage-number">{status.stage}</span>

              <div>
                <div className="stage-name">
                  {status.stage === 0
                    ? "No load shedding"
                    : `Stage ${status.stage}`}
                </div>

                <div className="stage-sub">
                  {status.stage === 0
                    ? "National status"
                    : `${stageTheme?.name ?? "Current"} impact`}
                </div>
              </div>
            </div>
          </div>

          {stageTheme && (
            <span
              className="stage-pill"
              style={{
                background: dark ? stageTheme.dark[0] : stageTheme.light[0],
                color: dark ? stageTheme.dark[1] : stageTheme.light[1],
                borderColor: dark ? stageTheme.dark[2] : stageTheme.light[2],
              }}
            >
              {stageTheme.name}
            </span>
          )}
        </div>

        <div className="stage-meter">
          <div className="stage-meter-label">
            <span>LOAD SHEDDING LEVEL</span>
            <strong>{status.stage} / 6</strong>
          </div>

          <div
            className="stage-meter-bars"
            role="img"
            aria-label={`Load shedding stage ${status.stage} of 6`}
          >
            {stages.map((item, index) => (
              <span
                key={item.name}
                className={
                  index < stage ? `filled stage-${index + 1}` : ""
                }
              />
            ))}
          </div>

          <div className="stage-meter-scale">
            <span>LOW</span>
            <span>CRITICAL</span>
          </div>
        </div>

        <div className="status-footer">
          <span>{`Sample status · ${timeLabel(status.stage_updated)}`}</span>
          <span className="refresh-label">
            <i /> Sample data
          </span>
        </div>
      </div>
    </section>
  );
}

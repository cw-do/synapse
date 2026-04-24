"use client";

import { useEffect } from "react";

type EntityViewTrackerProps = {
  entityType: "paper";
  entityId: string;
};

export function EntityViewTracker({ entityType, entityId }: EntityViewTrackerProps) {
  useEffect(() => {
    void fetch("/api/analytics/view", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        entityType,
        entityId,
      }),
    });
  }, [entityId, entityType]);

  return null;
}

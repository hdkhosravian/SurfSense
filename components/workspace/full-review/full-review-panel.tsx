"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ReviewResult } from "@/components/workspace/full-review/review-result";
import { STATUS_LABEL } from "@/components/workspace/full-review/review-words";
import { StartReviewForm } from "@/components/workspace/full-review/start-review-form";
import type { FolderItem, FullReview, SourceDocument } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

export function FullReviewPanel({
  workspaceId,
  folders,
  documents,
}: {
  workspaceId: string;
  folders: FolderItem[];
  documents: SourceDocument[];
}) {
  const [reviews, setReviews] = useState<FullReview[]>([]);
  const [openId, setOpenId] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    v2Client
      .listFullReviews(workspaceId)
      .then((reply) => setReviews(reply.reviews))
      .catch((error: Error) => setProblem(error.message));
  }, [workspaceId]);

  const keep = useCallback(
    (changed: FullReview) => setReviews((all) => all.map((review) => (review.id === changed.id ? changed : review))),
    []
  );

  const open = reviews.find((review) => review.id === openId);
  return (
    <div className="grid flex-1 gap-4 overflow-y-auto lg:min-h-0 lg:grid-cols-[22rem_1fr] lg:items-start">
      <div className="space-y-4">
        <StartReviewForm
          workspaceId={workspaceId}
          folders={folders}
          documents={documents}
          onStarted={(review) => {
            setReviews((all) => [review, ...all]);
            setOpenId(review.id);
          }}
        />
        {problem && <p className="text-xs text-destructive">{problem}</p>}
        <ul className="space-y-1.5" aria-label="بررسی‌های پیشین">
          {reviews.map((review) => (
            <li key={review.id}>
              <Button
                type="button"
                variant={review.id === openId ? "secondary" : "ghost"}
                className="h-auto sm:h-auto w-full flex-col items-start gap-1 whitespace-normal py-2 text-start text-xs"
                onClick={() => setOpenId(review.id)}
              >
                <span className="line-clamp-2">{review.criterion}</span>
                <span className="text-muted-foreground">{STATUS_LABEL[review.status]}</span>
              </Button>
            </li>
          ))}
        </ul>
      </div>
      {open ? (
        <ReviewResult key={open.id} review={open} onChange={keep} />
      ) : (
        <p className="p-4 text-xs text-muted-foreground">یک بررسی را باز کنید یا بررسی تازه‌ای شروع کنید.</p>
      )}
    </div>
  );
}

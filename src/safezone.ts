/**
 * Combined TikTok + Instagram Reels safe zone for a 1080x1920 canvas.
 * Uses the stricter value of each platform so text never sits under UI:
 *  - Top:    IG Reels header / TikTok "Following | For You" tabs  (~250px)
 *  - Bottom: caption, username, music ticker, IG/TikTok nav       (~480px)
 *  - Right:  like / comment / share / save button column          (~170px)
 *  - Left:   small margin                                          (~70px)
 */
export const SAFE = {
  top: 260,
  bottom: 480,
  left: 70,
  right: 170,
};

export const SAFE_BOX = {
  x: SAFE.left,
  y: SAFE.top,
  width: 1080 - SAFE.left - SAFE.right, // 840
  height: 1920 - SAFE.top - SAFE.bottom, // 1180
};

/** Horizontal centre of the safe area (slightly left of frame centre). */
export const SAFE_CENTER_X = SAFE.left + SAFE_BOX.width / 2; // 490

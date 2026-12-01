import { useState } from "react";
import Image from "next/image";

import {
  defaultAvatarColor,
  getInitials,
  initialsFontSize,
  readableTextColor,
} from "src/utils/avatar";

type Props = {
  /** Image URL or path. When missing (or it fails to load), initials are shown. */
  src?: string | null;
  /** Person's name: used for the initials and the alt text. */
  name?: string | null;
  /** Initials background, "#rrggbb". Falls back to a stable color derived from the name. */
  color?: string | null;
  /** Diameter in px. */
  size?: number;
  className?: string;
};

// Round with the legacy soft shadow (`.avatar` in the old stylesheet).
const base = "shrink-0 rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.2)]";

export default function Avatar({
  src,
  name,
  color,
  size = 60,
  className = "",
}: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = !!src && failedSrc !== src;

  if (showImage) {
    return (
      <Image
        loader={({ src }) => src}
        unoptimized
        src={src}
        width={size}
        height={size}
        alt={`${name ?? "Person"}'s avatar`}
        title={name ?? undefined}
        className={`${base} block bg-white object-cover ${className}`}
        style={{ width: size, height: size }}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  const background = color || defaultAvatarColor(name);
  const initials = getInitials(name);
  return (
    <div
      role="img"
      aria-label={`${name ?? "Person"}'s avatar`}
      title={name ?? undefined}
      className={`${base} flex items-center justify-center text-center font-medium ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(initialsFontSize(initials, size, size * 0.35)),
        backgroundColor: background,
        color: readableTextColor(background),
      }}
    >
      {initials}
    </div>
  );
}

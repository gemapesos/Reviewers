import Image from "next/image";
import type { ReactNode } from "react";

const photos = {
  "kalanchoe-pinnata-plantlets": {
    src: "/figures/ged0065/kalanchoe-pinnata-plantlets.jpg",
    width: 1200,
    height: 1600,
  },
  "lions-competition": {
    src: "/figures/ged0065/lions-competition.jpg",
    width: 4288,
    height: 2848,
  },
  "philippine-flood-2009": {
    src: "/figures/ged0065/philippine-flood-2009.jpg",
    width: 2272,
    height: 1704,
  },
  "typhoons-maria-bopha-saomai-2006": {
    src: "/figures/ged0065/typhoons-maria-bopha-saomai-2006.jpg",
    width: 7200,
    height: 9000,
  },
  "pantabangan-lake": {
    src: "/figures/ged0065/pantabangan-lake.jpg",
    width: 5759,
    height: 3839,
  },
  "waste-and-industry": {
    src: "/figures/ged0065/waste-and-industry.jpg",
    width: 6000,
    height: 4000,
  },
  "sun-disk": {
    src: "/figures/ged0065/sun-disk.jpg",
    width: 4044,
    height: 3860,
  },
  "earth-from-space": {
    src: "/figures/ged0065/earth-from-space.jpg",
    width: 3000,
    height: 3002,
  },
  "moon-earth-limb": {
    src: "/figures/ged0065/moon-earth-limb.jpg",
    width: 4928,
    height: 3280,
  },
} as const;

type PhotoId = keyof typeof photos;

type PhotoProps = {
  id: PhotoId;
  alt: string;
  pair?: boolean;
};

const MEASURE_SIZES =
  "(max-width: 80ch) calc(100vw - 2 * var(--page-gutter)), 80ch";
const PAIR_SIZES =
  "(max-width: 40rem) calc(100vw - 2 * var(--page-gutter)), 40ch";

export function Photo({ id, alt, pair = false }: PhotoProps) {
  const photo = photos[id];

  return (
    <Image
      src={photo.src}
      alt={alt}
      width={photo.width}
      height={photo.height}
      sizes={pair ? PAIR_SIZES : MEASURE_SIZES}
      quality={85}
      className="figure-photo"
      style={{ width: "100%", height: "auto" }}
    />
  );
}

type FigurePairProps = {
  children: ReactNode;
};

export function FigurePair({ children }: FigurePairProps) {
  return <div className="figure-pair">{children}</div>;
}

import Image from "next/image";
import { Children, type ReactNode } from "react";

const photos = {
  "it-worker-relationships": {
    src: "/figures/cs0037/it-worker-relationships.png",
    width: 1152,
    height: 800,
  },
  "acceptable-use-policy": {
    src: "/figures/cs0037/acceptable-use-policy.png",
    width: 1280,
    height: 670,
  },
  "mitm-interception": {
    src: "/figures/cs0081/mitm-interception.png",
    width: 1376,
    height: 768,
  },
  "digital-signature": {
    src: "/figures/cs0081/digital-signature.png",
    width: 1200,
    height: 896,
  },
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
  photosynthesis: {
    src: "/figures/ged0065/photosynthesis.png",
    width: 1920,
    height: 1921,
  },
  decomposition: {
    src: "/figures/ged0065/decomposition.jpg",
    width: 2560,
    height: 948,
  },
  "decomposition-litter": {
    src: "/figures/ged0065/decomposition-litter.jpg",
    width: 3269,
    height: 2204,
  },
  "decomposition-mycelium": {
    src: "/figures/ged0065/decomposition-mycelium.jpg",
    width: 1080,
    height: 1080,
  },
  "flower-reproduction": {
    src: "/figures/ged0065/flower-reproduction.png",
    width: 1920,
    height: 1109,
  },
  "soil-formation": {
    src: "/figures/ged0065/soil-formation.png",
    width: 1280,
    height: 1852,
  },
  pollination: {
    src: "/figures/ged0065/pollination.jpg",
    width: 1024,
    height: 767,
  },
  "pollination-honeybee": {
    src: "/figures/ged0065/pollination-honeybee.jpg",
    width: 3872,
    height: 2592,
  },
  biodiversity: {
    src: "/figures/ged0065/biodiversity.jpg",
    width: 1600,
    height: 1064,
  },
  "sun-layers": {
    src: "/figures/ged0065/sun-layers.png",
    width: 3840,
    height: 1932,
  },
  "water-cycle": {
    src: "/figures/ged0065/water-cycle.png",
    width: 1920,
    height: 982,
  },
  "carbon-cycle": {
    src: "/figures/ged0065/carbon-cycle.jpg",
    width: 2600,
    height: 2192,
  },
  "rock-cycle": {
    src: "/figures/ged0065/rock-cycle.png",
    width: 798,
    height: 622,
  },
  "moon-phases": {
    src: "/figures/ged0065/moon-phases.png",
    width: 1350,
    height: 408,
  },
  "moon-phases-orbit": {
    src: "/figures/ged0065/moon-phases-orbit.png",
    width: 1920,
    height: 1761,
  },
  "sdg-poster": {
    src: "/figures/ged0065/sdg-poster.jpg",
    width: 4962,
    height: 3508,
  },
} as const;

type PhotoId = keyof typeof photos;

type PhotoProps = {
  id: PhotoId;
  alt: string;
  pair?: boolean;
};

export function Photo({ id, alt, pair = false }: PhotoProps) {
  const photo = photos[id];

  if (pair) {
    return (
      <div className="figure-tile">
        <Image
          src={photo.src}
          alt={alt}
          fill
          unoptimized
          className="figure-photo"
        />
      </div>
    );
  }

  return (
    <Image
      src={photo.src}
      alt={alt}
      width={photo.width}
      height={photo.height}
      unoptimized
      className="figure-photo"
    />
  );
}

type FigurePairProps = {
  children: ReactNode;
};

export function FigurePair({ children }: FigurePairProps) {
  const items = Children.toArray(children).filter(Boolean);

  return (
    <div className="figure-set" data-count={items.length}>
      {items}
    </div>
  );
}

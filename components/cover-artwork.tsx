import Image from "next/image";
import type { CoverStory } from "@/lib/cover-stories";

export function CoverArtwork({ story, eager }: { story: CoverStory; eager?: boolean }) {
  return <div className="cover-photo" data-artwork={story.id} aria-hidden="true">
    <picture>
      {"small" in story && <source media="(max-width: 48rem)" srcSet={story.small} />}
      <Image src={story.image} alt="" width={story.width} height={story.height} unoptimized
        loading={eager ? "eager" : undefined} fetchPriority={eager ? "high" : "auto"} />
    </picture>
  </div>;
}

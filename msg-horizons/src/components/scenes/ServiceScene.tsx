/* eslint-disable @next/next/no-img-element -- local, pre-optimised webp from MSG's company profile */
import type { ServiceId } from "@/content/facts";

/** a photo for each service: everyday scenes of the work itself, and the long-haul truck in MSG's livery */
const PHOTO: Record<ServiceId, { src: string; pos?: string }> = {
  "last-mile": { src: "/media/photos/lastmile-msg.webp", pos: "55% 50%" },
  warehousing: { src: "/media/msg/floor-racks.webp", pos: "40% 70%" },
  "land-freight": { src: "/media/msg/land-freight-truck-msg.webp", pos: "40% 55%" },
  fleet: { src: "/media/msg/livery-front.webp", pos: "50% 60%" },
  manpower: { src: "/media/photos/manpower-msg.webp", pos: "50% 45%" },
  tracking: { src: "/media/photos/courier-route-msg.webp", pos: "30% 55%" },
  account: { src: "/media/msg/support-desk.webp", pos: "62% 60%" },
};

export default function ServiceScene({ id }: { id: ServiceId }) {
  const p = PHOTO[id];
  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-subtle">
      <img src={p.src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: p.pos }} />
    </div>
  );
}

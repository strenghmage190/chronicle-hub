import { useState } from "react";

interface SefirotAvatarProps {
  mundane: boolean;
  src: string;
  name: string;
  sequence: number;
}

export function SefirotAvatar({ src, name, sequence, mundane }: SefirotAvatarProps) {
  const portrait = src.trim();
  const [failed, setFailed] = useState<string>();
  const rim = sequence <= 2 ? "#eab308" : sequence <= 4 ? "#a855f7" : sequence <= 6 ? "#60a5fa" : "#ad9169";
  return <div className="relative mx-auto h-40 w-full overflow-hidden rounded-t-[2.75rem] rounded-b-md border-2 bg-zinc-950" style={{ borderColor: rim }}>
    {portrait && portrait !== failed
      ? <img key={portrait} src={portrait} alt={'Retrato de ' + name} className="size-full object-cover object-[50%_35%]" onError={() => setFailed(portrait)} />
      : <span className="grid size-full place-items-center bg-gradient-to-br from-amber-200/10 to-purple-950/40 font-display text-4xl text-amber-100">{name.trim().slice(0, 1) || '◇'}</span>}
    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 to-transparent px-2 pb-1.5 pt-6 text-center font-display text-xs tracking-wide text-amber-100">{mundane ? 'MUNDANO' : 'Sequência ' + sequence}</span>
  </div>;
}

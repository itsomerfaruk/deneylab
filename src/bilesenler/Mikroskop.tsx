/** Mikroskop görünümü: göz merceğinin yuvarlak alanı ve ölçek çizgisi. Sahnenin üstünde durur. */
export function MikroskopCercevesi({ olcek, pay }: { /** Çizginin karşılığı: "10 µm" */ olcek: string; /** Çizginin boyu, alanın çapının yüzdesi */ pay: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden [container-type:size]">
      <div className="relative aspect-square w-[min(100cqw,100cqh)] rounded-full shadow-[0_0_0_100rem_#0b0d12,inset_0_0_3.5rem_0.8rem_rgba(20,14,8,.42)]">
        <div className="absolute bottom-[13%] left-1/2 -translate-x-1/2 text-center text-sm font-semibold text-slate-950" style={{ width: `${pay}%` }}>
          <span className="-mx-10 rounded bg-white/75 px-1.5 whitespace-nowrap">{olcek}</span>
          <span className="mt-0.5 block h-1.5 border-2 border-t-0 border-slate-950" />
        </div>
      </div>
    </div>
  )
}

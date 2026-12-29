import { useState } from 'react'
import { Link } from 'react-router'
import { Menu } from 'lucide-react'
import { Logo } from './Logo'
import { Button } from './ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet'
import { SINIFLAR } from '@/veri/simulasyonlar'

const BAGLANTILAR = [
  { ad: 'Sınıflar', yol: '/#siniflar' },
  { ad: 'Nasıl çalışır?', yol: '/#nasil-calisir' },
  { ad: 'İlk simülasyonlar', yol: '/#ilk-simulasyonlar' },
  { ad: 'Hakkında', yol: '/#hakkinda' },
]

export function UstMenu() {
  const [acik, setAcik] = useState(false)
  const kapat = () => setAcik(false)
  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="kap flex h-18 items-center justify-between gap-4">
        <Link to="/" className="flex min-h-11 items-center gap-3 rounded-lg" aria-label="DeneyLab ana sayfa">
          <Logo className="size-10" />
          <span className="font-display text-2xl font-bold tracking-tight">DeneyLab</span>
        </Link>
        <nav aria-label="Ana menü" className="hidden items-center gap-1 lg:flex">
          {BAGLANTILAR.map((b) => (
            <Link key={b.yol} to={b.yol} className="inline-flex min-h-11 items-center rounded-lg px-4 font-medium hover:bg-muted hover:text-primary">
              {b.ad}
            </Link>
          ))}
          <Button asChild className="ml-3">
            <Link to="/#siniflar">Sınıfını seç</Link>
          </Button>
        </nav>
        <Sheet open={acik} onOpenChange={setAcik}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="yalniz-js lg:hidden" aria-label="Menüyü aç">
              <Menu aria-hidden />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetTitle className="flex min-h-11 items-center text-xl">Menü</SheetTitle>
            <nav aria-label="Ana menü" className="mt-4 flex flex-col">
              {BAGLANTILAR.map((b) => (
                <Link key={b.yol} to={b.yol} onClick={kapat} className="flex min-h-13 items-center rounded-lg px-3 text-lg font-medium hover:bg-muted">
                  {b.ad}
                </Link>
              ))}
            </nav>
            <p className="mt-6 px-3 font-display text-lg font-semibold">Sınıfını seç</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {SINIFLAR.map((s) => (
                <Button key={s} asChild variant="outline">
                  <Link to={`/sinif/${s}`} onClick={kapat}>
                    {s}. sınıf
                  </Link>
                </Button>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

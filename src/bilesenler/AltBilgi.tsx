import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Logo } from './Logo'
import { SINIFLAR } from '@/veri/simulasyonlar'

export const DEPO = 'https://github.com/itsomerfaruk/deneylab'

const stil = 'inline-flex min-h-11 items-center underline-offset-4 hover:text-primary hover:underline'

function Sutun({ baslik, children }: { baslik: string; children: ReactNode }) {
  return (
    <nav aria-label={baslik}>
      <h2 className="text-lg">{baslik}</h2>
      <ul className="mt-2">{children}</ul>
    </nav>
  )
}

export function AltBilgi() {
  return (
    <footer className="border-t bg-muted">
      <div className="kap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-3">
            <Logo className="size-10" />
            <span className="font-display text-xl font-bold">DeneyLab</span>
          </div>
          <p className="mt-4 text-slate-700">
            Lise öğrencileri için ücretsiz ve açık kaynak Fizik, Kimya ve Biyoloji simülasyonları. Üyelik yoktur, kişisel veri
            toplanmaz.
          </p>
        </div>
        <Sutun baslik="Sınıflar">
          {SINIFLAR.map((s) => (
            <li key={s}>
              <Link to={`/sinif/${s}`} className={stil}>
                {s}. sınıf
              </Link>
            </li>
          ))}
        </Sutun>
        <Sutun baslik="Site">
          <li>
            <Link to="/#nasil-calisir" className={stil}>
              Nasıl çalışır?
            </Link>
          </li>
          <li>
            <Link to="/#ilk-simulasyonlar" className={stil}>
              İlk simülasyonlar
            </Link>
          </li>
          <li>
            <Link to="/#hakkinda" className={stil}>
              Hakkında
            </Link>
          </li>
          {import.meta.env.MODE === 'deneme' && (
            <li>
              <Link to="/sablon" className={stil}>
                Şablon önizlemesi (deneme)
              </Link>
            </li>
          )}
        </Sutun>
        <Sutun baslik="İletişim">
          <li>
            <a href={`${DEPO}/issues`} className={stil} target="_blank" rel="noreferrer">
              Hata veya öneri bildir
            </a>
          </li>
          <li>
            <a href={DEPO} className={stil} target="_blank" rel="noreferrer">
              GitHub’daki kaynak kod
            </a>
          </li>
        </Sutun>
      </div>
    </footer>
  )
}

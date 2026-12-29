import { hesapla, type Durum, type Kurulum } from './devre'
import type { DirencId } from './fizik'

/** Parçaların yer değiştirme süresi (sn). Bu sırada çıkış kapalıdır; bağlantı bitince açılır. */
export const GECIS = 0.75

/** Düzeneğin zaman içindeki hâli. Çizimden bağımsızdır. */
export class Benzetim {
  kurulum: Kurulum
  /** Masada bekleyen, devrede olmayan dirençler */
  masada: DirencId[]
  durum: Durum
  /** 0: parçalar yeni yola çıktı, 1: yerlerine oturdu */
  gecis = 1
  oklar = false
  yakin = false

  constructor(kurulum: Kurulum, masada: DirencId[] = []) {
    this.kurulum = kurulum
    this.masada = masada
    this.durum = hesapla(kurulum)
  }

  kur(kurulum: Kurulum, masada: DirencId[] = this.masada) {
    this.kurulum = kurulum
    this.masada = masada.filter((r) => !kurulum.yuvalar.includes(r))
    this.durum = hesapla(kurulum)
    this.gecis = 0
  }

  ilerle(dt: number) {
    this.gecis = Math.min(1, this.gecis + dt / GECIS)
  }
  get hareketli() {
    return this.gecis < 1
  }
  /** Parçalar yerine oturmadan ölçüm okunmaz */
  get ampermetre() {
    return this.hareketli ? 0 : this.durum.ampermetre
  }
  get voltmetre() {
    return this.hareketli ? 0 : this.durum.voltmetre
  }
  get gucAcik() {
    const u = this.kurulum.uretec
    return u.tur === 'guc' && u.acik && !this.durum.asiriAkim && !this.hareketli
  }
}

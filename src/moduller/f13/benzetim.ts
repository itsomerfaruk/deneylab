import { doluMu, hesapla, type Durum, type Kurulum } from './devre'
import type { DirencId } from './fizik'

/** Parçaların yer değiştirme süresi (sn). Bu sırada çıkış kapalıdır; bağlantı bitince açılır. */
export const GECIS = 0.75
/** Pil çalıştırılırken geçen saat / saniye: 20 saat 5 saniyede geçer */
export const SAAT_HIZI = 4

/** Düzeneğin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  kurulum: Kurulum
  /** Bu görevde kullanılan dirençler */
  takim: DirencId[]
  durum: Durum
  /** 0: parçalar yeni yola çıktı, 1: yerlerine oturdu */
  gecis = 1
  oklar = false
  yakin = false
  /** Sahnenin altında yazı için bırakılan boşluk (piksel) */
  altBosluk = 0
  /** Parmakla veya fareyle taşınan parçanın masadaki yeri (cm) */
  elde: { ad: DirencId | 'pil'; x: number; z: number } | null = null
  /** Pilin çalıştığı süre (saat) */
  saat = 0
  calisiyor = false
  bitti = false

  constructor(kurulum: Kurulum, takim: DirencId[] = []) {
    this.kurulum = kurulum
    this.takim = takim
    this.durum = hesapla(kurulum)
  }

  kur(kurulum: Kurulum, takim: DirencId[] = this.takim) {
    this.kurulum = kurulum
    this.takim = takim
    this.durum = hesapla(kurulum)
    this.gecis = 0
    this.pilYenile()
  }
  private pilYenile() {
    this.saat = 0
    this.calisiyor = this.bitti = false
  }
  /** Yeni pillerle başlar, bitene kadar çalıştırır. Akım yoksa pil bitmez. */
  calistir() {
    this.pilYenile()
    this.durum = hesapla(this.kurulum)
    this.calisiyor = this.durum.sure !== null
  }

  ilerle(dt: number) {
    this.gecis = Math.min(1, this.gecis + dt / GECIS)
    if (!this.calisiyor || this.gecis < 1) return
    this.saat += dt * SAAT_HIZI
    const sure = this.durum.sure!
    if (this.saat < sure) return
    this.saat = Math.round(sure * 10) / 10
    this.calisiyor = false
    this.bitti = true
    this.durum = hesapla({ ...this.kurulum, uretec: { ...this.kurulum.uretec, bitti: true } as Kurulum['uretec'] })
  }
  /** Masada bekleyen, devrede olmayan dirençler */
  get masada() {
    return this.takim.filter((r) => !this.kurulum.yuvalar.includes(r))
  }
  get tasiniyor() {
    return this.gecis < 1
  }
  get hareketli() {
    return this.tasiniyor || this.calisiyor
  }
  /** Parçalar yerine oturmadan ölçüm okunmaz */
  get ampermetre() {
    return this.tasiniyor ? 0 : this.durum.ampermetre
  }
  get voltmetre() {
    return this.tasiniyor ? 0 : this.durum.voltmetre
  }
  /** Çıkış açık istense de devre tamamlanmadan, parçalar taşınırken ve aşırı akımda kapalıdır */
  get gucAcik() {
    const u = this.kurulum.uretec
    return u.tur === 'guc' && u.acik && doluMu(this.kurulum) && !this.durum.asiriAkim && !this.tasiniyor
  }
}

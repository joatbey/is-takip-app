# 📊 İş Takip Uygulaması

Modern ve kullanıcı dostu iş takip sistemi. Müşteri işlerini takip edin, ekibinizi yönetin, raporlarınızı Excel'e aktarın.

## ✨ Özellikler

- 🔐 **Güvenli Giriş**: Email/Password authentication
- 📝 **İş Yönetimi**: İş ekleme, düzenleme, silme
- 🏷️ **Aciliyet Seviyeleri**: Acil, Hızlı, Normal
- 📅 **Tarih Takibi**: Geliş ve bitiş tarihleri
- ⚠️ **Otomatik Uyarılar**: Yaklaşan ve gecikmiş işler
- 🔍 **Arama & Filtreleme**: Firma, sorumlu, iş adına göre ara
- 📊 **Excel Export**: Tüm verileri Excel'e aktar
- 📱 **Responsive**: Mobil ve masaüstü uyumlu
- 🔄 **Real-time**: Anlık veri senkronizasyonu

## 🛠️ Teknolojiler

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Hosting**: Vercel
- **Icons**: Lucide React
- **Excel**: SheetJS (XLSX)

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+
- npm veya yarn

### Adımlar

1. **Repoyu klonlayın**
```bash
git clone https://github.com/KULLANICI_ADINIZ/is-takip-app.git
cd is-takip-app
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Environment variables ayarlayın**

`.env.local` dosyası oluşturun:
```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

4. **Development server başlatın**
```bash
npm run dev
```

Tarayıcınızda `http://localhost:3000` açın.

## 📖 Detaylı Kurulum

Detaylı kurulum talimatları için [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) dosyasına bakın.

## 🗄️ Database Şeması

```sql
jobs (
  id UUID PRIMARY KEY,
  user_id UUID (auth.users),
  is_adi TEXT NOT NULL,
  firma TEXT NOT NULL,
  sorumlu TEXT NOT NULL,
  gelis_tarihi DATE NOT NULL,
  bitis_tarihi DATE NOT NULL,
  aciliyet TEXT (acil/hizli/normal),
  durum TEXT (devam/tamamlandi/beklemede),
  aciklama TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

## 📱 Kullanım

1. **Kayıt Olun**: Email ve şifre ile yeni hesap oluşturun
2. **Giriş Yapın**: Hesabınıza giriş yapın
3. **İş Ekleyin**: "Yeni İş" butonuna tıklayın
4. **Takip Edin**: Dashboard'da tüm işlerinizi görüntüleyin
5. **Rapor Alın**: "Excel'e Aktar" ile raporlayın

## 🔐 Güvenlik

- Row Level Security (RLS) aktif
- Her kullanıcı sadece kendi verilerini görebilir
- Şifreler güvenli şekilde hash'lenir
- API keys environment variables'da saklanır

## 🌟 Gelecek Özellikler

- [ ] Google OAuth ile giriş
- [ ] Email bildirimleri
- [ ] Takım üyeleri ekleme
- [ ] Dashboard istatistikleri
- [ ] Dosya yükleme
- [ ] Dark mode
- [ ] Mobil uygulama

## 📝 Lisans

MIT License

## 👤 Geliştirici

**İsminiz**
- GitHub: [@kullanici_adiniz](https://github.com/kullanici_adiniz)

## 🤝 Katkıda Bulunma

Pull request'ler memnuniyetle karşılanır!

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing`)
3. Commit yapın (`git commit -m 'feat: Amazing feature'`)
4. Push edin (`git push origin feature/amazing`)
5. Pull Request açın

## 📞 Destek

Sorularınız için issue açabilirsiniz.
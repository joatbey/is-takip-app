'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit2, Trash2, Search, Calendar, Building2, User, AlertCircle, Download, LogOut } from 'lucide-react';
import { supabase, db, auth } from '@/lib/supabase';
import * as XLSX from 'xlsx';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUrgency, setFilterUrgency] = useState('all');
  const [formData, setFormData] = useState({
    is_adi: '',
    gelis_tarihi: new Date().toISOString().split('T')[0],
    bitis_tarihi: '',
    sorumlu: '',
    firma: '',
    aciliyet: 'normal',
    aciklama: '',
    durum: 'devam'
  });

  useEffect(() => {
    checkUser();
    loadJobs();

    // Auth state değişikliklerini dinle
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push('/auth/login');
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUser = async () => {
    const { user } = await auth.getUser();
    if (!user) {
      router.push('/auth/login');
    } else {
      setUser(user);
    }
  };

  const loadJobs = async () => {
    setLoading(true);
    const { data, error } = await db.getJobs();
    if (error) {
      console.error('İşler yüklenemedi:', error);
    } else {
      setJobs(data || []);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/auth/login');
  };

  const saveJob = async () => {
    if (!formData.is_adi || !formData.firma || !formData.sorumlu || !formData.bitis_tarihi) {
      alert('Lütfen tüm zorunlu alanları doldurun!');
      return;
    }

    if (editingJob) {
      const { data, error } = await db.updateJob(editingJob.id, formData);
      if (error) {
        alert('İş güncellenemedi: ' + error.message);
      } else {
        await loadJobs();
        resetForm();
      }
    } else {
      const { data, error } = await db.addJob(formData);
      if (error) {
        alert('İş eklenemedi: ' + error.message);
      } else {
        await loadJobs();
        resetForm();
      }
    }
  };

  const deleteJob = async (id) => {
    if (window.confirm('Bu işi silmek istediğinizden emin misiniz?')) {
      const { error } = await db.deleteJob(id);
      if (error) {
        alert('İş silinemedi: ' + error.message);
      } else {
        await loadJobs();
      }
    }
  };

  const startEdit = (job) => {
    setEditingJob(job);
    setFormData({
      is_adi: job.is_adi,
      gelis_tarihi: job.gelis_tarihi,
      bitis_tarihi: job.bitis_tarihi,
      sorumlu: job.sorumlu,
      firma: job.firma,
      aciliyet: job.aciliyet,
      aciklama: job.aciklama || '',
      durum: job.durum
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      is_adi: '',
      gelis_tarihi: new Date().toISOString().split('T')[0],
      bitis_tarihi: '',
      sorumlu: '',
      firma: '',
      aciliyet: 'normal',
      aciklama: '',
      durum: 'devam'
    });
    setEditingJob(null);
    setShowForm(false);
  };

  const getUrgencyColor = (aciliyet) => {
    switch (aciliyet) {
      case 'acil': return 'bg-red-100 text-red-800 border-red-300';
      case 'hizli': return 'bg-orange-100 text-orange-800 border-orange-300';
      default: return 'bg-green-100 text-green-800 border-green-300';
    }
  };

  const getUrgencyBadge = (aciliyet) => {
    switch (aciliyet) {
      case 'acil': return 'ACİL';
      case 'hizli': return 'HIZLI';
      default: return 'NORMAL';
    }
  };

  const getDaysRemaining = (bitisTarihi) => {
    const today = new Date();
    const endDate = new Date(bitisTarihi);
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const exportToExcel = () => {
    const excelData = filteredJobs.map(job => {
      const daysRemaining = getDaysRemaining(job.bitis_tarihi);
      return {
        'İş Adı': job.is_adi || '-',
        'Firma': job.firma || '-',
        'Sorumlu': job.sorumlu || '-',
        'Geliş Tarihi': new Date(job.gelis_tarihi).toLocaleDateString('tr-TR'),
        'Bitiş Tarihi': new Date(job.bitis_tarihi).toLocaleDateString('tr-TR'),
        'Kalan Gün': daysRemaining,
        'Aciliyet': job.aciliyet === 'acil' ? 'ACİL' : job.aciliyet === 'hizli' ? 'HIZLI' : 'NORMAL',
        'Durum': job.durum === 'tamamlandi' ? 'Tamamlandı' : job.durum === 'beklemede' ? 'Beklemede' : 'Devam Ediyor',
        'Açıklama': job.aciklama || '-'
      };
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    ws['!cols'] = [
      { wch: 30 }, { wch: 20 }, { wch: 20 }, { wch: 12 }, 
      { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 15 }, { wch: 40 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'İşler');
    const fileName = `is_takip_${new Date().toLocaleDateString('tr-TR').replace(/\./g, '_')}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = (job.is_adi || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (job.firma || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (job.sorumlu || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (job.aciklama || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUrgency = filterUrgency === 'all' || job.aciliyet === filterUrgency;
    return matchesSearch && matchesUrgency;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">İş Takip Sistemi</h1>
              <p className="text-sm text-gray-600 mt-1">Hoş geldin, {user?.email}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={exportToExcel}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
              >
                <Download size={20} />
                Excel'e Aktar
              </button>
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                <Plus size={20} />
                Yeni İş
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              >
                <LogOut size={20} />
                Çıkış
              </button>
            </div>
          </div>

          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="İş adı, firma, sorumlu veya açıklama ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              value={filterUrgency}
              onChange={(e) => setFilterUrgency(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Tüm Aciliyetler</option>
              <option value="acil">Acil</option>
              <option value="hizli">Hızlı</option>
              <option value="normal">Normal</option>
            </select>
          </div>

          {showForm && (
            <div className="bg-gray-50 p-6 rounded-lg mb-6 border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">{editingJob ? 'İşi Düzenle' : 'Yeni İş Ekle'}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">İş Adı *</label>
                  <input
                    type="text"
                    value={formData.is_adi}
                    onChange={(e) => setFormData({...formData, is_adi: e.target.value})}
                    placeholder="Örnek: İş takibi uygulaması yapılması"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Geliş Tarihi</label>
                  <input
                    type="date"
                    value={formData.gelis_tarihi}
                    onChange={(e) => setFormData({...formData, gelis_tarihi: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tahmini Bitiş Tarihi *</label>
                  <input
                    type="date"
                    value={formData.bitis_tarihi}
                    onChange={(e) => setFormData({...formData, bitis_tarihi: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sorumlu Kişi *</label>
                  <input
                    type="text"
                    value={formData.sorumlu}
                    onChange={(e) => setFormData({...formData, sorumlu: e.target.value})}
                    placeholder="İsim Soyisim"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Firma Adı *</label>
                  <input
                    type="text"
                    value={formData.firma}
                    onChange={(e) => setFormData({...formData, firma: e.target.value})}
                    placeholder="Müşteri firma adı"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Aciliyet</label>
                  <select
                    value={formData.aciliyet}
                    onChange={(e) => setFormData({...formData, aciliyet: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="normal">Normal</option>
                    <option value="hizli">Hızlı</option>
                    <option value="acil">Acil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Durum</label>
                  <select
                    value={formData.durum}
                    onChange={(e) => setFormData({...formData, durum: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="devam">Devam Ediyor</option>
                    <option value="tamamlandi">Tamamlandı</option>
                    <option value="beklemede">Beklemede</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                  <textarea
                    value={formData.aciklama}
                    onChange={(e) => setFormData({...formData, aciklama: e.target.value})}
                    placeholder="İş detayları..."
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={saveJob}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  {editingJob ? 'Güncelle' : 'Kaydet'}
                </button>
                <button
                  onClick={resetForm}
                  className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  İptal
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map((job) => {
            const daysRemaining = getDaysRemaining(job.bitis_tarihi);
            const isOverdue = daysRemaining < 0;
            const isUrgent = daysRemaining <= 3 && daysRemaining >= 0;

            return (
              <div key={job.id} className="bg-white rounded-lg shadow-md hover:shadow-xl transition p-5 border-l-4 border-indigo-500">
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getUrgencyColor(job.aciliyet)}`}>
                    {getUrgencyBadge(job.aciliyet)}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(job)} className="text-blue-600 hover:text-blue-800">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => deleteJob(job.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-gray-800 mb-3">{job.is_adi}</h3>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Building2 size={16} className="text-indigo-600" />
                    <span className="font-semibold">{job.firma}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <User size={16} className="text-gray-500" />
                    <span className="text-sm">{job.sorumlu}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar size={16} className="text-gray-500" />
                    <span className="text-sm">Bitiş: {new Date(job.bitis_tarihi).toLocaleDateString('tr-TR')}</span>
                  </div>
                  
                  {(isOverdue || isUrgent) && (
                    <div className={`flex items-center gap-2 ${isOverdue ? 'text-red-600' : 'text-orange-600'} font-semibold`}>
                      <AlertCircle size={16} />
                      <span className="text-sm">
                        {isOverdue ? `${Math.abs(daysRemaining)} gün gecikmiş!` : `${daysRemaining} gün kaldı!`}
                      </span>
                    </div>
                  )}

                  <p className="text-sm text-gray-600 mt-2 border-t pt-2">{job.aciklama}</p>
                  
                  <div className="flex justify-between items-center mt-3">
                    <span className={`text-xs px-2 py-1 rounded ${
                      job.durum === 'tamamlandi' ? 'bg-green-100 text-green-800' :
                      job.durum === 'beklemede' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {job.durum === 'tamamlandi' ? 'Tamamlandı' :
                       job.durum === 'beklemede' ? 'Beklemede' : 'Devam Ediyor'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredJobs.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg">Henüz iş kaydı bulunmuyor. "Yeni İş" butonuna tıklayarak ekleyebilirsiniz.</p>
          </div>
        )}
      </div>
    </div>
  );
}
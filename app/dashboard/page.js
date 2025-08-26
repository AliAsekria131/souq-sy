'use client'

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [ads, setAds] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      try {
        // ✅ التصحيح: استخدام data: { session } بشكل صحيح
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          router.push('/login');
        } else {
          setUser(session.user);

          const { data: userAds, error } = await supabase
            .from('ads')
            .select('*')
            .eq('user_id', session.user.id);

          if (error) {
            console.error('خطأ في جلب الإعلانات:', error.message);
          } else {
            setAds(userAds);
          }
        }
      } catch (err) {
        console.error('حدث خطأ غير متوقع:', err);
        router.push('/login');
      }
    };

    checkUser();
  }, [router]);

  const handleDelete = async (adId) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذا الإعلان؟')) return;

    const { error } = await supabase
      .from('ads')
      .delete()
      .eq('id', adId);

    if (error) {
      alert('فشل الحذف: ' + error.message);
    } else {
      setAds(ads.filter(ad => ad.id !== adId));
      router.refresh();
    }
  };

  if (!user) {
    return <div>جاري التحقق من الهوية...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">لوحة التحكم</h1>
      <p>أهلاً بك، <strong>{user.email}</strong></p>
      <hr className="my-4" />
      
      <h2 className="text-xl mb-4">إعلاناتي</h2>
      
      {ads.length === 0 ? (
        <p>لا توجد إعلانات بعد.</p>
      ) : (
        <div className="space-y-4">
          {ads.map(ad => (
            <div key={ad.id} className="border p-4 rounded-lg">
              <h3 className="text-lg font-semibold">{ad.title}</h3>
              <div className="mt-2 space-x-2 space-x-reverse">
                <button 
                  onClick={() => router.push(`/edit/${ad.id}`)}
                  className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                >
                  تعديل
                </button>
                <button 
                  onClick={() => handleDelete(ad.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}